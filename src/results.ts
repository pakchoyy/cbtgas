// Analitik hasil ujian: dihitung di server dari data nyata, dikirim ke halaman sebagai ringkasan.
// Status "benar" memakai rumus nilai yang sama dengan nilai siswa (score.ts), jadi analitik selalu cocok dengan nilainya.
import { scoreItem, parseJson, isObj, num } from "./score";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Tx = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

export const DEFAULT_KKM = 75;
export const HARD_ITEM = 0.3; // soal dengan < 30% benar ditandai "perlu dicek"

export type RawResults = {
  exam: { id: string; title: string; status: string; starts_at: string | null; ends_at: string | null; created_at: string; scoring_config: Json } | null;
  classes: Array<{ id: string; name: string }>;
  roster: Array<{ id: string; name: string; username: string; class_id: string | null }>;
  sessions: Array<{ id: string; student_id: string; status: string; started_at: string; finished_at: string | null; question_order: Json;
    final_score: unknown; name: string; username: string; class_id: string | null }>;
  questions: Array<{ id: string; type: string; points: unknown; content: Json; category_id: string | null; cat_name: string | null; answer_key: Json; position: unknown }>;
  answers: Array<{ session_id: string; question_id: string; answer: Json }>;
};

export async function loadResults(tx: Tx, examId: string): Promise<RawResults> {
  const [exam, classes, roster, sessions, questions, answers] = await Promise.all([
    tx`select id, title, status, starts_at, ends_at, created_at, scoring_config from exams where id = ${examId}`,
    tx`select c.id, c.name from exam_classes ec join classes c on c.id = ec.class_id where ec.exam_id = ${examId} order by c.name`,
    tx`select st.id, st.name, st.username, st.class_id from students st
       join exam_classes ec on ec.class_id = st.class_id where ec.exam_id = ${examId} and st.active`,
    tx`select es.id, es.student_id, es.status, es.started_at, es.finished_at, es.question_order, sc.final_score,
              st.name, st.username, st.class_id
       from exam_sessions es join students st on st.id = es.student_id
       left join scores sc on sc.session_id = es.id where es.exam_id = ${examId}`,
    tx`select q.id, q.type, q.points, q.content, q.category_id, cat.name as cat_name, k.answer_key, eq.position
       from exam_questions eq join questions q on q.id = eq.question_id
       left join question_keys k on k.question_id = q.id
       left join categories cat on cat.id = q.category_id
       where eq.exam_id = ${examId} order by eq.position`,
    tx`select a.session_id, a.question_id, a.answer from answers a
       join exam_sessions es on es.id = a.session_id
       where es.exam_id = ${examId} and es.status in ('submitted','expired')`,
  ]);
  return { exam: (exam as Json[])[0] ?? null, classes, roster, sessions, questions, answers } as RawResults;
}

export type StudentRow = {
  student_id: string; session_id: string | null; name: string; username: string; class_id: string | null; class_name: string;
  status: "selesai" | "mengerjakan" | "terkunci" | "belum"; score: number | null; benar: number; salah: number; kosong: number;
  minutes: number | null; check: boolean; remedial: boolean;
};
export type ItemStat = {
  id: string; no: number; type: string; text: string; category: string; n: number; correct: number; empty: number; pct: number | null;
  options: string[] | null; key_index: number | null; dist: number[] | null; hard: boolean;
};
export type Results = {
  kkm: number; classes: Array<{ id: string; name: string }>;
  counts: { participants: number; done: number; working: number; locked: number; notStarted: number; check: number };
  kpi: { avg: number | null; max: number | null; min: number | null; passPct: number | null; donePct: number | null; scored: number; passed: number };
  hist: number[]; // 10 rentang: 0-9, 10-19, ..., 90-100
  items: ItemStat[]; categories: Array<{ name: string; total: number; correct: number; pct: number }>;
  perClass: Array<{ id: string; name: string; avg: number | null; scored: number; participants: number }>;
  students: StudentRow[];
  remedialQuestionIds: string[];
};

const isEmpty = (a: Json): boolean => {
  if (!isObj(a)) return true;
  if (typeof a.index === "number") return false;
  if (typeof a.text === "string" && a.text.trim() !== "") return false;
  if (Array.isArray(a.selected) && a.selected.length) return false;
  if (Array.isArray(a.pairs) && a.pairs.length) return false;
  if (Array.isArray(a.cats) && a.cats.some((v: Json) => v !== null && v !== undefined)) return false;
  return true;
};
const textOf = (c: Json): string => { const x = parseJson(c); return isObj(x) && typeof x.text === "string" ? x.text : ""; };
const r1 = (n: number) => Math.round(n * 10) / 10;

// Benar penuh: nilai butir sama dengan poinnya (uraian/simulasi: minimal 50% poin, sama dengan analisis butir lama).
export function isCorrect(type: string, points: number, key: Json, ans: Json): boolean {
  if (isEmpty(ans)) return false;
  const got = scoreItem({ type, points, weight: 1, penalty: 0, key, ans: { ...(isObj(ans) ? ans : {}), hint_used: false } });
  if (type === "uraian" || type === "simulasi") return got >= points * 0.5 - 1e-9;
  return points > 0 ? got >= points - 1e-9 : false;
}

export function aggregateResults(raw: RawResults, opts: { kkm?: number; classId?: string | null } = {}): Results {
  const cfg = parseJson(raw.exam?.scoring_config) ?? {};
  const kkm = Math.max(0, Math.min(100, num(opts.kkm) ?? num(isObj(cfg) ? cfg.kkm : null) ?? DEFAULT_KKM));
  const className = new Map(raw.classes.map((c) => [c.id, c.name]));
  const inClass = (cid: string | null) => !opts.classId || cid === opts.classId;

  // Peserta = siswa di kelas peserta + siswa yang punya sesi (kelasnya bisa saja sudah dipindah).
  const people = new Map<string, { name: string; username: string; class_id: string | null }>();
  for (const s of raw.roster) people.set(s.id, s);
  const sesBy = new Map<string, RawResults["sessions"][number]>();
  for (const s of raw.sessions) { sesBy.set(s.student_id, s); if (!people.has(s.student_id)) people.set(s.student_id, { name: s.name, username: s.username, class_id: s.class_id }); }

  const qById = new Map(raw.questions.map((q) => [q.id, q]));
  const allQ = raw.questions.map((q) => q.id);
  const ansBy = new Map<string, Map<string, Json>>();
  for (const a of raw.answers) { let m = ansBy.get(a.session_id); if (!m) ansBy.set(a.session_id, (m = new Map())); m.set(a.question_id, parseJson(a.answer)); }

  const item = new Map<string, { n: number; correct: number; empty: number; dist: number[] | null; remN: number; remOk: number }>();
  const cat = new Map<string, { total: number; correct: number }>();
  const students: StudentRow[] = [];

  for (const [sid, p] of people) {
    if (!inClass(p.class_id)) continue;
    const ses = sesBy.get(sid);
    const st: StudentRow["status"] = !ses ? "belum" : ses.status === "submitted" || ses.status === "expired" ? "selesai" : ses.status === "locked" ? "terkunci" : "mengerjakan";
    const score = st === "selesai" ? num(ses!.final_score) : null;
    const row: StudentRow = { student_id: sid, session_id: ses?.id ?? null, name: p.name, username: p.username, class_id: p.class_id,
      class_name: (p.class_id && className.get(p.class_id)) || "(tanpa kelas)", status: st, score: score === null ? null : r1(score),
      benar: 0, salah: 0, kosong: 0, minutes: null, check: st === "terkunci", remedial: score !== null && score < kkm };
    if (ses && st === "selesai") {
      if (ses.finished_at) row.minutes = Math.max(0, Math.round((Date.parse(ses.finished_at) - Date.parse(ses.started_at)) / 60000));
      const qo = parseJson(ses.question_order);
      const order: string[] = (Array.isArray(qo) ? qo : isObj(qo) && Array.isArray(qo.order) ? qo.order : allQ).filter((id: string) => qById.has(id));
      const answers = ansBy.get(ses.id) ?? new Map();
      for (const qid of order) {
        const q = qById.get(qid)!, ans = answers.get(qid) ?? null, pts = num(q.points) ?? 0, key = parseJson(q.answer_key);
        const empty = isEmpty(ans), ok = !empty && isCorrect(q.type, pts, key, ans);
        if (empty) row.kosong++; else if (ok) row.benar++; else row.salah++;
        if (!empty && (q.type === "uraian" || q.type === "simulasi") && (num(isObj(ans) ? ans.manual_score : null) === null)) row.check = true;
        const e = item.get(qid) ?? { n: 0, correct: 0, empty: 0, dist: null, remN: 0, remOk: 0 };
        e.n++; if (ok) e.correct++; if (empty) e.empty++;
        if (row.remedial) { e.remN++; if (ok) e.remOk++; }
        if ((q.type === "pg" || q.type === "benar_salah") && isObj(ans) && typeof ans.index === "number") {
          const opts = parseJson(q.content)?.options; const len = Array.isArray(opts) ? opts.length : 0;
          if (!e.dist) e.dist = new Array(len).fill(0);
          if (ans.index >= 0 && ans.index < e.dist.length) e.dist[ans.index]++;
        }
        item.set(qid, e);
        const cn = q.cat_name ?? "(tanpa kategori)", ce = cat.get(cn) ?? { total: 0, correct: 0 };
        ce.total++; if (ok) ce.correct++; cat.set(cn, ce);
      }
    }
    students.push(row);
  }

  const done = students.filter((s) => s.status === "selesai");
  const scored = done.map((s) => s.score).filter((x): x is number => x !== null);
  const passed = scored.filter((x) => x >= kkm).length;
  const hist = new Array(10).fill(0);
  for (const x of scored) hist[Math.min(9, Math.max(0, Math.floor(x / 10)))]++;

  const items: ItemStat[] = raw.questions.map((q, i) => {
    const e = item.get(q.id) ?? { n: 0, correct: 0, empty: 0, dist: null, remN: 0, remOk: 0 };
    const c = parseJson(q.content), key = parseJson(q.answer_key);
    const pct = e.n ? e.correct / e.n : null;
    return { id: q.id, no: i + 1, type: q.type, text: textOf(q.content), category: q.cat_name ?? "(tanpa kategori)", n: e.n, correct: e.correct, empty: e.empty,
      pct, options: isObj(c) && Array.isArray(c.options) ? c.options.map(String) : null,
      key_index: isObj(key) && typeof key.index === "number" ? key.index : null, dist: e.dist, hard: pct !== null && pct < HARD_ITEM };
  });

  const categories = [...cat.entries()].map(([name, v]) => ({ name, total: v.total, correct: v.correct, pct: v.total ? v.correct / v.total : 0 }))
    .sort((a, b) => a.pct - b.pct);

  const perClass = raw.classes.filter((c) => inClass(c.id)).map((c) => {
    const rows = students.filter((s) => s.class_id === c.id), sc = rows.map((s) => s.score).filter((x): x is number => x !== null);
    return { id: c.id, name: c.name, avg: sc.length ? r1(sc.reduce((a, b) => a + b, 0) / sc.length) : null, scored: sc.length, participants: rows.length };
  });

  // Soal untuk ujian remedial: yang dijawab salah oleh lebih dari separuh siswa remedial; bila tidak ada, 10 soal tersulit.
  const remQ = raw.questions.filter((q) => { const e = item.get(q.id); return e && e.remN > 0 && e.remOk / e.remN < 0.5; }).map((q) => q.id);
  const remedialQuestionIds = remQ.length ? remQ : items.filter((x) => x.pct !== null).sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0)).slice(0, 10).map((x) => x.id);

  return {
    kkm, classes: raw.classes,
    counts: { participants: students.length, done: done.length, working: students.filter((s) => s.status === "mengerjakan").length,
      locked: students.filter((s) => s.status === "terkunci").length, notStarted: students.filter((s) => s.status === "belum").length,
      check: students.filter((s) => s.check).length },
    kpi: { avg: scored.length ? r1(scored.reduce((a, b) => a + b, 0) / scored.length) : null, max: scored.length ? Math.max(...scored) : null,
      min: scored.length ? Math.min(...scored) : null, passPct: scored.length ? Math.round((passed / scored.length) * 100) : null,
      donePct: students.length ? Math.round((done.length / students.length) * 100) : null, scored: scored.length, passed },
    hist, items, categories, perClass, students, remedialQuestionIds,
  };
}
