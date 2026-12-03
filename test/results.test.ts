import { test } from "node:test";
import assert from "node:assert/strict";
import { aggregateResults, isCorrect, type RawResults } from "../src/results.ts";

// Data uji dengan hasil yang dihitung manual:
// Soal 1 PG (kunci B), soal 2 tabel kategori (kunci [0,1], poin sebagian), soal 3 isian (Jakarta).
// A: semua benar, nilai 100. B: PG salah (pilih A), kategori setengah benar, isian benar, nilai 40.
// C: semua kosong, nilai 0. D: belum mulai.
const raw = (): RawResults => ({
  exam: { id: "E", title: "Uji", status: "closed", starts_at: null, ends_at: null, created_at: "2026-12-01T00:00:00Z", scoring_config: "{}" },
  classes: [{ id: "k1", name: "6A" }, { id: "k2", name: "6B" }],
  roster: [
    { id: "A", name: "Ani", username: "ani", class_id: "k1" }, { id: "B", name: "Budi", username: "budi", class_id: "k1" },
    { id: "C", name: "Caca", username: "caca", class_id: "k2" }, { id: "D", name: "Dodi", username: "dodi", class_id: "k2" },
  ],
  sessions: [
    { id: "sA", student_id: "A", status: "submitted", started_at: "2026-12-01T01:00:00Z", finished_at: "2026-12-01T01:30:00Z", question_order: null, final_score: 100, name: "Ani", username: "ani", class_id: "k1" },
    { id: "sB", student_id: "B", status: "submitted", started_at: "2026-12-01T01:00:00Z", finished_at: "2026-12-01T01:45:00Z", question_order: null, final_score: 40, name: "Budi", username: "budi", class_id: "k1" },
    { id: "sC", student_id: "C", status: "expired", started_at: "2026-12-01T01:00:00Z", finished_at: "2026-12-01T02:00:00Z", question_order: null, final_score: 0, name: "Caca", username: "caca", class_id: "k2" },
  ],
  questions: [
    { id: "q1", type: "pg", points: 1, content: { text: "Ibu kota?", options: ["A", "B", "C", "D"] }, category_id: "c1", cat_name: "IPS", answer_key: { index: 1 }, position: 1 },
    { id: "q2", type: "pgk_kategori", points: 2, content: { text: "Kategori", statements: ["x", "y"] }, category_id: "c2", cat_name: "IPA", answer_key: { values: [0, 1] }, position: 2 },
    { id: "q3", type: "isian", points: 1, content: { text: "Ibu kota RI" }, category_id: "c1", cat_name: "IPS", answer_key: { accepted: ["Jakarta"] }, position: 3 },
  ],
  answers: [
    { session_id: "sA", question_id: "q1", answer: { index: 1 } }, { session_id: "sA", question_id: "q2", answer: { cats: [0, 1] } },
    { session_id: "sA", question_id: "q3", answer: { text: "jakarta " } },
    { session_id: "sB", question_id: "q1", answer: { index: 0 } }, { session_id: "sB", question_id: "q2", answer: { cats: [0, 0] } },
    { session_id: "sB", question_id: "q3", answer: { text: "Jakarta" } },
  ],
});

test("hasil ujian: KPI, histogram, butir soal, per kelas sesuai hitungan manual", () => {
  const r = aggregateResults(raw());
  assert.equal(r.kkm, 75);
  assert.deepEqual(r.counts, { participants: 4, done: 3, working: 0, locked: 0, notStarted: 1, check: 0 });
  assert.equal(r.kpi.avg, 46.7);           // (100 + 40 + 0) / 3
  assert.equal(r.kpi.max, 100); assert.equal(r.kpi.min, 0);
  assert.equal(r.kpi.passPct, 33);         // 1 dari 3 >= 75
  assert.equal(r.kpi.donePct, 75);         // 3 dari 4
  assert.deepEqual(r.hist, [1, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const [i1, i2, i3] = r.items;
  assert.equal(i1.n, 3); assert.equal(i1.correct, 1); assert.deepEqual(i1.dist, [1, 1, 0, 0]); assert.equal(i1.hard, false); // 33%
  assert.equal(i2.correct, 1); assert.equal(i3.correct, 2); assert.equal(i3.empty, 1);
  const b = r.students.find((s) => s.student_id === "B")!;
  assert.deepEqual([b.benar, b.salah, b.kosong, b.minutes, b.remedial], [1, 2, 0, 45, true]);
  const c = r.students.find((s) => s.student_id === "C")!;
  assert.deepEqual([c.benar, c.salah, c.kosong], [0, 0, 3]);
  assert.equal(r.students.find((s) => s.student_id === "D")!.status, "belum");
  assert.deepEqual(r.perClass.map((k) => [k.name, k.avg]), [["6A", 70], ["6B", 0]]);
  assert.deepEqual(r.remedialQuestionIds, ["q1", "q2"]); // isian: 1 dari 2 siswa remedial benar (tidak < 50%)
  assert.equal(r.categories[0].name, "IPA");             // 1/3 benar, tersulit
});

test("hasil ujian: filter kelas, KKM sendiri, ujian tanpa peserta", () => {
  const r = aggregateResults(raw(), { classId: "k1", kkm: 40 });
  assert.equal(r.counts.participants, 2); assert.equal(r.kpi.passPct, 100);
  const empty = aggregateResults({ ...raw(), roster: [], sessions: [], answers: [] });
  assert.equal(empty.counts.participants, 0); assert.equal(empty.kpi.avg, null); assert.equal(empty.kpi.donePct, null);
  assert.ok(empty.items.every((i) => i.pct === null));
});

test("isCorrect: kosong bukan benar, uraian >= 50%", () => {
  assert.equal(isCorrect("pg", 1, { index: 1 }, null), false);
  assert.equal(isCorrect("uraian", 10, null, { text: "x", manual_score: 5 }), true);
  assert.equal(isCorrect("uraian", 10, null, { text: "x", manual_score: 4 }), false);
});
