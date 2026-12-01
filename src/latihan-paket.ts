// Daftar paket Latihan TKA SD (3 paket per mapel, masing-masing 30 soal / 75 menit seperti TKA).
import type { Paket } from "./latihan-core";
import { P as mtk1 } from "./latihan/mtk1";
import { P as mtk2 } from "./latihan/mtk2";
import { P as mtk3 } from "./latihan/mtk3";
import { P as bi1 } from "./latihan/bi1";
import { P as bi2 } from "./latihan/bi2";
import { P as bi3 } from "./latihan/bi3";

export const MAPEL: Array<{ key: string; name: string; sub: string; color: string; icon: string; pakets: Paket[] }> = [
  { key: "matematika", name: "Matematika", sub: "Bilangan · Geometri & Pengukuran · Data", color: "#2563EB", icon: "➗", pakets: [mtk1, mtk2, mtk3] },
  { key: "bahasa-indonesia", name: "Bahasa Indonesia", sub: "Teks sastra & informasi: tekstual, inferensial, evaluasi", color: "#DB2777", icon: "📖", pakets: [bi1, bi2, bi3] },
];
export const PAKET: Paket[] = MAPEL.flatMap((m) => m.pakets);
export const paketById = (id: string) => PAKET.find((p) => p.id === id) ?? MAPEL.find((m) => m.key === id)?.pakets[0];
