// REST API staf: kelas & siswa. Semua di-guard sesi staf dan dibungkus withTenant.

import { atomic, isoTs } from "./dbfn";
import { isD1 } from "./d1";
import { categoryStatsD1 } from "./statsd1";
import { orderLength } from "./score";
import { usernameTaken, listPublicBanks, publicBank, incrementBankDownload } from "./dbfn";
import { Hono } from "hono";
import type postgres from "postgres";
import { connectDb, withTenant, edgeCache } from "./db";
import { requireStaff, type AuthBindings } from "./auth";
import { hashPin, verifyPin } from "./hash";
import { sendEmail, inviteEmail, pinNotifyEmail } from "./email";
function esc2(s: string): string { return s.replace(/[&<>"']/g, (ch) => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[ch]!)); }
import { audit, actorFromSession } from "./audit";
import { distractorRows, itemRows } from "./analytics";
import { loadResults, aggregateResults } from "./results";
import { BRAND_COLORS, schoolYear, kindLabel } from "./ui";
import { type RawScore, detailRows, rekapSheets, toCsv, toXlsx, fileName } from "./rekap";
import { createSession, finalizeSession, writeScore } from "./scoring";
import { currentToken } from "./token";
import { cleanCertStyle } from "./cert";

export const api = new Hono<{ Bindings: AuthBindings & { APP_ENV: string; RESEND_API_KEY?: string; EMAIL_FROM?: string } }>();

api.use("/api/*", async (c, next) => {
  // /api/students sudah ada di index.ts (dengan fallback dev). Semua selain itu wajib sesi.
  if (c.req.path === "/api/students" && c.req.method === "GET") return next();
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.json({ error: "unauthorized" }, 401);
  c.set("sess" as never, sess);
  await next();
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getSess = (c: any) => c.get("sess") as import("./session").Session;

// ===== Pengaturan sekolah =====

api.patch("/api/school", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "Hanya admin." }, 403);
  const b = await c.req.json().catch(() => null) as null | {
    name?: string; level?: string; color?: string; operator_name?: string; operator_phone?: string; npsn?: string | null; logo?: string | null;
  };
  if (!b) return c.json({ error: "bad body" }, 400);
  if (b.color && !(b.color in BRAND_COLORS)) return c.json({ error: "Warna tidak dikenal." }, 400);
  if (b.level && !["SD", "SMP", "SMA", "CAMPURAN"].includes(b.level)) return c.json({ error: "Jenjang tidak dikenal." }, 400);
  if (b.name !== undefined && !b.name.trim()) return c.json({ error: "Nama sekolah wajib diisi." }, 400);
  if (b.logo && (!/^data:image\/(png|jpeg|webp);base64,/.test(b.logo) || b.logo.length > 200_000)) return c.json({ error: "Logo harus gambar PNG/JPG maksimal sekitar 140 KB." }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update schools set
        name = coalesce(${b.name?.trim() ?? null}, name),
        level = coalesce(${b.level ?? null}, level),
        color = coalesce(${b.color ?? null}, color),
        operator_name = coalesce(${b.operator_name?.trim() || null}, operator_name),
        operator_phone = coalesce(${b.operator_phone?.trim() || null}, operator_phone),
        npsn = case when ${b.npsn !== undefined} then ${b.npsn?.trim() || null} else npsn end,
        logo_key = case when ${b.logo !== undefined} then ${b.logo || null} else logo_key end
      where id = ${s.sid} returning name, level, color`;
    await audit(tx, actorFromSession(s), "school.update", "school", s.sid, { ...b, logo: b.logo === undefined ? undefined : b.logo ? "(gambar)" : null } as Record<string, unknown>);
    return u[0];
  });
  c.executionCtx.waitUntil(Promise.all([edgeCache().delete(new Request(`https://cache.cbt-yuk/brand/${s.sid}`)), edgeCache().delete(new Request(`https://cache.cbt-yuk/logo/${s.sid}`))]));
  return c.json(r);
});

// ===== Classes =====

api.get("/api/classes", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select id, name, grade, year from classes order by year desc, grade nulls last, name`,
  );
  return c.json(rows);
});

api.patch("/api/classes/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const b = await c.req.json().catch(() => null) as null | { name?: string; grade?: number | null; year?: string };
  if (!b || !b.name?.trim() || !b.year?.trim()) return c.json({ error: "Nama kelas dan tahun ajar wajib diisi." }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update classes set name = ${b.name!.trim()}, grade = ${b.grade ?? null}, year = ${b.year!.trim()}
       where id = ${c.req.param("id")} returning id, name, grade, year`);
  if (r.length === 0) return c.json({ error: "kelas tidak ditemukan" }, 404);
  return c.json(r[0]);
});

api.post("/api/classes", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { name: string; grade?: number | null; year: string };
  if (!body?.name || !body?.year) return c.json({ error: "missing fields" }, 400);
  const sql = connectDb(c.env);
  try {
    const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
      tx`insert into classes (school_id, name, grade, year)
         values (${s.sid}, ${body.name}, ${body.grade ?? null}, ${body.year})
         returning id, name, grade, year`,
    );
    return c.json(r[0], 201);
  } catch (e) {
    return c.json({ error: (e as Error).message }, 409);
  }
});

api.delete("/api/classes/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from classes where id = ${id} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// ===== Students =====

api.post("/api/students", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | {
    name: string; username: string; class_id?: string | null;
    gender?: "L" | "P" | null; nisn?: string | null; pin: string;
  };
  if (!body?.name?.trim()) return c.json({ error: "Nama siswa wajib diisi." }, 400);
  if (body.pin && !/^\d{4,8}$/.test(body.pin)) return c.json({ error: "PIN harus 4–8 angka." }, 400);
  try {
    const pin = body.pin || newPin();
    const pin_hash = await hashPin(pin);
    const sql = connectDb(c.env);
    const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
      const username = body.username?.trim() ? body.username.trim().toLowerCase() : await newUsername(tx, body.name, new Set(), body.nisn);
      return tx`insert into students (school_id, class_id, name, username, gender, nisn, pin_hash)
         values (${s.sid}, ${body.class_id ?? null}, ${body.name.trim()}, ${username},
                 ${body.gender ?? null}, ${body.nisn ?? null}, ${pin_hash})
         returning id, name, username`;
    });
    return c.json({ ...(r[0] as object), pin }, 201);
  } catch (e) {
    console.error("POST /api/students", (e as Error).message, (e as Error).stack);
    return c.json({ error: (e as Error).message }, 400);
  }
});

api.patch("/api/students/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | {
    name?: string; class_id?: string | null; gender?: "L" | "P" | null;
    nisn?: string | null; pin?: string;
  };
  if (!body) return c.json({ error: "bad body" }, 400);
  if (body.pin !== undefined && !/^\d{4,8}$/.test(body.pin)) return c.json({ error: "pin harus 4–8 digit" }, 400);
  const sql = connectDb(c.env);
  const pin_hash = body.pin ? await hashPin(body.pin) : null;
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update students set
         name     = coalesce(${body.name ?? null}, name),
         class_id = case when ${body.class_id !== undefined} then ${body.class_id ?? null} else class_id end,
         gender   = case when ${body.gender !== undefined} then ${body.gender ?? null} else gender end,
         nisn     = case when ${body.nisn !== undefined}  then ${body.nisn ?? null}  else nisn end,
         pin_hash = coalesce(${pin_hash}, pin_hash),
         pin_failed_count = case when ${pin_hash !== null} then 0 else pin_failed_count end,
         locked_until     = case when ${pin_hash !== null} then null else locked_until end
       where id = ${id}
       returning id, name, username`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json(r[0]);
});

// Import siswa dari CSV. Body: text/csv dengan header
//   name,username,class,gender,nisn,pin
// 'class' dicocokkan ke classes.name (case-sensitive). Baris gagal dilaporkan.
// Impor siswa (dari Excel yang dibaca di browser). Cukup nama + kelas; NISN,
// username, dan PIN opsional. Kelas yang belum ada dibuat otomatis. Balasan
// berisi username + PIN baru supaya bisa dicetak sebagai kartu login.
api.post("/api/students/import", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { students: Array<{ name?: string; class?: string; nisn?: string; username?: string; pin?: string; gender?: string }> };
  const list = body?.students ?? [];
  if (list.length === 0) return c.json({ error: "Tidak ada siswa di file." }, 400);
  if (list.length > 300) return c.json({ error: "Maksimal 300 siswa sekali impor." }, 400);
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const classes = new Map<string, string>();
    for (const r of await tx`select id, name from classes` as unknown as Array<{ id: string; name: string }>) classes.set(r.name.trim().toLowerCase(), r.id);
    const created: Array<{ name: string; class: string; username: string; pin: string }> = [];
    const fail: Array<{ row: number; error: string }> = [];
    const newClasses: string[] = [];
    const taken = new Set<string>();
    for (let i = 0; i < list.length; i++) {
      const r = list[i], row = i + 2;
      const name = String(r.name ?? "").trim(), cls = String(r.class ?? "").trim();
      if (!name) { fail.push({ row, error: "nama kosong" }); continue; }
      const pin = String(r.pin ?? "").trim() || newPin();
      if (!/^\d{4,8}$/.test(pin)) { fail.push({ row, error: "PIN harus 4–8 angka" }); continue; }
      const g = String(r.gender ?? "").trim().toUpperCase().charAt(0);
      let classId: string | null = null;
      if (cls) {
        classId = classes.get(cls.toLowerCase()) ?? null;
        if (!classId) {
          const ins = await tx`insert into classes (school_id, name, grade, year) values (${s.sid}, ${cls}, ${gradeOf(cls)}, ${schoolYear()}) returning id`;
          classId = (ins[0] as { id: string }).id; classes.set(cls.toLowerCase(), classId); newClasses.push(cls);
        }
      }
      try {
        const username = String(r.username ?? "").trim().toLowerCase() || await newUsername(tx, name, taken, String(r.nisn ?? ""));
        taken.add(username);
        await tx`insert into students (school_id, class_id, name, username, gender, nisn, pin_hash)
          values (${s.sid}, ${classId}, ${name}, ${username}, ${g === "L" || g === "P" ? g : null}, ${String(r.nisn ?? "").trim() || null}, ${await hashPin(pin)})`;
        created.push({ name, class: cls, username, pin });
      } catch (e) { fail.push({ row, error: (e as Error).message.includes("duplicate") ? "username sudah dipakai" : (e as Error).message.slice(0, 100) }); }
    }
    await audit(tx, actorFromSession(s), "student.import", "student", null, { ok: created.length, fail: fail.length, classes: newClasses });
    return { ok: created.length, created, fail, newClasses };
  });
  return c.json(result);
});

const newPin = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

// "7A" → 7, "X-IPA-1" → 10, "XII" → 12; selain itu kosong.
function gradeOf(cls: string): number | null {
  const d = cls.match(/^\s*(\d{1,2})/); if (d) { const n = +d[1]; return n >= 1 && n <= 12 ? n : null; }
  const r = cls.toUpperCase().match(/^\s*(XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\b/);
  return r ? ({ I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 } as Record<string, number>)[r[1]] : null;
}

// Username dari nama ("Andi Saputra" → "andi.saputra"), unik di semua sekolah
// karena siswa masuk tanpa kode sekolah.
// Bila NISN ada, NISN dipakai sebagai username (mudah diingat siswa).
async function newUsername(tx: postgres.TransactionSql, name: string, taken: Set<string>, nisn?: string | null): Promise<string> {
  const ni = String(nisn ?? "").replace(/\s/g, "");
  if (/^\d{4,20}$/.test(ni) && !taken.has(ni) && !(await usernameTaken(tx, ni))) return ni;
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/).slice(0, 2).join(".").slice(0, 24) || "siswa";
  for (let n = 1; n < 200; n++) {
    const u = n === 1 ? base : `${base}${n}`;
    if (taken.has(u)) continue;
    if (!(await usernameTaken(tx, u))) return u;
  }
  return `${base}${Date.now() % 100000}`;
}

// Parser CSV minimal: dukung quoting standar (RFC 4180), newline di dalam quote.
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false; }
      else cell += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// Overview sekolah: angka kunci + aktivitas 30 hari terakhir.
api.get("/api/overview", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const [counts, active, online, byDay] = await Promise.all([
      tx`select
          (select count(*) from students where active) as students,
          (select count(*) from classes) as classes,
          (select count(*) from questions) as questions,
          (select count(*) from exams) as exams,
          (select count(*) from exam_sessions) as sessions,
          (select count(*) from exam_sessions where status = 'submitted') as submitted`,
      tx`select id, title, status, duration_minutes,
                (select count(*) from exam_sessions where exam_id = e.id and status = 'active') as active_now
         from exams e where e.status = 'open' order by created_at desc limit 10`,
      tx`select cast(count(*) as integer) as n from exam_sessions
         where status = 'active' and last_seen_at > now() - interval '2 minutes'`,
      isD1(tx)
        ? tx`select date(started_at) as day,
                cast(count(*) as integer) as sessions,
                cast(count(*) filter (where status = 'submitted') as integer) as submitted
         from exam_sessions
         where started_at > now() - interval '30 days'
         group by day order by day`
        : tx`select date_trunc('day', started_at)::date as day,
                count(*)::int as sessions,
                count(*) filter (where status = 'submitted')::int as submitted
         from exam_sessions
         where started_at > now() - interval '30 days'
         group by day order by day`,
    ]);
    return { counts: counts[0], active, online: (online[0] as { n: number }).n, by_day: byDay };
  });
  return c.json(data);
});

// ===== Staf (users: admin/teacher/proctor) =====

api.get("/api/users", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select id, email, name, role, active, google_sub is not null as linked
       from users order by email`,
  );
  return c.json(rows);
});

// Undang staf baru: tulis baris di users (role boleh admin/teacher/proctor).
// Google OAuth login kemudian memakai find_staff_by_email(email) untuk
// menemukan undangan ini dan membuat sesi.
// Password login guru/admin: dibuat admin (tampil sekali), bisa diganti sendiri oleh pemiliknya.
// Bentuk "kmtp-4827": mudah dibacakan/diketik, tanpa huruf/angka yang mirip (l/1, o/0).
function newStaffPassword(): string {
  const L = "abcdefghjkmnpqrstuvwxyz", D = "23456789", b = crypto.getRandomValues(new Uint8Array(8));
  return [...b.slice(0, 4)].map((x) => L[x % L.length]).join("") + "-" + [...b.slice(4)].map((x) => D[x % D.length]).join("");
}

api.post("/api/users/:id/password", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "Hanya admin yang boleh membuat password staf." }, 403);
  const id = c.req.param("id");
  const pw = newStaffPassword(), hash = await hashPin(pw);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`select id, email, name from users where id = ${id}`;
    if (!u.length) return null;
    await tx`update users set password_hash = ${hash}, pw_failed = 0, pw_locked_until = null where id = ${id}`;
    await audit(tx, actorFromSession(s), "user.password_reset", "user", id);
    return u[0] as { id: string; email: string; name: string | null };
  });
  if (!r) return c.json({ error: "Staf tidak ditemukan." }, 404);
  return c.json({ ok: true, email: r.email, name: r.name, password: pw });
});

api.post("/api/me/password", async (c) => {
  const s = getSess(c);
  const body = await c.req.json().catch(() => null) as null | { current?: string; next?: string };
  const next = String(body?.next ?? "");
  if (next.length < 8) return c.json({ error: "Password baru minimal 8 karakter." }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`select password_hash from users where id = ${s.uid}`;
    if (!u.length) return { error: "Akun tidak ditemukan.", status: 404 as const };
    const old = (u[0] as { password_hash: string | null }).password_hash;
    // Sudah punya password: wajib isi password lama. Belum (selama ini masuk dengan Google): boleh langsung membuat.
    if (old && !(await verifyPin(String(body?.current ?? ""), old))) return { error: "Password lama salah.", status: 400 as const };
    await tx`update users set password_hash = ${await hashPin(next)}, pw_failed = 0, pw_locked_until = null where id = ${s.uid}`;
    await audit(tx, actorFromSession(s), "user.password_change", "user", s.uid);
    return { ok: true };
  });
  if ("error" in r) return c.json({ error: r.error }, r.status);
  return c.json(r);
});

// Tampilan sertifikat sekolah (tema, judul, kota, penanda tangan). Admin & guru boleh mengubah.
api.put("/api/cert-style", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "Pengawas tidak boleh mengubah tampilan sertifikat." }, 403);
  const st = cleanCertStyle(await c.req.json().catch(() => null));
  const sql = connectDb(c.env);
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update schools set cert_style = ${st as unknown as string} where id = ${s.sid}`);
  return c.json({ ok: true, style: st });
});

api.post("/api/users", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "hanya admin yang boleh mengundang staf" }, 403);
  const body = await c.req.json().catch(() => null) as null | {
    email: string; name?: string; role: "admin"|"teacher"|"proctor";
  };
  if (!body?.email || !body?.role) return c.json({ error: "email dan role wajib" }, 400);
  if (!["admin","teacher","proctor"].includes(body.role)) return c.json({ error: "role tidak valid" }, 400);
  const email = body.email.toLowerCase().trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return c.json({ error: "format email salah" }, 400);
  const sql = connectDb(c.env);
  try {
    const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
      const u = await tx`insert into users (school_id, email, name, role)
         values (${s.sid}, ${email}, ${body.name ?? null}, ${body.role})
         returning id, email, role, active`;
      const sch = await tx`select name from schools where id = ${s.sid}`;
      await audit(tx, actorFromSession(s), "user.invite", "user",
        (u[0] as { id: string }).id, { email, role: body.role });
      return { user: u[0], schoolName: (sch[0] as { name: string } | undefined)?.name ?? "" };
    });
    // Kirim email undangan (best-effort, tidak gagalkan request).
    const mail = inviteEmail({ invitedEmail: email, schoolName: r.schoolName, role: body.role, origin: c.env.APP_ORIGIN });
    const sent = await sendEmail(c.env, email, mail.subject, mail.html);
    return c.json({ ...r.user, email_sent: sent.ok && !("skipped" in sent) });
  } catch (e) {
    return c.json({ error: (e as Error).message }, 409);
  }
});

api.patch("/api/users/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | {
    role?: "admin"|"teacher"|"proctor"; active?: boolean; name?: string;
  };
  if (!body) return c.json({ error: "bad body" }, 400);
  if (body.role && !["admin","teacher","proctor"].includes(body.role)) {
    return c.json({ error: "role tidak valid" }, 400);
  }
  // Cegah admin terakhir menonaktifkan dirinya sendiri atau kehilangan satu-satunya admin.
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    if ((body.role && body.role !== "admin") || body.active === false) {
      const target = await tx`select role from users where id = ${id}`;
      if (target.length && (target[0] as { role: string }).role === "admin") {
        const admins = await tx`select cast(count(*) as integer) as n from users where role = 'admin' and active`;
        if ((admins[0] as { n: number }).n <= 1) throw new Error("tidak bisa menghapus satu-satunya admin aktif");
      }
    }
    return tx`update users set
      role   = coalesce(${body.role ?? null}, role),
      active = case when ${body.active !== undefined} then ${body.active ?? null} else active end,
      name   = coalesce(${body.name ?? null}, name)
      where id = ${id} returning id, email, role, active`;
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in result) return c.json(result, 400);
  if (result.length === 0) return c.json({ error: "not found" }, 404);
  return c.json(result[0]);
});

api.delete("/api/users/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  if (c.req.param("id") === s.uid) return c.json({ error: "tidak boleh menghapus diri sendiri" }, 400);
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const target = await tx`select role from users where id = ${c.req.param("id")}`;
    if (target.length && (target[0] as { role: string }).role === "admin") {
      const admins = await tx`select cast(count(*) as integer) as n from users where role = 'admin' and active`;
      if ((admins[0] as { n: number }).n <= 1) throw new Error("tidak bisa menghapus satu-satunya admin aktif");
    }
    return tx`delete from users where id = ${c.req.param("id")} returning id`;
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in result) return c.json(result, 400);
  if (result.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// ===== Kategori soal =====

api.get("/api/categories", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select c.id, c.name, c.parent_id,
              (select count(*) from questions q where q.category_id = c.id) as question_count
       from categories c order by c.name`,
  );
  return c.json(rows);
});

api.post("/api/categories", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { name: string; parent_id?: string | null };
  if (!body?.name) return c.json({ error: "nama kategori kosong" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`insert into categories (school_id, name, parent_id)
       values (${s.sid}, ${body.name}, ${body.parent_id ?? null})
       returning id, name, parent_id`,
  );
  return c.json(r[0], 201);
});

// Ganti nama kategori.
api.patch("/api/categories/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { name?: string };
  const name = body?.name?.trim();
  if (!name) return c.json({ error: "Nama kategori kosong." }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update categories set name = ${name} where id = ${c.req.param("id")} returning id, name`);
  return r.length ? c.json(r[0]) : c.json({ error: "Kategori tidak ditemukan." }, 404);
});

// Pindahkan semua soal dari satu kategori (atau "none" = tanpa kategori) ke kategori lain (dibuat bila belum ada).
api.post("/api/categories/:id/move", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const from = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | { to_name?: string };
  const to = body?.to_name?.trim();
  if (!to) return c.json({ error: "Kategori tujuan kosong." }, 400);
  const sql = connectDb(c.env);
  const n = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const hit = await tx`select id from categories where lower(name) = lower(${to}) limit 1`;
    const toId = hit.length ? (hit[0] as { id: string }).id
      : ((await tx`insert into categories (school_id, name) values (${s.sid}, ${to}) returning id`)[0] as { id: string }).id;
    const u = from === "none"
      ? await tx`update questions set category_id = ${toId} where category_id is null or category_id not in (select id from categories)`
      : await tx`update questions set category_id = ${toId} where category_id = ${from} and ${from} <> ${toId}`;
    return u.count;
  });
  return c.json({ ok: true, moved: n });
});

// Hapus kategori; soalnya tidak ikut terhapus, jadi "Tanpa kategori".
api.delete("/api/categories/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from categories where id = ${c.req.param("id")} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// ===== Passages (bacaan reading comprehension) =====

api.get("/api/passages", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select id, title, body,
              (select count(*) from questions q where q.passage_id = p.id) as question_count
       from passages p order by p.title nulls last, p.id`,
  );
  return c.json(rows);
});

api.post("/api/passages", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { title?: string; body: string };
  if (!body?.body) return c.json({ error: "body (teks bacaan) wajib" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`insert into passages (school_id, title, body) values (${s.sid}, ${body.title ?? null}, ${body.body})
       returning id, title, body`,
  );
  return c.json(r[0], 201);
});

api.delete("/api/passages/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from passages where id = ${c.req.param("id")} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// ===== Bank soal =====

api.get("/api/questions", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const cat = c.req.query("category");
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    cat
      ? tx`select q.id, q.type, q.content - 'image' - 'audio' - 'option_images' as content, q.points, q.category_id, k.answer_key, k.rubric
           from questions q left join question_keys k on k.question_id = q.id
           where q.category_id = ${cat}
           order by q.created_at desc limit 5000`
      : tx`select q.id, q.type, q.content - 'image' - 'audio' - 'option_images' as content, q.points, q.category_id, k.answer_key, k.rubric
           from questions q left join question_keys k on k.question_id = q.id
           order by q.created_at desc limit 5000`,
  );
  return c.json(rows);
});

// POST /api/questions mendukung tipe:
//   pg          : {text, options[], correct}
//   benar_salah : {text, correct:boolean}
//   isian       : {text, accepted:string[]}  (dicocokkan case-insensitive, trim)
//   uraian      : {text, rubric?}            (manual grade only)
// Validasi + susun isi soal dari body editor (dipakai tambah & ubah soal).
type BuiltQuestion = { type: string; content: Record<string, unknown>; answer_key: unknown; rubric: string | null;
  points: number; categoryId: string | null; passageId: string | null; image: string | null; audio: string | null };
// Gambar per pilihan (PG / PG kompleks): option_images[i] = data URI atau kosong, sejajar dengan options.
function optionImages(body: Record<string, unknown>, n: number): (string | null)[] | null | { error: string; status: 400 | 413 } {
  if (!Array.isArray(body.option_images)) return null;
  const imgs = (body.option_images as unknown[]).slice(0, n).map((x) => (typeof x === "string" && x ? x : null));
  while (imgs.length < n) imgs.push(null);
  let total = 0;
  for (const x of imgs) {
    if (!x) continue;
    if (!x.startsWith("data:image/")) return { error: "gambar pilihan harus berupa gambar", status: 400 };
    if (x.length > 300_000) return { error: "gambar pilihan terlalu besar (maks. sekitar 220 KB per gambar)", status: 413 };
    total += x.length;
  }
  if (total > 1_200_000) return { error: "total gambar pilihan terlalu besar", status: 413 };
  return imgs.some(Boolean) ? imgs : null;
}

function buildQuestion(body: Record<string, unknown>): BuiltQuestion | { error: string; status: 400 | 413 } {
  const type = String(body.type || "pg");
  // Spasi/tab di awal baris (alinea menjorok) dipertahankan; hanya baris kosong di awal & spasi di akhir dibuang.
  const text = String(body.text || "").replace(/^(?:[ \t]*\r?\n)+/, "").trimEnd();
  const points = typeof body.points === "number" ? body.points : 1;
  const categoryId = body.category_id ? String(body.category_id) : null;
  const passageId = body.passage_id ? String(body.passage_id) : null;
  // Gambar opsional, data URI, cap 400KB.
  const image = body.image ? String(body.image) : null;
  // Audio opsional (MP3/OGG/WAV/WebM), data URI, cap 600KB.
  const audio = body.audio ? String(body.audio) : null;
  if (!text.trim() && !image && !audio) return { error: "teks soal kosong", status: 400 };
  if (image) {
    if (!image.startsWith("data:image/")) return { error: "image harus data URI gambar", status: 400 };
    if (image.length > 400_000) return { error: "ukuran gambar > 400KB", status: 413 };
  }
  if (audio) {
    if (!audio.startsWith("data:audio/")) return { error: "audio harus data URI audio", status: 400 };
    if (audio.length > 600_000) return { error: "ukuran audio > 600KB", status: 413 };
  }

  let content: Record<string, unknown>; let answer_key: unknown; let rubric: string | null = null;
  if (type === "pg") {
    const options = Array.isArray(body.options) ? (body.options as unknown[]).map((x) => String(x ?? "")) : [];
    const correct = Number(body.correct);
    if (options.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= options.length) {
      return { error: "data pilihan ganda tidak valid", status: 400 };
    }
    const oi = optionImages(body, options.length);
    if (oi && "error" in oi) return oi;
    if (options.some((o, i) => !o.trim() && !oi?.[i])) return { error: "setiap pilihan harus berisi teks atau gambar", status: 400 };
    content = { text, options }; answer_key = { index: correct };
    if (oi) content.option_images = oi;
  } else if (type === "benar_salah") {
    if (typeof body.correct !== "boolean") return { error: "'correct' harus boolean", status: 400 };
    content = { text, options: ["Benar", "Salah"] };
    answer_key = { index: body.correct ? 0 : 1 };
  } else if (type === "isian") {
    const accepted = Array.isArray(body.accepted) ? (body.accepted as string[])
      .map((x) => x.trim()).filter(Boolean) : [];
    if (accepted.length === 0) return { error: "jawaban yang diterima kosong", status: 400 };
    content = { text }; answer_key = { accepted };
  } else if (type === "uraian") {
    content = { text }; answer_key = { manual: true };
    rubric = body.rubric ? String(body.rubric) : null;
  } else if (type === "pgk_centang") {
    // Multiple-select. options = string[], correct_indexes = int[].
    const options = Array.isArray(body.options) ? (body.options as unknown[]).map((x) => String(x ?? "")) : [];
    const correctIdx = Array.isArray(body.correct_indexes)
      ? (body.correct_indexes as number[]).filter((n) => Number.isInteger(n) && n >= 0 && n < options.length) : [];
    if (options.length < 2 || correctIdx.length === 0) {
      return { error: "pgk_centang: butuh ≥2 opsi dan minimal 1 jawaban benar", status: 400 };
    }
    const oi = optionImages(body, options.length);
    if (oi && "error" in oi) return oi;
    if (options.some((o, i) => !o.trim() && !oi?.[i])) return { error: "setiap pilihan harus berisi teks atau gambar", status: 400 };
    content = { text, options };
    if (oi) content.option_images = oi;
    answer_key = { correct: Array.from(new Set(correctIdx)).sort((a, b) => a - b) };
  } else if (type === "dinamis_hitung") {
    // Soal angka yang berbeda tiap siswa. Server generate nilai a & b di dalam
    // rentang [min, max], operator di antara + - × ÷. Siswa jawab bilangan
    // bulat atau pecahan. Pertanyaan: "<tpl>" dengan {a}, {b} di-replace.
    const a = body.a as { min: number; max: number } | undefined;
    const bRange = body.b as { min: number; max: number } | undefined;
    const op = String(body.op ?? "+");
    if (!a || !bRange || !["+","-","*","/"].includes(op) ||
        !Number.isInteger(a.min) || !Number.isInteger(a.max) ||
        !Number.isInteger(bRange.min) || !Number.isInteger(bRange.max) ||
        a.min > a.max || bRange.min > bRange.max) {
      return { error: "dinamis_hitung: a {min,max} + b {min,max} + op (+-*/) wajib", status: 400 };
    }
    const tpl = String(body.tpl ?? "{a} " + op + " {b} = ?");
    content = { text, tpl, a, b: bRange, op };
    answer_key = { formula: op };  // Formula sebenarnya di-compute di submit pakai nilai yang ter-generate.
  } else if (type === "simulasi") {
    // Simulasi: guru menulis HTML+JS yang dirender di iframe sandbox,
    // siswa menyimpan jawaban via postMessage. Scoring manual (uraian-like).
    const html = String(body.html ?? "").trim();
    if (!html) return { error: "html simulasi kosong", status: 400 };
    if (html.length > 20_000) return { error: "html terlalu besar (>20KB)", status: 413 };
    content = { text, html };
    answer_key = { manual: true };
    rubric = body.rubric ? String(body.rubric) : null;
  } else if (type === "pgk_kategori") {
    // Benar/Salah tabel: beberapa pernyataan, tiap pernyataan Benar atau Salah.
    const statements = Array.isArray(body.statements) ? (body.statements as string[]).map((x) => String(x).trim()).filter(Boolean) : [];
    const values = Array.isArray(body.values) ? (body.values as unknown[]).map((v) => (v === true || v === 0 || v === "benar" ? 0 : 1)) : [];
    if (statements.length < 2 || values.length !== statements.length) {
      return { error: "Benar/Salah tabel: butuh minimal 2 pernyataan, masing-masing Benar atau Salah.", status: 400 };
    }
    // Label kategori bisa diganti: Benar/Salah, Sesuai/Tidak sesuai, Fakta/Opini, Ya/Tidak, dst.
    const cl = Array.isArray(body.cats) ? (body.cats as unknown[]).map((x) => String(x).trim().slice(0, 30)).filter(Boolean) : [];
    content = { text, statements, cats: cl.length === 2 ? cl : ["Benar", "Salah"] };
    // Cara menilai: bawaan = sebagian poin sesuai jumlah pernyataan yang benar; all_or_nothing = semua benar baru dapat poin (gaya TKA).
    answer_key = body.all_or_nothing === true ? { values, all_or_nothing: true } : { values };
  } else if (type === "menjodohkan") {
    // Matching. left & right: string[]. pairs: array of [leftIdx, rightIdx] canonical.
    const left = Array.isArray(body.left) ? (body.left as string[]).filter(Boolean) : [];
    const right = Array.isArray(body.right) ? (body.right as string[]).filter(Boolean) : [];
    if (left.length < 2 || right.length < left.length) {
      return { error: "menjodohkan: butuh minimal 2 pasangan dan right ≥ left", status: 400 };
    }
    // Kolom kanan diacak supaya pasangan tidak sejajar; kunci menyimpan posisi barunya.
    const order = right.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    content = { text, left, right: order.map((k) => right[k]) };
    answer_key = { pairs: left.map((_, i) => [i, order.indexOf(i)] as [number, number]) };
  } else {
    return { error: `tipe '${type}' belum didukung`, status: 400 };
  }
  if (image) content.image = image;
  if (audio) content.audio = audio;
  // Kalimat soal sesudah gambar (opsional): tampil di bawah gambar, di atas pilihan.
  const textAfter = String(body.text_after ?? "").replace(/^(?:[ \t]*\r?\n)+/, "").trimEnd().slice(0, 5000);
  if (textAfter) content.text_after = textAfter;
  // Hint opsional (string). Siswa yang pakai hint kehilangan 50% poin soal
  // ini (dihandle di scoring submit).
  if (body.hint && typeof body.hint === "string") content.hint = String(body.hint).slice(0, 500);
  // Branching opsional: content.branches[option_index] = next_question_id.
  // Hanya untuk tipe dengan pilihan (pg, benar_salah). Klien merender dan
  // menerapkan logika navigasi — server tidak mengubah scoring.
  if (body.branches && typeof body.branches === "object") {
    const b: Record<string, string> = {};
    for (const [k, v] of Object.entries(body.branches as Record<string, unknown>)) {
      if (typeof v === "string" && v.length > 10) b[k] = v;
    }
    if (Object.keys(b).length) content.branches = b;
  }

  return { type, content, answer_key, rubric, points, categoryId, passageId, image, audio };
}

api.post("/api/questions", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | Record<string, unknown>;
  if (!body) return c.json({ error: "bad body" }, 400);
  const q = buildQuestion(body);
  if ("error" in q) return c.json({ error: q.error }, q.status);
  const { type, content, answer_key, rubric, points, categoryId, passageId } = q;

  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const q = await tx`insert into questions (school_id, author_id, type, content, points, category_id, passage_id)
      values (${s.sid}, ${s.uid}, ${type},
              ${content as unknown as string}, ${points}, ${categoryId}, ${passageId}) returning id`;
    const qid = (q[0] as { id: string }).id;
    await tx`insert into question_keys (question_id, school_id, answer_key, rubric)
      values (${qid}, ${s.sid}, ${answer_key as unknown as string}, ${rubric})`;
    return { id: qid, type };
  });
  return c.json(r, 201);
});

// Lab komputer mode: guru pilih siswa yang hadir dan mulai sesi serentak
// untuk mereka semua. Setiap siswa pakai akun masing-masing — ini bukan
// bypass auth, hanya pre-create session supaya tidak buang waktu klik
// Mulai satu-satu.
api.post("/api/exams/:id/lab-start", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const examId = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | { student_ids: string[] };
  if (!body || !Array.isArray(body.student_ids)) return c.json({ error: "bad body" }, 400);

  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const ex = await tx`select status from exams where id = ${examId}`;
    if (ex.length === 0) throw new Error("ujian tidak ditemukan");
    if ((ex[0] as { status: string }).status !== "open") throw new Error("ujian harus berstatus open");
    const created: string[] = []; const skipped: Array<{ id: string; reason: string }> = [];
    for (const studentId of body.student_ids) {
      const exist = await tx`select id from exam_sessions where exam_id = ${examId} and student_id = ${studentId}`;
      if (exist.length) { skipped.push({ id: studentId, reason: "sudah punya sesi" }); continue; }
      try {
        created.push(await tx.savepoint((sp: typeof tx) => createSession(sp, s.sid, examId, studentId)));
      } catch (e) { skipped.push({ id: studentId, reason: (e as Error).message }); }
    }
    await audit(tx, actorFromSession(s), "exam.lab_start", "exam", examId,
      { created: created.length, skipped: skipped.length });
    return { created: created.length, skipped: skipped.length, skipped_detail: skipped };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in result) return c.json(result, 400);
  return c.json(result);
});

// Pause sesi (siswa izin keluar sebentar). Timer berhenti; saat resume,
// deadline bergeser sebesar durasi pause.
api.post("/api/sessions/:sid/pause", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sid = c.req.param("sid");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update exam_sessions set paused_at = now()
      where id = ${sid} and status = 'active' and paused_at is null
      returning id, paused_at`;
    if (u.length) await audit(tx, actorFromSession(s), "session.pause", "session", sid);
    return u;
  });
  if (r.length === 0) return c.json({ error: "sesi tidak ditemukan / sudah pause" }, 404);
  return c.json({ ok: true, ...(r[0] as object) });
});

api.post("/api/sessions/:sid/resume", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sid = c.req.param("sid");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update exam_sessions
      set deadline_at = deadline_at + (now() - paused_at),
          paused_at = null
      where id = ${sid} and paused_at is not null
      returning id, deadline_at`;
    if (u.length) await audit(tx, actorFromSession(s), "session.resume", "session", sid);
    return u;
  });
  if (r.length === 0) return c.json({ error: "sesi tidak dalam pause" }, 404);
  return c.json({ ok: true, ...(r[0] as object) });
});

// Perpanjang / potong deadline sesi individual (guru override timer).
api.post("/api/sessions/:sid/extend", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sessionId = c.req.param("sid");
  const body = await c.req.json().catch(() => null) as null | { minutes: number };
  if (!body || typeof body.minutes !== "number") return c.json({ error: "minutes wajib (bilangan)" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update exam_sessions
      set deadline_at = deadline_at + make_interval(mins => ${body.minutes})
      where id = ${sessionId} and status = 'active'
      returning id, deadline_at`;
    if (u.length) await audit(tx, actorFromSession(s), "session.extend", "session", sessionId, { minutes: body.minutes });
    return u;
  });
  if (r.length === 0) return c.json({ error: "sesi tidak ditemukan atau tidak aktif" }, 404);
  return c.json({ ok: true, ...(r[0] as object) });
});

// Paksa submit sesi yang masih aktif (siswa tertinggal, atau proctor
// memutuskan menutup lebih awal). Hitung auto-score seperti submit normal.
api.post("/api/sessions/:sid/force-submit", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sessionId = c.req.param("sid");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const ses = await tx`select exam_id, student_id, school_id, status from exam_sessions where id = ${sessionId}`;
    if (ses.length === 0) throw new Error("sesi tidak ditemukan");
    const row = ses[0] as { exam_id: string; student_id: string; school_id: string; status: string };
    if (row.status === "submitted") return { already: true };
    const out = await finalizeSession(tx, sessionId, "submitted");
    await audit(tx, actorFromSession(s), "session.force_submit", "session", sessionId, { score: out.score });
    return { ok: true, ...out };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in r) return c.json(r, 400);
  return c.json(r);
});

// Buka kembali sesi yang di-locked oleh anti-cheat. Reset violation_count
// supaya siswa tidak langsung terkunci lagi di event berikutnya.
// Hapus sesi: siswa mengulang dari awal (jawaban, nilai, pelanggaran ikut terhapus).
api.post("/api/sessions/:sid/reset", async (c) => {
  const s = getSess(c);
  const sid = c.req.param("sid");
  const sql = connectDb(c.env);
  const n = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const d = await tx`delete from exam_sessions where id = ${sid} returning exam_id, student_id`;
    if (d.length) await audit(tx, actorFromSession(s), "session.reset", "session", sid, d[0] as Record<string, unknown>);
    return d.length;
  });
  return n ? c.json({ ok: true }) : c.json({ error: "Sesi tidak ditemukan." }, 404);
});

// Pengawas boleh membuka kunci (kode juga tampil di layar Pantau).
api.post("/api/sessions/:sid/unlock", async (c) => {
  const s = getSess(c);
  const sessionId = c.req.param("sid");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update exam_sessions set status = 'active', violation_count = 0, unlock_code = null, unlock_tries = 0,
       deadline_at = greatest(deadline_at, now() + interval '15 minutes')
       where id = ${sessionId} and status = 'locked' returning id, deadline_at`;
    if (u.length) await audit(tx, actorFromSession(s), "session.unlock", "session", sessionId);
    return u;
  });
  if (r.length === 0) return c.json({ error: "sesi tidak ditemukan atau tidak terkunci" }, 404);
  return c.json({ ok: true, ...(r[0] as object) });
});

// Antrian permintaan reset PIN dari siswa.
api.get("/api/pin-resets", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select pr.id, pr.student_id, pr.status, pr.requested_at, pr.approved_at, pr.new_pin,
              st.name as student_name, st.username
       from pin_resets pr join students st on st.id = pr.student_id
       where pr.status = 'pending' or pr.new_pin is not null
       order by pr.requested_at desc`,
  );
  return c.json(rows);
});

// Setujui reset PIN: generate 6 digit acak, simpan hash, kembalikan ke guru
// SATU KALI (dikosongkan di request yang sama di call berikutnya).
api.post("/api/pin-resets/:id/approve", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const prId = c.req.param("id");
  // Generate 6 digit acak crypto.
  const buf = new Uint8Array(4); crypto.getRandomValues(buf);
  const n = ((buf[0] << 24) | (buf[1] << 16) | (buf[2] << 8) | buf[3]) >>> 0;
  const newPin = String(n % 1_000_000).padStart(6, "0");
  const pin_hash = await hashPin(newPin);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const pr = await tx`select student_id, status from pin_resets where id = ${prId}`;
    if (pr.length === 0) throw new Error("permintaan tidak ditemukan");
    if ((pr[0] as { status: string }).status !== "pending") throw new Error("permintaan sudah diproses");
    const stuId = (pr[0] as { student_id: string }).student_id;
    await tx`update students set pin_hash = ${pin_hash}, pin_failed_count = 0, locked_until = null
             where id = ${stuId}`;
    await tx`update pin_resets set status = 'approved', approved_by = ${s.uid}, approved_at = now(),
             new_pin = ${newPin} where id = ${prId}`;
    await audit(tx, actorFromSession(s), "pin_reset.approve", "student", stuId, { request_id: prId });
    return { student_id: stuId };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in r) return c.json(r, 400);
  return c.json({ ok: true, pin: newPin, ...r });
});

// Hapus pin plain-text setelah guru klik "sudah disampaikan ke siswa".
api.post("/api/pin-resets/:id/clear", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update pin_resets set new_pin = null where id = ${c.req.param("id")}`,
  );
  return c.json({ ok: true });
});

api.post("/api/pin-resets/:id/reject", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update pin_resets set status = 'rejected', approved_by = ${s.uid}, approved_at = now()
       where id = ${c.req.param("id")} and status = 'pending'`,
  );
  return c.json({ ok: true });
});

// ===== Bulk operations =====

// Set / ubah email wali siswa.
api.patch("/api/students/:id/guardian", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | { email: string | null };
  if (!body) return c.json({ error: "bad body" }, 400);
  const email = body.email ? String(body.email).trim().toLowerCase() : null;
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return c.json({ error: "format email salah" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update students set guardian_email = ${email} where id = ${id} returning id, guardian_email`,
  );
  if (r.length === 0) return c.json({ error: "siswa tidak ditemukan" }, 404);
  return c.json(r[0]);
});

// Kirim rapor siswa ke email wali sekarang (best-effort via Resend).
api.post("/api/students/:id/send-report", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const info = await tx`select s.name, s.guardian_email, sch.name as school_name
                           from students s join schools sch on sch.id = s.school_id
                           where s.id = ${id}`;
    if (info.length === 0) return null;
    const scores = await tx`select e.title, sc.final_score, es.finished_at
                             from exam_sessions es
                             join exams e on e.id = es.exam_id
                             left join scores sc on sc.session_id = es.id
                             where es.student_id = ${id} and es.status = 'submitted'
                             order by es.finished_at desc limit 20`;
    return { info: info[0], scores };
  });
  if (!data) return c.json({ error: "siswa tidak ditemukan" }, 404);
  const info = data.info as { name: string; guardian_email: string | null; school_name: string };
  if (!info.guardian_email) return c.json({ error: "email wali belum di-set" }, 400);
  type S = { title: string; final_score: string | null; finished_at: string };
  const scores = data.scores as unknown as S[];
  const rows = scores.map((r) => `<tr>
    <td style="padding:6px 10px; border-bottom:1px solid #eee">${esc2(r.title)}</td>
    <td style="padding:6px 10px; border-bottom:1px solid #eee; text-align:right"><b>${r.final_score ?? "-"}</b></td>
    <td style="padding:6px 10px; border-bottom:1px solid #eee; color:#666">${new Date(r.finished_at).toLocaleDateString("id-ID")}</td>
  </tr>`).join("");
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:600px;margin:auto;padding:20px">
      <h2>Rapor ${esc2(info.name)}</h2>
      <p>Berikut hasil ujian terbaru di <b>${esc2(info.school_name)}</b>:</p>
      <table style="width:100%; border-collapse:collapse; margin-top:12px">
        <thead><tr style="background:#f3f4f6"><th style="padding:6px 10px; text-align:left">Ujian</th><th style="padding:6px 10px; text-align:right">Nilai</th><th style="padding:6px 10px; text-align:left">Tanggal</th></tr></thead>
        <tbody>${rows || `<tr><td colspan=3 style="padding:6px 10px; color:#999">Belum ada ujian.</td></tr>`}</tbody>
      </table>
    </div>`;
  const sent = await sendEmail(c.env, info.guardian_email, `Rapor ${info.name}`, html);
  return c.json({ ok: sent.ok, skipped: "skipped" in sent, to: info.guardian_email });
});

// Reset PIN semua siswa aktif di satu kelas. Admin menerima daftar
// {username, pin} satu kali untuk dibagikan.
// PIN baru hanya untuk siswa yang dipilih (mis. 1 siswa yang lupa PIN / kartunya hilang); siswa lain tidak terganggu.
api.post("/api/students/reset-pins", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "Pengawas tidak boleh mengganti PIN." }, 403);
  const body = await c.req.json().catch(() => null) as null | { ids?: unknown[] };
  const ids = [...new Set((body?.ids ?? []).filter((x): x is string => typeof x === "string" && /^[\w-]{1,64}$/.test(x)))].slice(0, 45);
  if (!ids.length) return c.json({ error: "Pilih minimal 1 siswa." }, 400);
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const out: Array<{ id: string; username: string; name: string; pin: string }> = [];
    for (const id of ids) {
      const row = (await tx`select id, username, name from students where id = ${id}`)[0] as undefined | { id: string; username: string; name: string };
      if (!row) continue; // bukan siswa sekolah ini / sudah dihapus
      const buf = new Uint8Array(4); crypto.getRandomValues(buf);
      const pin = String((((buf[0] << 24) | (buf[1] << 16) | (buf[2] << 8) | buf[3]) >>> 0) % 1_000_000).padStart(6, "0");
      await tx`update students set pin_hash = ${await hashPin(pin)}, pin_failed_count = 0, locked_until = null where id = ${row.id}`;
      out.push({ id: row.id, username: row.username, name: row.name, pin });
    }
    await audit(tx, actorFromSession(s), "student.reset_pins", "student", ids.length === 1 ? ids[0] : null, { count: out.length });
    return out;
  });
  return c.json({ ok: true, count: result.length, students: result });
});

api.post("/api/classes/:id/reset-pins", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "Pengawas tidak boleh mengganti PIN." }, 403);
  const classId = c.req.param("id");
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const stus = await tx`select id, username, name from students where class_id = ${classId} and active order by name`;
    const out: Array<{ username: string; name: string; pin: string }> = [];
    for (const row of stus as unknown as Array<{ id: string; username: string; name: string }>) {
      const buf = new Uint8Array(4); crypto.getRandomValues(buf);
      const n = ((buf[0] << 24) | (buf[1] << 16) | (buf[2] << 8) | buf[3]) >>> 0;
      const pin = String(n % 1_000_000).padStart(6, "0");
      const hash = await hashPin(pin);
      await tx`update students set pin_hash = ${hash}, pin_failed_count = 0, locked_until = null
               where id = ${row.id}`;
      out.push({ username: row.username, name: row.name, pin });
    }
    await audit(tx, actorFromSession(s), "class.reset_pins", "class", classId, { count: out.length });
    return out;
  });
  return c.json({ ok: true, count: result.length, students: result });
});

// Hapus semua sesi (dan jawaban/skor) sebuah ujian — berguna untuk ujian
// ulang total atau cleanup test data.
api.post("/api/exams/:id/wipe-sessions", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "hanya admin" }, 403);
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const d = await tx`delete from exam_sessions where exam_id = ${examId} returning id`;
    await audit(tx, actorFromSession(s), "exam.wipe_sessions", "exam", examId, { count: d.length });
    return d.length;
  });
  return c.json({ ok: true, deleted: result });
});

// Archive ujian: set status 'closed' untuk semua ujian berumur > N hari
// dan masih open/scheduled. Payload: { older_than_days: 30 }.
api.post("/api/exams/bulk-archive", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "hanya admin" }, 403);
  const body = await c.req.json().catch(() => null) as null | { older_than_days?: number };
  const days = Math.max(1, Math.min(365, body?.older_than_days ?? 30));
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update exams set status = 'closed'
      where status in ('open','scheduled') and created_at < now() - make_interval(days => ${days})
      returning id`;
    await audit(tx, actorFromSession(s), "exam.bulk_archive", null, null, { count: u.length, days });
    return u.length;
  });
  return c.json({ ok: true, archived: r, days });
});

// Reset PIN siswa (admin/guru). Body: { pin: "4-8 digit" }
api.post("/api/students/:id/reset-pin", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | { pin: string };
  if (!body?.pin || !/^\d{4,8}$/.test(body.pin)) return c.json({ error: "pin harus 4-8 digit" }, 400);
  const pin_hash = await hashPin(body.pin);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`update students set pin_hash = ${pin_hash},
         pin_failed_count = 0, locked_until = null
       where id = ${id} returning id`,
  );
  if (r.length === 0) return c.json({ error: "siswa tidak ditemukan" }, 404);
  return c.json({ ok: true });
});

// Nilai manual untuk soal uraian: input per sesi × soal.
api.post("/api/sessions/:sid/manual-score", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sessionId = c.req.param("sid");
  const body = await c.req.json().catch(() => null) as null | {
    scores: Array<{ question_id: string; score: number }>;
  };
  if (!body?.scores) return c.json({ error: "bad body" }, 400);
  const sql = connectDb(c.env);
  const out = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    // Simpan nilai manual di answers.answer (merge ke objek yang ada) agar
    // audit tetap kelihatan dan agar aggregasi tetap lewat satu tabel.
    for (const row of body.scores) {
      await tx`update answers
        set answer = coalesce(answer, '{}'::jsonb) || ${{ manual_score: row.score } as unknown as string}
        where session_id = ${sessionId} and question_id = ${row.question_id}`;
    }
    const sess = await tx`select exam_id, student_id, status from exam_sessions where id = ${sessionId}`;
    if (sess.length === 0) throw new Error("sesi tidak ditemukan");
    const r = sess[0] as { exam_id: string; student_id: string };
    const sc = await writeScore(tx, sessionId, r.exam_id, r.student_id, s.sid, s.uid);
    return { ok: true, final: sc.score };
  });
  return c.json(out);
});

// Hitung ulang nilai siswa yang sudah mengumpulkan (mis. kunci jawaban diperbaiki saat/sesudah ujian).
// Diproses 8 sesi per permintaan (batas query D1 per permintaan); klien memanggil ulang dengan "after" sampai selesai.
// Nilai uraian yang sudah diberi guru tetap dipakai (tersimpan di jawaban).
api.post("/api/exams/:id/regrade", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "Pengawas tidak boleh mengubah nilai." }, 403);
  const examId = c.req.param("id");
  const body = await c.req.json().catch(() => ({})) as { after?: string };
  const after = typeof body.after === "string" ? body.after : "";
  const sql = connectDb(c.env);
  const out = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const rows = await tx`select es.id, es.student_id, sc.final_score from exam_sessions es left join scores sc on sc.session_id = es.id
      where es.exam_id = ${examId} and es.status in ('submitted','expired') and es.id > ${after} order by es.id limit 8`;
    let changed = 0;
    for (const r of rows as unknown as Array<{ id: string; student_id: string; final_score: string | number | null }>) {
      const sc = await writeScore(tx, r.id, examId, r.student_id, s.sid);
      if (r.final_score == null || Math.abs(Number(r.final_score) - sc.score) > 0.001) changed++;
    }
    const last = (rows as unknown as Array<{ id: string }>).at(-1)?.id ?? null;
    return { done: rows.length, changed, next: rows.length === 8 ? last : null };
  });
  return c.json(out);
});

// Publikasikan bank soal: pilih kategori (atau semua), buat shared_banks
// dengan slug URL-safe. Siapa saja bisa unduh via /public/banks/:slug.
api.post("/api/shared-banks", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | {
    slug: string; title: string; description?: string; category_id?: string | null;
  };
  if (!body?.slug || !body?.title) return c.json({ error: "slug dan title wajib" }, 400);
  if (!/^[a-z0-9-]{3,64}$/.test(body.slug)) return c.json({ error: "slug: huruf kecil/digit/strip 3-64" }, 400);
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    // Kunci jawaban ikut terbit — tolak bila ada soal yang masih dipakai ujian berjalan/terjadwal.
    const live = await tx`select cast(count(distinct q.id) as integer) as n from questions q
      join exam_questions eq on eq.question_id = q.id
      join exams e on e.id = eq.exam_id and e.status in ('open', 'scheduled')
      where ${body.category_id ?? null}::uuid is null or q.category_id = ${body.category_id ?? null}::uuid`;
    const n = (live[0] as { n: number }).n;
    if (n > 0) throw new Error(`${n} soal masih dipakai ujian yang terbuka/terjadwal. Terbitkan setelah ujian ditutup.`);
    const qs = body.category_id
      ? await tx`select q.type, q.content, q.points, k.answer_key, k.rubric
                  from questions q left join question_keys k on k.question_id = q.id
                  where q.category_id = ${body.category_id}`
      : await tx`select q.type, q.content, q.points, k.answer_key, k.rubric
                  from questions q left join question_keys k on k.question_id = q.id`;
    const payload = { version: 1, exported_at: new Date().toISOString(),
      questions: qs };
    const ins = await tx`insert into shared_banks (school_id, slug, title, description, payload, created_by)
      values (${s.sid}, ${body.slug}, ${body.title}, ${body.description ?? null},
              ${payload as unknown as string}, ${s.uid})
      returning id, slug, title`;
    await audit(tx, actorFromSession(s), "bank.publish", "shared_bank",
      (ins[0] as { id: string }).id, { slug: body.slug, count: (qs as unknown as unknown[]).length });
    return { ...(ins[0] as object), count: (qs as unknown as unknown[]).length };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in result) return c.json(result, 400);
  return c.json(result, 201);
});

// Katalog bank soal publik semua sekolah.
api.get("/api/public-banks", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    listPublicBanks(tx));
  return c.json(rows);
});

// Soal tersimpan (content + kunci) → bentuk body editor, supaya bisa lewat buildQuestion.
function bodyFromStored(q: { type: string; content: Record<string, unknown>; answer_key: Record<string, unknown> | null; rubric: string | null; points: unknown }) {
  const k = q.answer_key ?? {}, ct = q.content;
  const b: Record<string, unknown> = { type: q.type, text: ct.text, points: Number(q.points) || 1 };
  if (typeof ct.image === "string") b.image = ct.image;
  if (Array.isArray(ct.option_images)) b.option_images = ct.option_images;
  if (typeof ct.text_after === "string") b.text_after = ct.text_after;
  if (q.type === "pg") { b.options = ct.options; b.correct = k.index; }
  else if (q.type === "benar_salah") b.correct = k.index === 0;
  else if (q.type === "pgk_centang") { b.options = ct.options; b.correct_indexes = k.correct; }
  else if (q.type === "isian") b.accepted = k.accepted;
  else if (q.type === "pgk_kategori") { b.cats = ct.cats; b.statements = ct.statements; b.values = ((k.values as number[]) ?? []).map((v) => v === 0); if (k.all_or_nothing === true) b.all_or_nothing = true; }
  else if (q.type === "uraian") b.rubric = q.rubric;
  else if (q.type === "menjodohkan") {
    const left = (ct.left as string[]) ?? [], right = (ct.right as string[]) ?? [];
    const pairs = (k.pairs as [number, number][]) ?? [];
    b.left = left; b.right = left.map((_, i) => right[pairs.find((p) => p[0] === i)?.[1] ?? i]);
  }
  return b;
}

// Salin isi bank publik ke bank soal sekolah sendiri (kategori = judul bank).
api.post("/api/public-banks/:slug/save", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const slug = c.req.param("slug");
  const sql = connectDb(c.env);
  const out = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const r = await publicBank(tx, slug);
    if (r.length === 0) return null;
    const bank = r[0] as { title: string; payload: { questions: Array<{ type: string; content: Record<string, unknown>; answer_key: Record<string, unknown> | null; rubric: string | null; points: unknown }> } };
    const cat = await tx`select id from categories where lower(name) = lower(${bank.title})`;
    if (isD1(tx)) {
      // D1: kategori (bila baru) + semua soal + kunci + hitungan unduh dalam SATU transaksi; gagal di tengah tak menyisakan
      // sebagian soal (yang bila diulang menjadi duplikat). Id dibuat di sini karena tak ada "returning" antar langkah.
      const catId = cat.length ? (cat[0] as { id: string }).id : crypto.randomUUID();
      const qRows: Array<Record<string, unknown>> = [], kRows: Array<Record<string, unknown>> = [];
      let skip = 0;
      for (const raw of bank.payload.questions ?? []) {
        const q = buildQuestion({ ...bodyFromStored(raw), category_id: catId });
        if ("error" in q) { skip++; continue; }
        const qid = crypto.randomUUID();
        qRows.push({ id: qid, school_id: s.sid, author_id: s.uid, type: q.type, content: q.content, points: q.points, category_id: q.categoryId });
        kRows.push({ question_id: qid, school_id: s.sid, answer_key: q.answer_key, rubric: q.rubric });
      }
      await atomic(tx, [
        ...(cat.length ? [] : [(x: typeof tx) => x`insert into categories (id, school_id, name) values (${catId}, ${s.sid}, ${bank.title})`]),
        ...(qRows.length ? [(x: typeof tx) => x`insert into questions ${x(qRows, "id", "school_id", "author_id", "type", "content", "points", "category_id")}`] : []),
        ...(kRows.length ? [(x: typeof tx) => x`insert into question_keys ${x(kRows, "question_id", "school_id", "answer_key", "rubric")}`] : []),
      ]);
      await incrementBankDownload(tx, slug);
      await audit(tx, actorFromSession(s), "bank.save", "shared_bank", null, { slug, ok: qRows.length, skip });
      return { ok: qRows.length, skip, category: bank.title };
    }
    const catId = cat.length ? (cat[0] as { id: string }).id
      : ((await tx`insert into categories (school_id, name) values (${s.sid}, ${bank.title}) returning id`)[0] as { id: string }).id;
    let ok = 0, skip = 0;
    for (const raw of bank.payload.questions ?? []) {
      const q = buildQuestion({ ...bodyFromStored(raw), category_id: catId });
      if ("error" in q) { skip++; continue; }
      const ins = await tx`insert into questions (school_id, author_id, type, content, points, category_id)
        values (${s.sid}, ${s.uid}, ${q.type}, ${q.content as unknown as string}, ${q.points}, ${q.categoryId}) returning id`;
      await tx`insert into question_keys (question_id, school_id, answer_key, rubric)
        values (${(ins[0] as { id: string }).id}, ${s.sid}, ${q.answer_key as unknown as string}, ${q.rubric})`;
      ok++;
    }
    await incrementBankDownload(tx, slug);
    await audit(tx, actorFromSession(s), "bank.save", "shared_bank", null, { slug, ok, skip });
    return { ok, skip, category: bank.title };
  });
  if (!out) return c.json({ error: "bank tidak ditemukan" }, 404);
  return c.json(out);
});

api.get("/api/shared-banks", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    isD1(tx)
      ? tx`select id, slug, title, description, download_count, created_at,
              json_array_length(payload, '$.questions') as question_count
         from shared_banks order by created_at desc`
      : tx`select id, slug, title, description, download_count, created_at,
              jsonb_array_length(payload->'questions') as question_count
         from shared_banks order by created_at desc`,
  );
  return c.json(rows);
});

api.delete("/api/shared-banks/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from shared_banks where id = ${c.req.param("id")} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// Export bank soal ke CSV (round-trip dengan /api/questions/import).
api.get("/api/questions/export.csv", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select q.type, q.content, q.points, k.answer_key, k.rubric, cat.name as category
       from questions q
       left join question_keys k on k.question_id = q.id
       left join categories cat on cat.id = q.category_id
       order by q.created_at desc`,
  );
  type R = { type: string; content: { text: string; options?: string[] }; points: string;
    answer_key: { index?: number; accepted?: string[] } | null; rubric: string | null; category: string | null };
  const esc = (v: unknown) => {
    if (v == null) return "";
    const t = typeof v === "string" ? v : String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const lines = ["type,text,options,correct,accepted,rubric,points,category"];
  for (const r of rows as unknown as R[]) {
    let options = "", correct = "", accepted = "";
    if (r.type === "pg") {
      options = (r.content.options ?? []).join("|");
      correct = r.answer_key?.index != null ? String(r.answer_key.index) : "";
    } else if (r.type === "benar_salah") {
      correct = r.answer_key?.index === 0 ? "true" : "false";
    } else if (r.type === "isian") {
      accepted = (r.answer_key?.accepted ?? []).join("|");
    }
    lines.push([r.type, r.content.text, options, correct, accepted, r.rubric, r.points, r.category].map(esc).join(","));
  }
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bank-soal.csv"`,
    },
  });
});

// Import bank soal dari CSV. Format header:
//   type,text,options,correct,accepted,rubric,points,category
// options & accepted dipisah dengan '|'. correct untuk pg = index 0-based,
// untuk benar_salah = true/false. Category dicocokkan dengan nama.
api.post("/api/questions/import", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const text = await c.req.text();
  const rows = parseCsv(text);
  if (rows.length === 0) return c.json({ error: "csv kosong" }, 400);
  const header = rows[0].map((x) => x.toLowerCase().trim());
  const idx: Record<string, number> = {};
  for (const k of ["type","text","options","correct","accepted","rubric","points","category"]) {
    idx[k] = header.indexOf(k);
  }
  if (idx.type < 0 || idx.text < 0) {
    return c.json({ error: "header wajib: type, text (opsional: options, correct, accepted, rubric, points, category)" }, 400);
  }
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const cats = await tx`select id, name from categories`;
    const catMap = new Map<string, string>();
    for (const r of cats as unknown as Array<{ id: string; name: string }>) catMap.set(r.name, r.id);
    const ok: string[] = []; const fail: { row: number; error: string }[] = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]; if (r.length <= 1 && (!r[0] || r[0] === "")) continue;
      const type = r[idx.type]?.trim();
      const qtext = r[idx.text]?.trim();
      const points = idx.points >= 0 && r[idx.points] ? parseFloat(r[idx.points]) : 1;
      const catName = idx.category >= 0 ? r[idx.category]?.trim() : "";
      const categoryId: string | null = catName ? (catMap.get(catName) ?? null) : null;
      if (catName && !categoryId) { fail.push({ row: i + 1, error: `kategori '${catName}' tidak ada` }); continue; }
      if (!type || !qtext) { fail.push({ row: i + 1, error: "type/text kosong" }); continue; }

      let content: Record<string, unknown>; let answer_key: unknown; let rubric: string | null = null;
      if (type === "pg") {
        const options = (r[idx.options] ?? "").split("|").map((x) => x.trim()).filter(Boolean);
        const correct = parseInt((r[idx.correct] ?? "").trim(), 10);
        if (options.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= options.length) {
          fail.push({ row: i + 1, error: "pg: butuh ≥2 opsi (|) dan correct index valid" }); continue;
        }
        content = { text: qtext, options }; answer_key = { index: correct };
      } else if (type === "benar_salah") {
        const v = (r[idx.correct] ?? "").trim().toLowerCase();
        if (v !== "true" && v !== "false" && v !== "benar" && v !== "salah") {
          fail.push({ row: i + 1, error: "benar_salah: correct harus true/false/benar/salah" }); continue;
        }
        const isTrue = v === "true" || v === "benar";
        content = { text: qtext, options: ["Benar", "Salah"] }; answer_key = { index: isTrue ? 0 : 1 };
      } else if (type === "isian") {
        const accepted = (r[idx.accepted] ?? "").split("|").map((x) => x.trim()).filter(Boolean);
        if (accepted.length === 0) { fail.push({ row: i + 1, error: "isian: accepted kosong" }); continue; }
        content = { text: qtext }; answer_key = { accepted };
      } else if (type === "uraian") {
        content = { text: qtext }; answer_key = { manual: true };
        rubric = idx.rubric >= 0 ? (r[idx.rubric] ?? "").trim() || null : null;
      } else {
        fail.push({ row: i + 1, error: `tipe '${type}' tidak didukung` }); continue;
      }
      try {
        const q = await tx`insert into questions
          (school_id, author_id, type, content, points, category_id)
          values (${s.sid}, ${s.uid}, ${type}, ${content as unknown as string}, ${points}, ${categoryId})
          returning id`;
        const qid = (q[0] as { id: string }).id;
        await tx`insert into question_keys (question_id, school_id, answer_key, rubric)
          values (${qid}, ${s.sid}, ${answer_key as unknown as string}, ${rubric})`;
        ok.push(qid);
      } catch (e) {
        fail.push({ row: i + 1, error: (e as Error).message.slice(0, 120) });
      }
    }
    return { ok: ok.length, fail };
  });
  return c.json(result);
});

// Unggah banyak soal sekaligus (dari Excel yang dibaca di browser). Setiap
// baris memakai aturan yang sama dengan editor; kategori dibuat bila belum ada.
api.post("/api/questions/bulk", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { questions: Array<Record<string, unknown>> };
  if (!body || !Array.isArray(body.questions) || body.questions.length === 0) return c.json({ error: "tidak ada soal" }, 400);
  if (body.questions.length > 500) return c.json({ error: "maksimal 500 soal sekali unggah" }, 400);
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const cats = new Map<string, string>();
    for (const r of await tx`select id, name from categories` as unknown as Array<{ id: string; name: string }>) cats.set(r.name.toLowerCase(), r.id);
    let ok = 0; const ids: string[] = []; const fail: Array<{ row: number; error: string }> = [];
    if (isD1(tx)) {
      // D1: dibatasi jumlah query per permintaan dan tak punya "returning" antar langkah, jadi: id dibuat di sini,
      // lalu kategori + soal + kunci masuk sebagai insert banyak baris dalam SATU transaksi (semua soal atau tidak sama sekali).
      const newCats: Array<Record<string, unknown>> = [], qRows: Array<Record<string, unknown>> = [], kRows: Array<Record<string, unknown>> = [];
      for (let i = 0; i < body.questions.length; i++) {
        const row = { ...body.questions[i] };
        const cname = typeof row.category_name === "string" ? row.category_name.trim() : "";
        if (cname) {
          let cid = cats.get(cname.toLowerCase());
          if (!cid) { cid = crypto.randomUUID(); cats.set(cname.toLowerCase(), cid); newCats.push({ id: cid, school_id: s.sid, name: cname }); }
          row.category_id = cid;
        }
        const q = buildQuestion(row);
        if ("error" in q) { fail.push({ row: Number(row.row ?? i + 2), error: q.error }); continue; }
        const qid = crypto.randomUUID();
        qRows.push({ id: qid, school_id: s.sid, author_id: s.uid, type: q.type, content: q.content, points: q.points, category_id: q.categoryId });
        kRows.push({ question_id: qid, school_id: s.sid, answer_key: q.answer_key, rubric: q.rubric });
        ids.push(qid); ok++;
      }
      await atomic(tx, [
        ...(newCats.length ? [(x: typeof tx) => x`insert into categories ${x(newCats, "id", "school_id", "name")}`] : []),
        ...(qRows.length ? [(x: typeof tx) => x`insert into questions ${x(qRows, "id", "school_id", "author_id", "type", "content", "points", "category_id")}`] : []),
        ...(kRows.length ? [(x: typeof tx) => x`insert into question_keys ${x(kRows, "question_id", "school_id", "answer_key", "rubric")}`] : []),
      ]);
      await audit(tx, actorFromSession(s), "question.bulk", "question", null, { ok, fail: fail.length });
      return { ok, ids, fail };
    }
    for (let i = 0; i < body.questions.length; i++) {
      const row = { ...body.questions[i] };
      const cname = typeof row.category_name === "string" ? row.category_name.trim() : "";
      if (cname) {
        let cid = cats.get(cname.toLowerCase());
        if (!cid) {
          const ins = await tx`insert into categories (school_id, name) values (${s.sid}, ${cname}) returning id`;
          cid = (ins[0] as { id: string }).id; cats.set(cname.toLowerCase(), cid);
        }
        row.category_id = cid;
      }
      const q = buildQuestion(row);
      if ("error" in q) { fail.push({ row: Number(row.row ?? i + 2), error: q.error }); continue; }
      const ins = await tx`insert into questions (school_id, author_id, type, content, points, category_id)
        values (${s.sid}, ${s.uid}, ${q.type}, ${q.content as unknown as string}, ${q.points}, ${q.categoryId}) returning id`;
      const qid = (ins[0] as { id: string }).id;
      await tx`insert into question_keys (question_id, school_id, answer_key, rubric)
        values (${qid}, ${s.sid}, ${q.answer_key as unknown as string}, ${q.rubric})`;
      ok++; ids.push(qid);
    }
    await audit(tx, actorFromSession(s), "question.bulk", "question", null, { ok, fail: fail.length });
    return { ok, ids, fail };
  });
  return c.json(result);
});

// Satu soal lengkap (dengan gambar/audio & kunci) untuk editor.
// Gambar soal / gambar pilihan (?o=indeks) sebagai file, untuk pratinjau di bank soal (daftar tidak membawa data gambar).
api.get("/api/questions/:id/img", async (c) => {
  const s = getSess(c);
  const o = c.req.query("o");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select content from questions where id = ${c.req.param("id")}`);
  if (r.length === 0) return c.notFound();
  const ct = (r[0] as { content: { image?: string; option_images?: (string | null)[] } }).content;
  const uri = o === undefined ? ct.image : ct.option_images?.[Number(o)];
  const m = typeof uri === "string" ? /^data:(image\/(?:png|jpeg|gif|webp|svg\+xml));base64,(.+)$/.exec(uri) : null;
  if (!m) return c.notFound();
  const bin = Uint8Array.from(atob(m[2]), (ch) => ch.charCodeAt(0));
  return new Response(bin, { headers: { "Content-Type": m[1], "Cache-Control": "private, max-age=300",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'", "X-Content-Type-Options": "nosniff" } });
});

api.get("/api/questions/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select q.id, q.type, q.content, q.points, q.category_id, q.passage_id, k.answer_key, k.rubric,
              cast((select count(*) from exam_questions eq join exams e on e.id = eq.exam_id
               where eq.question_id = q.id and e.status in ('open','scheduled')) as integer) as live_exams
       from questions q left join question_keys k on k.question_id = q.id where q.id = ${c.req.param("id")}`);
  if (r.length === 0) return c.json({ error: "soal tidak ditemukan" }, 404);
  return c.json(r[0]);
});

// Ubah soal. Gambar/audio lama dipertahankan bila body tidak menyertakannya
// (image: "" untuk menghapus).
api.patch("/api/questions/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | Record<string, unknown>;
  if (!body) return c.json({ error: "bad body" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const old = await tx`select content, passage_id from questions where id = ${id}`;
    if (old.length === 0) return { error: "soal tidak ditemukan", status: 404 as const };
    const prev = (old[0] as { content: Record<string, unknown>; passage_id: string | null });
    const merged = { ...body };
    if (merged.image === undefined && prev.content.image) merged.image = prev.content.image;
    if (merged.audio === undefined && prev.content.audio) merged.audio = prev.content.audio;
    if (merged.option_images === undefined && prev.content.option_images) merged.option_images = prev.content.option_images;
    if (merged.text_after === undefined && prev.content.text_after) merged.text_after = prev.content.text_after;
    if (merged.image === "") delete merged.image;
    if (merged.audio === "") delete merged.audio;
    if (merged.passage_id === undefined) merged.passage_id = prev.passage_id;
    if (merged.hint === undefined && prev.content.hint) merged.hint = prev.content.hint;
    const q = buildQuestion(merged);
    if ("error" in q) return q;
    await tx`update questions set type = ${q.type}, content = ${q.content as unknown as string}, points = ${q.points},
               category_id = ${q.categoryId}, passage_id = ${q.passageId}, updated_at = now() where id = ${id}`;
    // Ujian yang memakai soal ini: naikkan versi isi supaya layar siswa yang sedang mengerjakan memperbarui sendiri.
    await tx`update exams set content_rev = content_rev + 1 where id in (select exam_id from exam_questions where question_id = ${id})`;
    await tx`insert into question_keys (question_id, school_id, answer_key, rubric)
             values (${id}, ${s.sid}, ${q.answer_key as unknown as string}, ${q.rubric})
             on conflict (question_id) do update set answer_key = excluded.answer_key, rubric = excluded.rubric`;
    await audit(tx, actorFromSession(s), "question.update", "question", id);
    return { ok: true, id };
  });
  if ("error" in r) return c.json({ error: r.error }, r.status);
  return c.json(r);
});

// Pindahkan soal terpilih ke kategori lain (dibuat bila belum ada).
api.post("/api/questions/move", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { ids?: unknown[]; to_name?: string };
  const ids = (body?.ids ?? []).filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 2000);
  const to = body?.to_name?.trim();
  if (!ids.length || !to) return c.json({ error: "Pilih soal dan isi kategori tujuan." }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const hit = await tx`select id from categories where lower(name) = lower(${to}) limit 1`;
    const toId = hit.length ? (hit[0] as { id: string }).id
      : ((await tx`insert into categories (school_id, name) values (${s.sid}, ${to}) returning id`)[0] as { id: string }).id;
    const u = await tx`update questions set category_id = ${toId} where id in ${tx(ids)} returning id`;
    return { moved: u.length, category_id: toId, created: !hit.length };
  });
  return c.json({ ok: true, ...r });
});

// Samakan poin banyak soal sekaligus (tombol "Atur poin" di Bank soal).
api.post("/api/questions/points", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { ids?: unknown[]; points?: unknown };
  const ids = (body?.ids ?? []).filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 2000);
  const pts = Number(body?.points);
  if (!ids.length || !(pts > 0) || pts > 1000) return c.json({ error: "Poin harus angka lebih dari 0." }, 400);
  const sql = connectDb(c.env);
  const n = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) =>
    (await tx`update questions set points = ${pts} where id in ${tx(ids)} returning id`).length);
  return c.json({ ok: true, updated: n });
});

// Hapus banyak soal sekaligus (dipilih di Bank soal). Soal juga lepas dari ujian yang memakainya.
api.post("/api/questions/delete-bulk", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { ids?: unknown[] };
  const ids = (body?.ids ?? []).filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 2000);
  if (!ids.length) return c.json({ error: "Tidak ada soal yang dipilih." }, 400);
  const sql = connectDb(c.env);
  const n = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const r = await tx`delete from questions where id in ${tx(ids)} returning id`;
    await audit(tx, actorFromSession(s), "question.delete_bulk", "question", null, { count: r.length });
    return r.length;
  });
  return c.json({ ok: true, deleted: n });
});

api.delete("/api/questions/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from questions where id = ${c.req.param("id")} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// Auto-generate ujian dari bank soal. Body: {title, duration_minutes,
// counts: {pg?: n, benar_salah?: n, isian?: n, uraian?: n, …},
// category_ids?: [uuid], kind?: harian/…}
// Soal dipilih acak per tipe. Ujian baru dibuat dengan status draft dan
// soal yang terpilih di-attach.
api.post("/api/exams/generate", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | {
    title: string; duration_minutes: number; kind?: string;
    counts: Record<string, number>; category_ids?: string[];
  };
  if (!body?.title || !body.duration_minutes || !body.counts) return c.json({ error: "data kurang" }, 400);
  const sql = connectDb(c.env);
  const result = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const picked: string[] = []; const detail: Record<string, number> = {};
    for (const [type, countAny] of Object.entries(body.counts)) {
      const count = Math.max(0, Math.floor(Number(countAny) || 0));
      if (count === 0) continue;
      const rows = body.category_ids && body.category_ids.length
        ? await tx`select id from questions where type = ${type}
                   and category_id in ${tx(body.category_ids)}
                   order by random() limit ${count}`
        : await tx`select id from questions where type = ${type}
                   order by random() limit ${count}`;
      const ids = (rows as unknown as Array<{ id: string }>).map((r) => r.id);
      for (const id of ids) picked.push(id);
      detail[type] = ids.length;
    }
    if (picked.length === 0) throw new Error("tidak ada soal yang cocok dengan filter");
    const ins = await tx`insert into exams (school_id, creator_id, title, kind, duration_minutes, status)
      values (${s.sid}, ${s.uid}, ${body.title}, ${body.kind ?? "tryout"}, ${body.duration_minutes}, 'draft')
      returning id`;
    const examId = (ins[0] as { id: string }).id;
    for (let i = 0; i < picked.length; i++) {
      await tx`insert into exam_questions (exam_id, question_id, school_id, position)
               values (${examId}, ${picked[i]}, ${s.sid}, ${i + 1})`;
    }
    await audit(tx, actorFromSession(s), "exam.generate", "exam", examId, { picked: detail });
    return { exam_id: examId, picked: detail, total: picked.length };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in result) return c.json(result, 400);
  return c.json(result);
});

// ===== Grup ujian (rangkaian) =====

api.get("/api/exam-groups", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select g.id, g.title, g.description, g.strict_order,
              (select count(*) from exams e where e.group_id = g.id) as exam_count
       from exam_groups g order by g.created_at desc`,
  );
  return c.json(rows);
});

api.post("/api/exam-groups", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | { title: string; description?: string; strict_order?: boolean };
  if (!body?.title) return c.json({ error: "judul wajib" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`insert into exam_groups (school_id, title, description, strict_order)
       values (${s.sid}, ${body.title}, ${body.description ?? null}, ${body.strict_order ?? true})
       returning id, title, strict_order`,
  );
  return c.json(r[0], 201);
});

api.delete("/api/exam-groups/:id", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "forbidden" }, 403);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from exam_groups where id = ${c.req.param("id")} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

// ===== Ujian =====

api.get("/api/exams", async (c) => {
  const s = getSess(c);
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select e.id, e.title, e.kind, e.duration_minutes, e.status,
              (select count(*) from exam_questions eq where eq.exam_id = e.id) as question_count,
              (select count(*) from exam_classes ec where ec.exam_id = e.id) as class_count
       from exams e order by e.created_at desc`,
  );
  return c.json(rows);
});

// Ulasan guru/admin: tampil langsung di beranda. Satu ulasan per ujian per guru (kirim ulang = memperbarui).
api.post("/api/reviews", async (c) => {
  const s = getSess(c);
  const b = await c.req.json().catch(() => null) as null | { rating?: number; body?: string; exam_id?: string | null; author?: string };
  const text = String(b?.body ?? "").replace(/\s+/g, " ").trim().slice(0, 400);
  const rating = Math.min(5, Math.max(1, Math.round(Number(b?.rating) || 5)));
  if (text.length < 5) return c.json({ error: "Tulis ulasan minimal 5 huruf." }, 400);
  const examId = typeof b?.exam_id === "string" && b.exam_id ? b.exam_id : null;
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const [u, sc, ex, old] = await Promise.all([
      tx`select name, email from users where id = ${s.uid}`,
      tx`select name from schools where id = ${s.sid}`,
      examId ? tx`select title from exams where id = ${examId}` : Promise.resolve([]),
      examId ? tx`select id from reviews where user_id = ${s.uid} and exam_id = ${examId}` : Promise.resolve([]),
    ]);
    const uu = u[0] as { name: string | null; email: string } | undefined;
    const author = String(b?.author ?? "").trim().slice(0, 60) || uu?.name || (uu?.email ?? "Guru").split("@")[0];
    const exTitle = (ex[0] as { title: string } | undefined)?.title;
    const context = [(sc[0] as { name: string } | undefined)?.name, exTitle].filter(Boolean).join(" · ").slice(0, 120);
    const exId = exTitle ? examId : null;
    if ((old as unknown[]).length) {
      const id = (old[0] as { id: string }).id;
      await tx`update reviews set rating = ${rating}, body = ${text}, author = ${author}, context = ${context}, hidden = 0 where id = ${id}`;
      return { id, updated: true };
    }
    const ins = await tx`insert into reviews (school_id, user_id, exam_id, author, context, rating, body)
      values (${s.sid}, ${s.uid}, ${exId}, ${author}, ${context}, ${rating}, ${text}) returning id`;
    return { id: (ins[0] as { id: string }).id, updated: false };
  });
  return c.json({ ok: true, ...r });
});

// ===== Hasil ujian (analitik) =====
// Simpan KKM ujian di scoring_config.kkm (dibaca halaman Hasil).
api.post("/api/exams/:id/kkm", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const b = await c.req.json().catch(() => null) as null | { kkm?: number };
  const kkm = Math.round(Number(b?.kkm));
  if (!Number.isFinite(kkm) || kkm < 0 || kkm > 100) return c.json({ error: "KKM harus angka 0 sampai 100." }, 400);
  const sql = connectDb(c.env);
  const ok = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const r = await tx`select scoring_config from exams where id = ${id}`;
    if (!r.length) return false;
    const raw = (r[0] as { scoring_config: unknown }).scoring_config;
    const cfg = typeof raw === "string" ? JSON.parse(raw || "{}") : (raw ?? {});
    await tx`update exams set scoring_config = ${JSON.stringify({ ...cfg, kkm })} where id = ${id}`;
    return true;
  });
  return ok ? c.json({ ok: true, kkm }) : c.json({ error: "Ujian tidak ditemukan." }, 404);
});

// Draf ujian remedial: soal yang paling banyak salah dijawab siswa di bawah KKM, kelas peserta sama.
api.post("/api/exams/:id/remedial", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const out = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const raw = await loadResults(tx, id);
    if (!raw.exam) return { error: "Ujian tidak ditemukan." };
    const r = aggregateResults(raw);
    if (!r.remedialQuestionIds.length) return { error: "Belum ada soal yang bisa dijadikan remedial." };
    const ex = await tx`select kind, duration_minutes from exams where id = ${id}`;
    const e0 = ex[0] as { kind: string; duration_minutes: number };
    const ins = await tx`insert into exams (school_id, creator_id, title, kind, duration_minutes, status)
      values (${s.sid}, ${s.uid}, ${("Remedial: " + raw.exam.title).slice(0, 200)}, ${e0.kind}, ${e0.duration_minutes}, 'draft') returning id`;
    const examId = (ins[0] as { id: string }).id;
    const qs = r.remedialQuestionIds.map((qid, i) => ({ exam_id: examId, question_id: qid, school_id: s.sid, position: i + 1 }));
    const cls = raw.classes.map((k) => ({ exam_id: examId, class_id: k.id, school_id: s.sid }));
    await atomic(tx, [
      (q) => q`insert into exam_questions ${q(qs, "exam_id", "question_id", "school_id", "position")}`,
      ...(cls.length ? [(q: typeof tx) => q`insert into exam_classes ${q(cls, "exam_id", "class_id", "school_id")}`] : []),
    ]);
    await audit(tx, actorFromSession(s), "exam.remedial", "exam", examId, { from: id, questions: qs.length });
    return { exam_id: examId, questions: qs.length };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in out) return c.json(out, 400);
  return c.json(out);
});

// Excel hasil ujian: lembar Rekap nilai + Analisis butir soal (+ Kategori). ?kelas=<id> membatasi ke satu kelas.
api.get("/api/exams/:id/results.xlsx", async (c) => {
  const s = getSess(c);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const raw = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) => loadResults(tx, id));
  if (!raw.exam) return c.json({ error: "Ujian tidak ditemukan." }, 404);
  const r = aggregateResults(raw, { classId: c.req.query("kelas") || null });
  const ST: Record<string, string> = { selesai: "Selesai", mengerjakan: "Mengerjakan", terkunci: "Terkunci", belum: "Belum mulai" };
  const pc = (x: number | null) => (x === null ? null : Math.round(x * 1000) / 10);
  const rekapRows: (string | number | null)[][] = [
    [raw.exam.title], [`KKM ${r.kkm} · Rata-rata ${r.kpi.avg ?? "-"} · Tuntas ${r.kpi.passed} dari ${r.kpi.scored} siswa · Selesai ${r.counts.done} dari ${r.counts.participants}`], [],
    ["No", "Nama", "Username", "Kelas", "Status", "Nilai", "Keterangan", "Benar", "Salah", "Kosong", "Durasi (menit)"],
    ...[...r.students].sort((a, b) => a.class_name.localeCompare(b.class_name, "id") || a.name.localeCompare(b.name, "id")).map((x, i) => [
      i + 1, x.name, x.username, x.class_name, ST[x.status], x.score,
      x.score === null ? null : x.score < r.kkm ? "Remedial" : "Tuntas",
      x.status === "selesai" ? x.benar : null, x.status === "selesai" ? x.salah : null, x.status === "selesai" ? x.kosong : null, x.minutes]),
  ];
  const itemRowsX: (string | number | null)[][] = [
    ["No soal", "Kategori", "Tipe", "Dijawab", "Benar", "Kosong", "% benar", "Keterangan", "Soal"],
    ...r.items.map((x) => [x.no, x.category, x.type, x.n, x.correct, x.empty, pc(x.pct), x.hard ? "Perlu dicek (< 30% benar)" : null, x.text.slice(0, 500)]),
  ];
  const catRows: (string | number | null)[][] = [["Kategori / materi", "Jawaban", "Benar", "% benar"], ...r.categories.map((x) => [x.name, x.total, x.correct, pc(x.pct)])];
  const safe = raw.exam.title.replace(/[^\w-]+/g, "-").slice(0, 60);
  return new Response(toXlsx([{ name: "Rekap nilai", rows: rekapRows }, { name: "Analisis butir soal", rows: itemRowsX }, { name: "Per materi", rows: catRows }]) as unknown as BodyInit, {
    headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="hasil-${safe}.xlsx"` } });
});

api.post("/api/exams", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const body = await c.req.json().catch(() => null) as null | {
    title: string; kind: string; duration_minutes: number;
    starts_at?: string | null; ends_at?: string | null;
    shuffle_questions?: boolean; shuffle_options?: boolean;
    anticheat_level?: "log"|"warn"|"lock"; lock_after_violations?: number | null;
    questions_per_session?: number; use_token?: boolean; show_score?: boolean; hemat?: boolean; hemat_auto?: boolean;
    scoring_config?: { wrong_penalty?: number; category_weights?: Record<string, number> };
    group_id?: string | null; group_position?: number | null;
  };
  if (!body?.title || !body.kind?.trim() || !body.duration_minutes) return c.json({ error: "data ujian kurang" }, 400);
  body.kind = body.kind.trim().slice(0, 60);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`insert into exams (school_id, creator_id, title, kind, duration_minutes,
         starts_at, ends_at, shuffle_questions, shuffle_options, anticheat_level, lock_after_violations,
         questions_per_session, scoring_config, group_id, group_position, use_token, show_score, hemat, hemat_auto)
       values (${s.sid}, ${s.uid}, ${body.title}, ${body.kind}, ${body.duration_minutes},
         ${isoTs(body.starts_at)}, ${isoTs(body.ends_at)},
         ${body.shuffle_questions ?? false}, ${body.shuffle_options ?? false},
         ${body.anticheat_level ?? "log"}, ${body.lock_after_violations ?? null},
         ${body.questions_per_session ?? 0},
         ${(body.scoring_config ?? {}) as unknown as string},
         ${body.group_id ?? null}, ${body.group_position ?? null}, ${body.use_token ?? false}, ${body.show_score ?? true}, ${body.hemat ?? false}, ${body.hemat_auto ?? true})
       returning id`,
  );
  return c.json(r[0], 201);
});

api.delete("/api/exams/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "Pengawas tidak boleh menghapus ujian." }, 403);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const n = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const r = await tx`delete from exams where id = ${id} returning title`;
    if (r.length) await audit(tx, actorFromSession(s), "exam.delete", "exam", id, { title: (r[0] as { title: string }).title });
    return r.length;
  });
  return n ? c.json({ ok: true }) : c.json({ error: "Ujian tidak ditemukan." }, 404);
});

api.patch("/api/exams/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | {
    status?: "draft"|"scheduled"|"open"|"closed"; title?: string; duration_minutes?: number;
    starts_at?: string | null; ends_at?: string | null;
    shuffle_questions?: boolean; shuffle_options?: boolean;
    anticheat_level?: "log"|"warn"|"lock"; lock_after_violations?: number | null;
    questions_per_session?: number; use_token?: boolean; show_score?: boolean; hemat?: boolean; hemat_auto?: boolean;
  };
  if (!body) return c.json({ error: "bad body" }, 400);
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const u = await tx`update exams set
       title = coalesce(${body.title ?? null}, title),
       duration_minutes = coalesce(${body.duration_minutes ?? null}, duration_minutes),
       status = coalesce(${body.status ?? null}, status),
       starts_at = case when ${body.starts_at !== undefined} then ${isoTs(body.starts_at)} else starts_at end,
       ends_at = case when ${body.ends_at !== undefined} then ${isoTs(body.ends_at)} else ends_at end,
       shuffle_questions = coalesce(${body.shuffle_questions ?? null}, shuffle_questions),
       shuffle_options = coalesce(${body.shuffle_options ?? null}, shuffle_options),
       anticheat_level = coalesce(${body.anticheat_level ?? null}, anticheat_level),
       lock_after_violations = case when ${body.lock_after_violations !== undefined}
          then ${body.lock_after_violations ?? null} else lock_after_violations end,
       questions_per_session = coalesce(${body.questions_per_session ?? null}, questions_per_session),
       use_token = coalesce(${body.use_token ?? null}, use_token),
       show_score = coalesce(${body.show_score ?? null}, show_score),
       hemat = coalesce(${body.hemat ?? null}, hemat),
       hemat_auto = coalesce(${body.hemat_auto ?? null}, hemat_auto)
     where id = ${id} returning id, status`;
    if (u.length && body.status) {
      await audit(tx, actorFromSession(s), `exam.${body.status}`, "exam", id, { title: body.title ?? null });
    }
    return u;
  });
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json(r[0]);
});

// Analytics per siswa: tren skor + persen benar per kategori.
api.get("/api/students/:id/analytics", async (c) => {
  const s = getSess(c);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const info = await tx`select name, username from students where id = ${id}`;
    if (info.length === 0) return null;
    const timeline = await tx`
      select e.title, es.finished_at, sc.final_score
      from exam_sessions es
      join exams e on e.id = es.exam_id
      left join scores sc on sc.session_id = es.id
      where es.student_id = ${id} and es.status = 'submitted'
      order by es.finished_at`;
    // Persen benar per kategori: hitung soal + benar dari semua jawaban siswa.
    const [byCat, violations] = await Promise.all([
      isD1(tx) ? categoryStatsD1(tx, id) : tx`
      select coalesce(cat.name, '(tanpa kategori)') as category,
             count(*)::int as total,
             sum(case
               when q.type = 'pg'          and (k.answer_key->>'index')::int = (a.answer->>'index')::int then 1
               when q.type = 'benar_salah' and (k.answer_key->>'index')::int = (a.answer->>'index')::int then 1
               when q.type = 'isian'       and exists(
                 select 1 from jsonb_array_elements_text(k.answer_key->'accepted') x
                 where lower(trim(x.value)) = lower(trim(a.answer->>'text'))) then 1
               when q.type = 'pgk_centang' and (
                 select coalesce(array_agg(x::int order by x), '{}') from jsonb_array_elements_text(k.answer_key->'correct') x
               ) = (
                 select coalesce(array_agg(x::int order by x), '{}') from jsonb_array_elements_text(a.answer->'selected') x
               ) then 1
               when q.type = 'menjodohkan' and a.answer->'pairs' = k.answer_key->'pairs' then 1
               when q.type = 'uraian' and (a.answer->>'manual_score')::numeric >= q.points * 0.5 then 1
               else 0 end)::int as benar
      from answers a
      join questions q on q.id = a.question_id
      join exam_sessions es on es.id = a.session_id
      left join question_keys k on k.question_id = q.id
      left join categories cat on cat.id = q.category_id
      where es.student_id = ${id} and es.status = 'submitted'
      group by cat.name order by cat.name`,
      tx`
      select cast(count(*) as integer) as n, kind
      from violations v join exam_sessions es on es.id = v.session_id
      where es.student_id = ${id} group by kind order by kind`,
    ]);
    return { info: info[0], timeline, byCat, violations };
  });
  if (!data) return c.json({ error: "siswa tidak ditemukan" }, 404);
  return c.json(data);
});

// Chat ujian: list + post dari sisi staf.
api.get("/api/sessions/:sid/messages", async (c) => {
  const s = getSess(c);
  const sessionId = c.req.param("sid");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select id, from_role, from_name, content, created_at from exam_messages
       where session_id = ${sessionId} order by created_at asc limit 100`,
  );
  return c.json(rows);
});

api.post("/api/sessions/:sid/messages", async (c) => {
  const s = getSess(c);
  const sessionId = c.req.param("sid");
  const body = await c.req.json().catch(() => null) as null | { content: string };
  if (!body?.content || body.content.length > 500) return c.json({ error: "pesan kosong / terlalu panjang" }, 400);
  const sql = connectDb(c.env);
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`insert into exam_messages (school_id, session_id, from_role, from_name, content)
       values (${s.sid}, ${sessionId}, 'staff', ${s.email}, ${body.content})`,
  );
  return c.json({ ok: true });
});

// Daftar sesi yang punya pesan belum ditanggapi dari siswa.
api.get("/api/exams/:id/chats", async (c) => {
  const s = getSess(c);
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select es.id as session_id, st.name as student_name,
              (select content from exam_messages where session_id = es.id order by created_at desc limit 1) as last_msg,
              (select from_role from exam_messages where session_id = es.id order by created_at desc limit 1) as last_from,
              (select created_at from exam_messages where session_id = es.id order by created_at desc limit 1) as last_at,
              (select count(*) from exam_messages where session_id = es.id) as msg_count
       from exam_sessions es
       join students st on st.id = es.student_id
       where es.exam_id = ${examId}
         and exists (select 1 from exam_messages where session_id = es.id)
       order by (select max(created_at) from exam_messages where session_id = es.id) desc`,
  );
  return c.json(rows);
});

// Live monitoring: siapa yang sedang mengerjakan ujian.
api.get("/api/exams/:id/live", async (c) => {
  const s = getSess(c);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const [ex, rows] = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) => Promise.all([
    tx`select title, use_token, lock_after_violations from exams where id = ${id}`,
    // Semua siswa di kelas peserta, termasuk yang belum mulai.
    tx`select st.id as student_id, st.name as student_name, st.username, c.name as class_name,
              es.id as session_id, coalesce(es.status, 'none') as status, es.started_at, es.finished_at, es.last_seen_at,
              es.deadline_at, es.violation_count, case when es.status = 'locked' then es.unlock_code end as unlock_code,
              sc.final_score, coalesce(es.answered_count, 0) as answered,
              es.question_order
       from exam_classes ec
       cross join students st
       left join classes c on c.id = st.class_id
       left join exam_sessions es on es.exam_id = ${id} and es.student_id = st.id
       left join scores sc on sc.session_id = es.id
       where ec.exam_id = ${id} and st.class_id = ec.class_id and st.active
       order by c.name, st.name`,
  ]));
  const e = ex[0] as { title: string; use_token: boolean; lock_after_violations: number | null } | undefined;
  if (!e) return c.json({ error: "Ujian tidak ditemukan." }, 404);
  const tok = e.use_token ? await currentToken(c.env.SESSION_SECRET, id) : null;
  const out = (rows as unknown as Array<Record<string, unknown>>).map(({ question_order, ...r }) => ({ ...r, total: orderLength(question_order) }));
  return c.json({ title: e.title, limit: e.lock_after_violations || 3, token: tok?.token ?? null, tokenIn: tok?.expiresIn ?? 0, rows: out });
});

// Export CSV skor peserta satu ujian.
api.get("/api/exams/:id/scores.csv", async (c) => {
  const s = getSess(c);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select st.name as student_name, st.username, c.name as class_name,
              es.status, es.started_at, es.finished_at, es.violation_count,
              sc.auto_score, sc.manual_score, sc.final_score
       from exam_sessions es
       join students st on st.id = es.student_id
       left join classes c on c.id = st.class_id
       left join scores sc on sc.session_id = es.id
       where es.exam_id = ${id}
       order by st.name`,
  );
  const header = ["nama","username","kelas","status","mulai","selesai","pelanggaran","auto","manual","final"];
  const esc = (v: unknown) => {
    if (v == null) return "";
    const s = v instanceof Date ? v.toISOString() : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  type R = { student_name: string; username: string; class_name: string|null; status: string;
    started_at: string|null; finished_at: string|null; violation_count: number;
    auto_score: string|null; manual_score: string|null; final_score: string|null };
  const lines = [header.join(",")];
  for (const r of rows as unknown as R[]) {
    lines.push([r.student_name, r.username, r.class_name, r.status, r.started_at, r.finished_at,
      r.violation_count, r.auto_score, r.manual_score, r.final_score].map(esc).join(","));
  }
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="skor-ujian-${id}.csv"`,
    },
  });
});

// Restore backup: upload JSON hasil /api/reports/backup.json, buat sekolah
// baru dengan ID baru. Kode sekolah harus dipilih yang belum dipakai
// (parameter query ?code=xxx). Dibatasi: hanya admin dari sekolah yang
// sudah ada (bukan unlimited onboarding), dan hanya saat APP_ENV!=production
// kecuali pemanggil terdaftar di system_owners.
// Pulihkan backup ke sekolah ini: data yang hilang/terhapus dikembalikan,
// yang masih ada dilewati (pakai ID asli, jadi aman diulang).
api.post("/api/reports/restore-here", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "Hanya admin." }, 403);
  const p = await c.req.json().catch(() => null) as null | Record<string, Array<Record<string, any>>> & { version?: number };
  if (!p || p.version !== 1 || !Array.isArray(p.questions)) return c.json({ error: "File ini bukan cadangan CBT Yuk." }, 400);
  const sql = connectDb(c.env);
  const tally: Record<string, number> = {};
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    // Satu insert per tabel; baris yang sudah ada dilewati. Tabel yang gagal tidak menggagalkan yang lain.
    const put = async (kind: string, rows: Array<Record<string, any>> | undefined, cols: string[], fill: (r: Record<string, any>) => Record<string, unknown>) => {
      const list = (rows ?? []).map((r) => ({ ...fill(r), school_id: s.sid }));
      if (!list.length) return;
      try {
        const res = await tx.savepoint((sp: typeof tx) => sp`insert into ${sp(kind.split(":")[1])} ${(sp as any)(list, [...cols, "school_id"])} on conflict do nothing`) as unknown as { count: number };
        if (res.count) tally[kind.split(":")[0]] = res.count;
      } catch (e) { console.log("restore", kind, (e as Error).message); }
    };
    const j = (v: unknown) => tx.json(v as never);
    await put("kelas:classes", p.classes, ["id", "name", "grade", "year"], (r) => ({ id: r.id, name: r.name, grade: r.grade ?? null, year: r.year }));
    await put("siswa:students", p.students, ["id", "class_id", "name", "nisn", "gender", "username", "pin_hash", "active"],
      (r) => ({ id: r.id, class_id: r.class_id ?? null, name: r.name, nisn: r.nisn ?? null, gender: r.gender ?? null, username: r.username, pin_hash: r.pin_hash, active: r.active ?? true }));
    await put("kategori:categories", p.categories, ["id", "name"], (r) => ({ id: r.id, name: r.name }));
    await put("bacaan:passages", p.passages, ["id", "title", "body"], (r) => ({ id: r.id, title: r.title ?? null, body: r.body }));
    await put("soal:questions", p.questions, ["id", "author_id", "category_id", "passage_id", "type", "content", "points"],
      (r) => ({ id: r.id, author_id: s.uid, category_id: r.category_id ?? null, passage_id: r.passage_id ?? null, type: r.type, content: j(r.content), points: r.points }));
    await put("-:question_keys", p.question_keys, ["question_id", "answer_key", "rubric"], (r) => ({ question_id: r.question_id, answer_key: j(r.answer_key), rubric: r.rubric ?? null }));
    await put("ujian:exams", p.exams, ["id", "creator_id", "title", "kind", "duration_minutes", "shuffle_questions", "shuffle_options", "anticheat_level", "lock_after_violations", "starts_at", "ends_at", "status", "questions_per_session"],
      (r) => ({ id: r.id, creator_id: s.uid, title: r.title, kind: r.kind, duration_minutes: r.duration_minutes, shuffle_questions: r.shuffle_questions ?? false, shuffle_options: r.shuffle_options ?? false,
        anticheat_level: r.anticheat_level ?? "warn", lock_after_violations: r.lock_after_violations ?? 3, starts_at: isoTs(r.starts_at), ends_at: isoTs(r.ends_at), status: "draft", questions_per_session: r.questions_per_session ?? 0 }));
    await put("-:exam_classes", p.exam_classes, ["exam_id", "class_id"], (r) => ({ exam_id: r.exam_id, class_id: r.class_id }));
    await put("-:exam_questions", p.exam_questions, ["exam_id", "question_id", "position", "weight"], (r) => ({ exam_id: r.exam_id, question_id: r.question_id, position: r.position, weight: r.weight }));
    await audit(tx, actorFromSession(s), "school.restore", "school", s.sid, tally);
  });
  delete tally["-"];
  return c.json({ ok: true, restored: tally });
});

api.post("/api/reports/restore", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "hanya admin" }, 403);
  const sql = connectDb(c.env);
  // Owner-check: untuk production, hanya system_owners (daftar email) yang boleh restore.
  if (c.env.APP_ENV === "production") {
    const owner = await sql`select 1 from system_owners where email = ${s.email}`;
    if (owner.length === 0) return c.json({ error: "restore hanya untuk owner sistem di production" }, 403);
  }
  const newCode = c.req.query("code")?.trim().toLowerCase();
  if (!newCode || !/^[a-z0-9-]{3,32}$/.test(newCode)) {
    return c.json({ error: "query ?code=<kode-sekolah-baru> wajib (3–32 huruf kecil/digit/strip)" }, 400);
  }
  const payload = await c.req.json().catch(() => null) as null | Record<string, unknown>;
  if (!payload || typeof payload !== "object" || payload.version !== 1 || !payload.school) {
    return c.json({ error: "format backup tidak valid (version 1 + school required)" }, 400);
  }
  type Row = { id: string } & Record<string, unknown>;
  const data = payload as {
    school: Row & { code: string; name: string; level: string; operator_name: string; operator_phone: string;
      npsn: string | null; color: string; plan: string; student_quota: number; concurrent_quota: number };
    users: Row[]; classes: Row[]; students: Row[]; categories: Row[]; passages: Row[];
    questions: Row[]; question_keys: Array<{ question_id: string } & Record<string, unknown>>;
    exams: Row[];
    exam_classes: Array<{ exam_id: string; class_id: string }>;
    exam_questions: Array<{ exam_id: string; question_id: string; position: number; weight: number }>;
  };

  // Jalankan restore sebagai 'owner' lintas-tenant.
  const result = await withTenant(sql, { schoolId: "", role: "owner" }, async (tx) => {
    // Cek kode belum terpakai (owner bisa lihat semua schools lewat RLS).
    const exists = await tx`select 1 from schools where code = ${newCode}`;
    if (exists.length) throw new Error(`kode '${newCode}' sudah dipakai`);

    // Buat sekolah baru.
    const sch = data.school;
    const newSchool = await tx`insert into schools
      (code, name, level, npsn, operator_name, operator_phone, color, plan,
       student_quota, concurrent_quota, privacy_consent_at)
      values (${newCode}, ${sch.name}, ${sch.level}, ${sch.npsn ?? null},
              ${sch.operator_name}, ${sch.operator_phone}, ${sch.color ?? "biru"}, ${sch.plan ?? "trial"},
              ${sch.student_quota ?? 300}, ${sch.concurrent_quota ?? 300}, now())
      returning id`;
    const newSid = (newSchool[0] as { id: string }).id;

    // Map lama → baru untuk setiap entitas.
    const idMap = new Map<string, string>();
    idMap.set(sch.id, newSid);

    async function remapInsert<T extends Row>(rows: T[], build: (r: T, newId: string) => Promise<void>) {
      for (const r of rows) {
        const nid = crypto.randomUUID();
        idMap.set(r.id, nid);
        await build(r, nid);
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const anyVal = (v: unknown): any => v as any;
    await remapInsert(data.users, async (u, nid) => {
      await tx`insert into users (id, school_id, email, name, role, google_sub, active)
               values (${nid}, ${newSid}, ${anyVal(u.email)}, ${anyVal(u.name) ?? null}, ${anyVal(u.role)}, ${anyVal(u.google_sub) ?? null}, ${anyVal(u.active) ?? true})`;
    });
    await remapInsert(data.classes, async (cl, nid) => {
      await tx`insert into classes (id, school_id, name, grade, year)
               values (${nid}, ${newSid}, ${anyVal(cl.name)}, ${anyVal(cl.grade) ?? null}, ${anyVal(cl.year)})`;
    });
    await remapInsert(data.students, async (st, nid) => {
      const classIdNew = st.class_id ? idMap.get(st.class_id as string) ?? null : null;
      await tx`insert into students (id, school_id, class_id, name, nisn, gender, username, pin_hash, active)
               values (${nid}, ${newSid}, ${classIdNew}, ${anyVal(st.name)}, ${anyVal(st.nisn) ?? null},
                       ${anyVal(st.gender) ?? null}, ${anyVal(st.username)}, ${anyVal(st.pin_hash)}, ${anyVal(st.active) ?? true})`;
    });
    await remapInsert(data.categories, async (cat, nid) => {
      const parentNew = cat.parent_id ? idMap.get(cat.parent_id as string) ?? null : null;
      await tx`insert into categories (id, school_id, name, parent_id)
               values (${nid}, ${newSid}, ${anyVal(cat.name)}, ${parentNew})`;
    });
    await remapInsert(data.passages, async (p, nid) => {
      await tx`insert into passages (id, school_id, title, body)
               values (${nid}, ${newSid}, ${anyVal(p.title) ?? null}, ${anyVal(p.body)})`;
    });
    await remapInsert(data.questions, async (q, nid) => {
      const authorIdNew = q.author_id ? idMap.get(q.author_id as string) ?? null : null;
      const catIdNew = q.category_id ? idMap.get(q.category_id as string) ?? null : null;
      const passIdNew = q.passage_id ? idMap.get(q.passage_id as string) ?? null : null;
      await tx`insert into questions (id, school_id, author_id, category_id, passage_id,
                                      type, content, points)
               values (${nid}, ${newSid}, ${authorIdNew}, ${catIdNew}, ${passIdNew},
                       ${anyVal(q.type)}, ${anyVal(q.content)}, ${anyVal(q.points)})`;
    });
    for (const k of data.question_keys) {
      const qidNew = idMap.get(k.question_id);
      if (!qidNew) continue;
      await tx`insert into question_keys (question_id, school_id, answer_key, rubric)
               values (${qidNew}, ${newSid}, ${anyVal(k.answer_key)}, ${anyVal(k.rubric) ?? null})`;
    }
    await remapInsert(data.exams, async (ex, nid) => {
      const creatorNew = ex.creator_id ? idMap.get(ex.creator_id as string) ?? null : null;
      await tx`insert into exams (id, school_id, creator_id, title, kind, duration_minutes,
                                  shuffle_questions, shuffle_options, anticheat_level,
                                  lock_after_violations, token_hash, starts_at, ends_at, status,
                                  questions_per_session)
               values (${nid}, ${newSid}, ${creatorNew}, ${anyVal(ex.title)}, ${anyVal(ex.kind)}, ${anyVal(ex.duration_minutes)},
                       ${anyVal(ex.shuffle_questions) ?? false}, ${anyVal(ex.shuffle_options) ?? false},
                       ${anyVal(ex.anticheat_level) ?? "log"}, ${anyVal(ex.lock_after_violations) ?? null},
                       ${anyVal(ex.token_hash) ?? null}, ${isoTs(ex.starts_at)}, ${isoTs(ex.ends_at)},
                       'draft', ${anyVal(ex.questions_per_session) ?? 0})`;
    });
    for (const ec of data.exam_classes) {
      const ex = idMap.get(ec.exam_id), cl = idMap.get(ec.class_id);
      if (ex && cl) await tx`insert into exam_classes (exam_id, class_id, school_id)
                              values (${ex}, ${cl}, ${newSid})`;
    }
    for (const eq of data.exam_questions) {
      const ex = idMap.get(eq.exam_id), q = idMap.get(eq.question_id);
      if (ex && q) await tx`insert into exam_questions (exam_id, question_id, school_id, position, weight)
                             values (${ex}, ${q}, ${newSid}, ${eq.position}, ${eq.weight})`;
    }

    return {
      ok: true, new_school_id: newSid, new_code: newCode,
      counts: {
        users: data.users.length, classes: data.classes.length, students: data.students.length,
        categories: data.categories.length, passages: data.passages.length,
        questions: data.questions.length, exams: data.exams.length,
      },
    };
  }).catch((e) => ({ error: (e as Error).message }));
  if ("error" in result) return c.json(result, 400);
  return c.json(result);
});

// Backup lengkap konfigurasi sekolah ke JSON (tanpa data operasional:
// sesi, jawaban, pelanggaran, skor — hanya struktur bank soal + kelas +
// siswa untuk pindah lingkungan atau arsip).
api.get("/api/reports/backup.json", async (c) => {
  const s = getSess(c);
  if (s.role !== "admin") return c.json({ error: "hanya admin" }, 403);
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const [school, users, classes, students, categories, passages, questions, keys, exams, examClasses, examQuestions] = await Promise.all([
      tx`select id, code, name, level, npsn, logo_key, color, operator_name, operator_phone,
                plan, student_quota, concurrent_quota, active from schools where id = ${s.sid}`,
      tx`select id, email, name, role, google_sub, active from users`,
      tx`select id, name, grade, year from classes`,
      tx`select id, class_id, name, nisn, gender, username, pin_hash, active from students`,
      tx`select id, name, parent_id from categories`,
      tx`select id, title, body from passages`,
      tx`select id, author_id, category_id, passage_id, type, content, points from questions`,
      tx`select question_id, answer_key, rubric from question_keys`,
      tx`select id, creator_id, title, kind, duration_minutes, shuffle_questions, shuffle_options,
                anticheat_level, lock_after_violations, token_hash, starts_at, ends_at, status,
                questions_per_session from exams`,
      tx`select exam_id, class_id from exam_classes`,
      tx`select exam_id, question_id, position, weight from exam_questions`,
    ]);
    return {
      version: 1, exported_at: new Date().toISOString(),
      school: school[0], users, classes, students, categories, passages, questions,
      question_keys: keys, exams, exam_classes: examClasses, exam_questions: examQuestions,
    };
  });
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="backup-${(data.school as { code: string }).code}-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
});

// Export CSV skor seluruh sekolah (semua ujian × siswa). Berguna untuk
// rekap akhir semester. Query dibungkus withTenant → RLS tetap aktif.
// Rekap nilai sekolah: .xlsx (lembar Detail Nilai + Rekap per Mapel), atau CSV ramah Excel Indonesia (?format=csv).
// ?kelas=<id kelas> membatasi ke satu kelas.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function rekap(c: any, format: "xlsx" | "csv"): Promise<Response> {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const kelas = c.req.query("kelas") || null;
  const sql = connectDb(c.env);
  const [rows, cls] = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) => Promise.all([
    tx`select e.title, e.kind, c.name as class_name, st.name as student_name, st.username,
              es.status, es.violation_count, es.started_at, es.finished_at,
              sc.auto_score, sc.manual_score, sc.final_score,
              exists(select 1 from exam_questions eq join questions q on q.id = eq.question_id
                     where eq.exam_id = e.id and q.type in ('uraian','simulasi')) as has_essay
       from exam_sessions es
       join exams    e  on e.id  = es.exam_id
       join students st on st.id = es.student_id
       left join classes c on c.id = st.class_id
       left join scores  sc on sc.session_id = es.id
       where (${kelas}::uuid is null or st.class_id = ${kelas}::uuid)
       order by e.created_at, c.name, st.name`,
    kelas ? tx`select name from classes where id = ${kelas}::uuid` : Promise.resolve([]),
  ]));
  const raw = (rows as unknown as RawScore[]).map((r) => ({ ...r, kind: kindLabel(r.kind) }));
  const kname = (cls as unknown as Array<{ name: string }>)[0]?.name ?? null;
  if (format === "csv") {
    return new Response(toCsv(detailRows(raw)), { headers: { "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName(kname, new Date(), "csv")}"` } });
  }
  return new Response(toXlsx(rekapSheets(raw)) as unknown as BodyInit, { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": `attachment; filename="${fileName(kname)}"` } });
}
api.get("/api/reports/rekap.xlsx", (c) => rekap(c, "xlsx"));
api.get("/api/reports/scores.csv", (c) => rekap(c, "csv"));

// Distractor analysis: untuk soal pg, berapa % siswa memilih tiap opsi?
// Berguna untuk cari distractor efektif dan opsi yang bikin bingung.
api.get("/api/exams/:id/distractors", async (c) => {
  const s = getSess(c);
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    distractorRows(tx, examId),
  );
  return c.json(rows);
});

// Statistik butir soal: p-value (proporsi benar) + daya pembeda (D).
// D = p(kelompok atas 27%) - p(kelompok bawah 27%).
// Tafsir D: >0.4 sangat baik, 0.3-0.4 baik, 0.2-0.3 cukup, <0.2 jelek.
// Tafsir p-value: 0.3-0.7 ideal (tidak terlalu mudah/sulit).
api.get("/api/exams/:id/items", async (c) => {
  const s = getSess(c);
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    itemRows(tx, examId),
  );
  return c.json(rows);
});

// Ringkasan rata-rata per kelas untuk sebuah ujian.
api.get("/api/exams/:id/summary", async (c) => {
  const s = getSess(c);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select coalesce(c.name, '(tanpa kelas)') as class_name,
              count(*) as peserta,
              count(sc.final_score) as nilai_tersedia,
              round(avg(sc.final_score), 2) as rata_rata,
              min(sc.final_score) as terendah,
              max(sc.final_score) as tertinggi
       from exam_sessions es
       join students st on st.id = es.student_id
       left join classes c on c.id = st.class_id
       left join scores sc on sc.session_id = es.id
       where es.exam_id = ${id}
       group by c.name order by c.name`,
  );
  return c.json(rows);
});

api.post("/api/exams/:id/questions", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | { question_ids: string[] };
  if (!body || !Array.isArray(body.question_ids)) return c.json({ error: "bad body" }, 400);
  const sql = connectDb(c.env);
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    // Hapus lalu isi ulang harus atomik: kalau berhenti di tengah, ujian tak boleh kehilangan semua soalnya.
    const rows = body.question_ids.map((qid, i) => ({ exam_id: id, question_id: qid, school_id: s.sid, position: i + 1 }));
    await atomic(tx, [
      (q) => q`delete from exam_questions where exam_id = ${id}`,
      ...(rows.length ? [(q: typeof tx) => q`insert into exam_questions ${q(rows, "exam_id", "question_id", "school_id", "position")}`] : []),
    ]);
  });
  return c.json({ ok: true, count: body.question_ids.length });
});

api.post("/api/exams/:id/classes", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null) as null | { class_ids: string[] };
  if (!body || !Array.isArray(body.class_ids)) return c.json({ error: "bad body" }, 400);
  const sql = connectDb(c.env);
  await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, async (tx) => {
    const rows = body.class_ids.map((cid) => ({ exam_id: id, class_id: cid, school_id: s.sid }));
    await atomic(tx, [
      (q) => q`delete from exam_classes where exam_id = ${id}`,
      ...(rows.length ? [(q: typeof tx) => q`insert into exam_classes ${q(rows, "exam_id", "class_id", "school_id")}`] : []),
    ]);
  });
  return c.json({ ok: true, count: body.class_ids.length });
});

api.get("/api/exams/:id/scores", async (c) => {
  const s = getSess(c);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`select es.id as session_id, st.name as student_name, st.username,
              es.status, es.violation_count, es.started_at, es.finished_at,
              sc.auto_score, sc.manual_score, sc.final_score
       from exam_sessions es
       join students st on st.id = es.student_id
       left join scores sc on sc.session_id = es.id
       where es.exam_id = ${id}
       order by st.name`,
  );
  return c.json(rows);
});

api.delete("/api/students/:id", async (c) => {
  const s = getSess(c);
  if (s.role === "proctor") return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: s.sid, role: s.role, userId: s.uid }, (tx) =>
    tx`delete from students where id = ${id} returning id`,
  );
  if (r.length === 0) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});
