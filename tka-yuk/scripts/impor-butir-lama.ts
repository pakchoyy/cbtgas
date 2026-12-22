// Mengubah 180 butir latihan lama (enam paket CBT Yuk) menjadi seed item_versions berstatus DRAFT (belum terbit).
// Jalankan dari akar repo:
//   node --experimental-strip-types --no-warnings --import ./test/register.mjs tka-yuk/scripts/impor-butir-lama.ts
// Keluaran: tka-yuk/seed/butir-lama.json. Tidak menulis ke database; Tahap 3 yang memuatnya ke D1.
import { writeFileSync } from "node:fs";
import { PAKET, MAPEL } from "../src/latihan-paket.ts";

export function bangunSeed() {
  const mapelDari = (id: string) => MAPEL.find((m) => m.pakets.some((p) => p.id === id))!.name;
  return PAKET.flatMap((p) =>
    p.qs.map((q, i) => {
      const [elemen, lvl] = q.tag.split("·").map((x) => x.trim());
      return {
        id: `${p.id}-${String(i + 1).padStart(2, "0")}`,
        mapel: mapelDari(p.id), paket: p.id, nomor: i + 1,
        tipe: q.t === "pg" ? "PG" : q.t === "mcma" ? "PGK_MCMA" : "PGK_KATEGORI",
        elemen, level: Number((lvl ?? "").replace(/\D/g, "")) || null,
        stimulus: q.stim ? p.stims[q.stim] ?? null : null,
        pertanyaan: q.q,
        pilihan: q.t === "kat" ? q.stmts : q.opts,
        label: q.t === "kat" ? q.labels : null,
        kunci: q.ans,
        pembahasan: q.why,
        gambar: q.fig ?? null,
        status: "DRAFT",
        telaah: null,
        sumber: "Latihan CBT Yuk, dibuat sendiri; bukan soal TKA resmi",
      };
    }),
  );
}
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("impor-butir-lama.ts")) {
  const seed = bangunSeed();
  writeFileSync(new URL("../seed/butir-lama.json", import.meta.url), JSON.stringify({ versi: 1, dibuat: "2026-12-22", butir: seed }, null, 1) + "\n");
  console.log(`${seed.length} butir ditulis ke tka-yuk/seed/butir-lama.json`);
}
