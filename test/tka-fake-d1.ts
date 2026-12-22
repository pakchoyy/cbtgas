// D1 palsu untuk tes TKA Yuk: node:sqlite di memori, migrasi dimuat dari tka-yuk/db/migrations. prepare().bind().all() dan batch() transaksional.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";

export function fakeTkaDb() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys=ON");
  const dir = new URL("../tka-yuk/db/migrations/", import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql") && !x.endsWith(".down.sql")).sort()) db.exec(readFileSync(new URL(f, dir), "utf8"));
  const exec = (sql: string, p: unknown[]) => {
    const st = db.prepare(sql);
    if (st.columns().length) return { results: st.all(...(p as never[])), meta: { changes: 0 } };
    return { results: [], meta: { changes: Number(st.run(...(p as never[])).changes) } };
  };
  const stats = { queries: 0, writes: 0 };
  const mk = (sql: string) => ({ sql, params: [] as unknown[], bind(...p: unknown[]) { this.params = p; return this; }, async all() { stats.queries++; const r = exec(sql, this.params); stats.writes += r.meta.changes; return r; } });
  const d1 = {
    prepare: (sql: string) => mk(sql),
    async batch(stmts: Array<{ sql: string; params: unknown[] }>) {
      db.exec("BEGIN");
      try { const r = stmts.map((s) => { stats.queries++; const x = exec(s.sql, s.params); stats.writes += x.meta.changes; return x; }); db.exec("COMMIT"); return r; }
      catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  } as unknown as D1Database;
  return { d1, raw: db, stats };
}
