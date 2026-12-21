// Kerangka aplikasi Tahap 1: strip "Contoh data", bilah bawah (HP) atau rel samping (layar lebar), tanpa login, tanpa JavaScript.
import { TOKENS_CSS, FONT_STACK } from "../tokens";
import { esc, MARK } from "../util";
import { CONTOH_LABEL, CONTOH_NOTE } from "./data";

export type Tab = "petualangan" | "latihan" | "tryout" | "profil" | "";

export const ICON = {
  peta: "M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 7zM9 4v13M15 7v12.5",
  latihan: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6",
  tryout: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 1.5h6",
  profil: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  cek: "M5 12.5l4.5 4.5L19 7.5",
  main: "M8 5.5v13l11-6.5z",
  kunci: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6zM12 15v2",
  salah: "M6 6l12 12M18 6L6 18",
  info: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  kembali: "M15 5l-7 7 7 7",
  lampu: "M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3zM9.5 20h5",
  lingkar: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
} as const;
export const icon = (k: keyof typeof ICON) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[k]}"/></svg>`;

const NAV: Array<{ tab: Exclude<Tab, "">; href: string; label: string; ic: keyof typeof ICON }> = [
  { tab: "petualangan", href: "/app", label: "Petualangan", ic: "peta" },
  { tab: "latihan", href: "/app/latihan", label: "Latihan", ic: "latihan" },
  { tab: "tryout", href: "/app/tryout", label: "Tryout", ic: "tryout" },
  { tab: "profil", href: "/app/profil", label: "Profil", ic: "profil" },
];

export const APP_CSS = TOKENS_CSS + `
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 ${FONT_STACK};-webkit-font-smoothing:antialiased}
h1,h2,h3{margin:0;letter-spacing:-.015em;text-wrap:balance;line-height:1.2}h1{font-size:clamp(24px,6vw,32px)}h2{font-size:19px}h3{font-size:16.5px}p{margin:0;text-wrap:pretty}a{color:inherit}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:12px;top:-64px;background:var(--surface);padding:10px 14px;border-radius:var(--r1);font-weight:700;z-index:60}.skip:focus{top:8px}
a:focus-visible,summary:focus-visible,button:focus-visible,.opt:has(input:focus-visible){outline:3px solid var(--pri);outline-offset:3px}
.demo{background:var(--acc);color:var(--acc-ink);padding:9px 16px;font-size:13.5px;line-height:1.4;text-align:center}.demo b{font-weight:800}
.ah{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 16px;max-width:760px;margin:0 auto}.ah.wide{max-width:1040px}
.brand{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:18px;text-decoration:none;min-height:44px}.brand b{color:var(--pri)}.mark{width:30px;height:30px}
main{display:block;padding:4px 16px calc(92px + env(safe-area-inset-bottom));max-width:760px;margin:0 auto;outline:none}
main.wide{max-width:1040px}main>*+*{margin-top:16px}
.tabs{position:fixed;left:0;right:0;bottom:0;z-index:30;display:grid;grid-template-columns:repeat(4,1fr);background:var(--surface);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}
.tabs a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:62px;padding:6px 2px;font-size:12.5px;font-weight:700;color:var(--mut);text-decoration:none;transition:background-color .15s}
.tabs a[aria-current=page]{color:var(--pri)}.tabs a[aria-current=page]::before{content:"";position:absolute;top:0;left:24%;right:24%;height:3px;border-radius:0 0 3px 3px;background:var(--pri)}
.tabs a:active{background:var(--pri-soft)}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r2);padding:18px}.card.soft{background:var(--pri-soft);border-color:transparent}
main .card>*+*{margin-top:14px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:var(--r1);font:inherit;font-weight:700;text-decoration:none;border:1.5px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer;transition:transform .12s cubic-bezier(.2,0,0,1)}
.btn:active{transform:scale(.96)}.btn.pri{background:var(--pri);border-color:var(--pri);color:var(--pri-ink)}.btn.block{display:flex;width:100%}
.row{display:flex;flex-wrap:wrap;gap:10px}.row>.btn{flex:1 1 150px}
.chip{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:var(--rp);border:1.5px solid currentColor;font-size:13px;font-weight:700}.chip.mtk{color:var(--mtk)}.chip.bi{color:var(--bi)}
.kode{font-size:13px;color:var(--mut);font-weight:600;letter-spacing:.02em}.muted{color:var(--mut)}.small{font-size:14px}
.status{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:700}.status svg{width:18px;height:18px;flex:0 0 18px}
.status.ok{color:var(--ok)}.status.warn{color:var(--warn)}.status.bad{color:var(--bad)}.status.mut{color:var(--mut)}
.meter{height:10px;border-radius:var(--rp);background:var(--line);overflow:hidden}.meter i{display:block;height:100%;width:var(--v);background:var(--pri);border-radius:var(--rp);animation:grow .7s cubic-bezier(.2,0,0,1) both}
@keyframes grow{from{width:0}}
.mrow{display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:center}.mrow .meter{grid-column:1/-1}.mrow b{font-variant-numeric:tabular-nums}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--line);padding:4px;border-radius:var(--r1)}.seg a{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:8px;font-weight:700;text-decoration:none;color:var(--mut)}.seg a[aria-current=true]{background:var(--surface);color:var(--fg)}
.peta{position:relative;aspect-ratio:2/3;max-width:420px;margin:0 auto;border-radius:var(--r2);overflow:hidden;background:var(--pri-soft);border:1px solid var(--line)}
.peta svg.bg{position:absolute;inset:0;width:100%;height:100%}.peta .hill{fill:var(--pri);fill-opacity:.14}.peta .river{fill:none;stroke:var(--mtk);stroke-opacity:.22;stroke-width:9;stroke-linecap:round}.peta .road{fill:none;stroke:var(--fg);stroke-opacity:.45;stroke-width:1.4;stroke-dasharray:.1 3.2;stroke-linecap:round}
.node{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px;text-decoration:none;color:var(--fg)}
.node .dot{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--surface);border:3px solid var(--pri);color:var(--pri)}.node .dot svg{width:26px;height:26px}
.node.berjalan .dot{background:var(--pri);color:var(--pri-ink)}.node.segera .dot{border-style:dashed;border-color:var(--mut);color:var(--mut)}
.node .nl{font-size:13px;font-weight:700;white-space:nowrap;background:var(--surface);border:1px solid var(--line);border-radius:var(--rp);padding:2px 10px}.node.segera .nl{color:var(--mut)}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;list-style:none;padding:0;margin:0;font-size:13.5px;color:var(--mut)}.legend li{display:flex;align-items:center;gap:6px}.legend svg{width:18px;height:18px}
.lokasi{list-style:none;margin:0;padding:0;display:grid;gap:10px}main .lokasi .card>*+*{margin-top:8px}
.opts{border:0;margin:0;padding:0;display:grid;gap:10px}.opts legend{padding:0;margin-bottom:10px;font-weight:700}
.opt{position:relative;display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 14px;border:1.5px solid var(--line);border-radius:var(--r1);background:var(--surface);cursor:pointer}
.opt input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}.opt .k{display:grid;place-items:center;flex:0 0 32px;height:32px;border-radius:50%;border:2px solid var(--mut);font-weight:800;font-size:14px}
.opt:has(input:checked){border-color:var(--pri);background:var(--pri-soft)}.opt:has(input:checked) .k{background:var(--pri);border-color:var(--pri);color:var(--pri-ink)}
.opt.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 10%,var(--surface))}.opt.ok .k{background:var(--ok);border-color:var(--ok);color:var(--bg)}
.opt.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 8%,var(--surface))}.opt.bad .k{background:var(--bad);border-color:var(--bad);color:var(--bg)}
@supports not selector(:has(*)){.opt input{position:static;opacity:1;inset:auto;width:22px;height:22px;flex:0 0 22px}.opt .k{display:none}}
.opt.static{cursor:default}.opt .tag{margin-left:auto;font-size:13px;font-weight:800;white-space:nowrap}.opt.ok .tag,.opt.bad .tag{color:var(--fg)}
details{border:1px solid var(--line);border-radius:var(--r1);background:var(--surface)}summary{cursor:pointer;list-style:none;min-height:48px;display:flex;align-items:center;padding:0 14px;font-weight:700}summary::-webkit-details-marker{display:none}details p{padding:0 14px 14px;color:var(--mut)}
figure{margin:0}figure.pitaset{display:grid;gap:10px}figure.pitaset figcaption{font-size:14px;color:var(--mut)}
.pbaris{display:grid;grid-template-columns:44px 1fr;align-items:center;gap:10px}.plab{font-weight:800;font-variant-numeric:tabular-nums}
svg.pita{display:block;width:100%;max-width:360px;height:auto}svg.pita .f{fill:var(--pri);stroke:var(--fg);stroke-width:1.5}svg.pita .e{fill:var(--surface);stroke:var(--fg);stroke-width:1.5}
.steps{margin:0;padding-left:22px;display:grid;gap:8px}.steps li::marker{font-weight:800;color:var(--pri)}
.callout{border-left:4px solid var(--acc);background:var(--surface);border-radius:0 var(--r1) var(--r1) 0;padding:12px 14px;border:1px solid var(--line);border-left-width:4px}
.skor{display:flex;align-items:baseline;gap:8px}.skor b{font-size:56px;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.skor span{color:var(--mut);font-weight:600}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.trio>div{border:1px solid var(--line);border-radius:var(--r1);padding:12px;background:var(--surface)}.trio b{display:block;font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums}.trio span{font-size:13.5px;color:var(--mut)}
.tbl{width:100%;border-collapse:collapse;font-size:15px}.tbl th,.tbl td{padding:12px 10px;text-align:left;border-bottom:1px solid var(--line)}.tbl th{font-size:13.5px;color:var(--mut);font-weight:700}.tbl td.n,.tbl th.n{text-align:right;font-variant-numeric:tabular-nums}
.only-desk{display:none}.sw{display:grid;gap:10px;list-style:none;margin:0;padding:0}.sw li{display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:var(--r1);background:var(--surface)}.sw li b.n{font-size:22px;font-variant-numeric:tabular-nums}
.kpi{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.kpi>div{border:1px solid var(--line);border-radius:var(--r1);padding:14px;background:var(--surface)}.kpi b{display:block;font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}.kpi span{font-size:13.5px;color:var(--mut)}
.idx{list-style:none;margin:0;padding:0;display:grid;gap:10px}.idx a{display:block;text-decoration:none;min-height:48px}.idx .card{display:block}.idx b{display:block}
@media(min-width:900px){
 .ah{padding:16px 32px}main{padding:8px 32px 48px}body:not(.nonav){padding-left:224px}
 body:not(.nonav) .ah .brand{position:fixed;left:20px;top:44px;z-index:31}
 .tabs{top:0;right:auto;bottom:0;width:224px;grid-template-columns:1fr;align-content:start;gap:4px;padding:112px 12px 12px;border-top:0;border-right:1px solid var(--line)}
 .tabs a{flex-direction:row;justify-content:flex-start;gap:12px;min-height:48px;padding:0 14px;border-radius:var(--r1);font-size:15px}.tabs a[aria-current=page]{background:var(--pri-soft)}.tabs a[aria-current=page]::before{display:none}
 .only-desk{display:block}.tbl.only-desk{display:table}.only-mob{display:none}.kpi{grid-template-columns:repeat(4,1fr)}
 .twocol{display:grid;grid-template-columns:1.1fr .9fr;gap:16px;align-items:start}.twocol>*+*{margin-top:0}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media print{.tabs,.skip,.ah .btn{display:none}body:not(.nonav){padding-left:0}body:not(.nonav) .ah .brand{position:static}}
`;

export type PageOpts = { title: string; active: Tab; body: string; wide?: boolean; nav?: boolean };

export function appPage(o: PageOpts): string {
  const nav = o.nav !== false;
  const tabs = NAV.map((n) => `<a href="${n.href}"${n.tab === o.active ? ' aria-current="page"' : ""}>${icon(n.ic)}<span>${n.label}</span></a>`).join("");
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)} · ${CONTOH_LABEL} · TKA Yuk</title><meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#FAF8F4" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0B1220" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><style>${APP_CSS}</style></head><body${nav ? "" : ' class="nonav"'}>
<a class="skip" href="#isi">Lewati ke isi</a>
<header><div class="demo" role="note"><b>${CONTOH_LABEL}.</b> ${CONTOH_NOTE}</div>
<div class="ah${o.wide ? " wide" : ""}"><a class="brand" href="/app" aria-label="TKA Yuk, beranda aplikasi">${MARK}<span>TKA <b>Yuk</b></span></a><a class="btn" href="/app/indeks">Semua layar</a></div></header>
<main id="isi" tabindex="-1"${o.wide ? ' class="wide"' : ""}>${o.body}</main>
${nav ? `<nav class="tabs" aria-label="Menu utama">${tabs}</nav>` : ""}
</body></html>`;
}
