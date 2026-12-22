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
h1,h2,h3{margin:0;letter-spacing:-.03em;text-wrap:balance;line-height:1.1;font-weight:900}h1{font-size:clamp(28px,7.4vw,40px)}h2{font-size:20px}h3{font-size:17px}p{margin:0;text-wrap:pretty}a{color:inherit}
mark{background:var(--acc);color:var(--on-fill);padding:0 .18em;border-radius:6px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:12px;top:-70px;background:var(--acc);color:var(--on-fill);border:var(--bw) solid var(--ink);padding:10px 14px;border-radius:var(--r1);font-weight:800;z-index:60}.skip:focus{top:8px}
a:focus-visible,summary:focus-visible,button:focus-visible,.opt:has(input:focus-visible){outline:4px solid var(--pri);outline-offset:3px}
.demo{background:var(--on-fill);color:var(--acc);padding:8px 16px;font-size:13.5px;line-height:1.4;text-align:center;border-bottom:var(--bw) solid var(--ink)}.demo b{background:var(--acc);color:var(--on-fill);padding:1px 8px;border-radius:4px;font-weight:900;margin-right:4px}
.ah{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;max-width:760px;margin:0 auto}.ah.wide{max-width:1040px}
.brand{display:inline-flex;align-items:center;gap:8px;font-weight:900;font-size:19px;text-decoration:none;min-height:44px;letter-spacing:-.03em}.brand b{background:var(--acc);color:var(--on-fill);padding:0 6px;border-radius:6px;border:2px solid var(--ink)}.mark{width:32px;height:32px}
main{display:block;padding:6px 16px calc(100px + env(safe-area-inset-bottom));max-width:760px;margin:0 auto;outline:none}
main.wide{max-width:1040px}main>*+*{margin-top:18px}
.tabs{position:fixed;left:0;right:0;bottom:0;z-index:30;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;background:var(--surface);border-top:var(--bw) solid var(--ink);padding:8px 8px calc(8px + env(safe-area-inset-bottom))}
.tabs a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;padding:4px 2px;font-size:12.5px;font-weight:800;color:var(--fg);text-decoration:none;border:var(--bw) solid transparent;border-radius:var(--r1);transition:transform .08s,box-shadow .08s}
.tabs a[aria-current=page]{background:var(--acc);color:var(--on-fill);border-color:var(--ink);box-shadow:3px 3px 0 var(--ink)}
.tabs a:active{transform:translate(2px,2px)}
.card{background:var(--surface);border:var(--bw) solid var(--ink);border-radius:var(--r2);padding:18px;box-shadow:var(--sh)}.card.soft{background:var(--mint);color:var(--on-fill)}.card.soft .muted,.card.soft .kode{color:#2B3140}
main .card>*+*{margin-top:14px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 20px;border-radius:var(--r1);font:inherit;font-weight:800;text-decoration:none;border:var(--bw) solid var(--ink);background:var(--surface);color:var(--fg);cursor:pointer;box-shadow:var(--sh);transition:transform .08s,box-shadow .08s}
.btn:active{transform:translate(var(--off),var(--off));box-shadow:0 0 0 var(--ink)}.btn.pri{background:var(--pri);color:var(--pri-ink)}.btn.block{display:flex;width:100%}
.card.soft .btn{color:var(--fg)}.card.soft .btn.pri{color:var(--pri-ink)}
.row{display:flex;flex-wrap:wrap;gap:14px}.row>.btn{flex:1 1 150px}
.chip{display:inline-flex;align-items:center;min-height:28px;padding:0 10px;border-radius:var(--rp);border:2px solid var(--ink);font-size:13px;font-weight:800;color:var(--on-fill)}.chip.mtk{background:var(--sky)}.chip.bi{background:var(--pink)}
.kode{font-size:12.5px;color:var(--mut);font-weight:800;letter-spacing:.06em;text-transform:uppercase}.muted{color:var(--mut)}.small{font-size:14px}
.status{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:800;padding:3px 10px 3px 8px;border:2px solid var(--ink);border-radius:var(--rp);background:var(--surface);color:var(--fg)}.status svg{width:18px;height:18px;flex:0 0 18px}
.status.ok{background:var(--mint);color:var(--on-fill)}.status.warn{background:var(--acc);color:var(--on-fill)}.status.bad{background:var(--pink);color:var(--on-fill)}.status.mut{background:var(--surface)}
.meter{height:18px;border:var(--bw) solid var(--ink);border-radius:var(--rp);background:var(--surface);overflow:hidden}.meter i{display:block;height:100%;width:var(--v);background:var(--pri);border-right:var(--bw) solid var(--ink);animation:grow .7s cubic-bezier(.2,0,0,1) both}.meter i[style*="--v:0%"]{border-right:0}
@keyframes grow{from{width:0}}
.mrow{display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:center;font-weight:700}.mrow .meter{grid-column:1/-1}.mrow b{font-variant-numeric:tabular-nums;font-weight:900}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--surface);padding:6px;border:var(--bw) solid var(--ink);border-radius:var(--r1)}.seg a{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:6px;font-weight:800;text-decoration:none;color:var(--fg)}.seg a[aria-current=true]{background:var(--acc);color:var(--on-fill);border:2px solid var(--ink)}
.peta{position:relative;aspect-ratio:5/8;max-width:420px;margin:0 auto;border-radius:var(--r2);overflow:hidden;background:var(--mint);border:var(--bw) solid var(--ink);box-shadow:var(--sh)}
.peta svg.bg{position:absolute;inset:0;width:100%;height:100%}.peta .hill{fill:var(--acc);stroke:#111318;stroke-width:.9}.peta .river{fill:none;stroke:#111318;stroke-width:12.6;stroke-linecap:round}.peta .river2{fill:none;stroke:var(--sky);stroke-width:9;stroke-linecap:round}.peta .road{fill:none;stroke:#111318;stroke-width:1.6;stroke-dasharray:3.4 3.4;stroke-linecap:round}
.node{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;text-decoration:none;color:var(--fg)}
.node .dot{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#fff;color:#111318;border:var(--bw) solid #111318;box-shadow:3px 3px 0 #111318;font-weight:900;font-size:19px}.node .dot svg{width:26px;height:26px}
.node.berjalan .dot{background:var(--acc)}.node.belum .dot{background:var(--sky)}.node.segera .dot{border-style:dashed;background:#fff;box-shadow:none;color:#4A4F5C}
.node .nl{font-size:13px;font-weight:800;white-space:nowrap;background:var(--surface);color:var(--fg);border:2px solid var(--ink);border-radius:var(--rp);padding:2px 10px}.node.segera .nl{color:var(--mut)}
a.node:active .dot{transform:translate(3px,3px);box-shadow:0 0 0 #111318}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;list-style:none;padding:0;margin:0;font-size:13.5px;font-weight:700}.legend li{display:flex;align-items:center;gap:6px}.legend svg{width:18px;height:18px}
.lokasi{list-style:none;margin:0;padding:0;display:grid;gap:16px}main .lokasi .card>*+*{margin-top:10px}
.opts{border:0;margin:0;padding:0;display:grid;gap:12px}.opts legend{padding:0;margin-bottom:12px;font-weight:900;font-size:17px}
.opt{position:relative;display:flex;align-items:center;gap:12px;min-height:58px;padding:10px 14px;border:var(--bw) solid var(--ink);border-radius:var(--r1);background:var(--surface);cursor:pointer;box-shadow:3px 3px 0 var(--ink);transition:transform .08s,box-shadow .08s;font-weight:700}
.opt input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}.opt .k{display:grid;place-items:center;flex:0 0 34px;height:34px;border-radius:50%;border:var(--bw) solid var(--ink);font-weight:900;font-size:14px;background:var(--surface)}
.opt:has(input:checked){background:var(--acc);color:var(--on-fill);transform:translate(3px,3px);box-shadow:0 0 0 var(--ink)}.opt:has(input:checked) .k{background:var(--on-fill);color:var(--acc);border-color:var(--on-fill)}
.opt.ok{background:var(--mint);color:var(--on-fill)}.opt.ok .k{background:var(--on-fill);color:var(--mint);border-color:var(--on-fill)}
.opt.bad{background:var(--pink);color:var(--on-fill)}.opt.bad .k{background:var(--on-fill);color:var(--pink);border-color:var(--on-fill)}
@supports not selector(:has(*)){.opt input{position:static;opacity:1;inset:auto;width:22px;height:22px;flex:0 0 22px}.opt .k{display:none}}
.opt.static{cursor:default}.opt .tag{margin-left:auto;font-size:13px;font-weight:900;white-space:nowrap;background:var(--on-fill);color:#fff;padding:2px 8px;border-radius:4px}
details{border:var(--bw) solid var(--ink);border-radius:var(--r1);background:var(--surface);box-shadow:3px 3px 0 var(--ink)}summary{cursor:pointer;list-style:none;min-height:50px;display:flex;align-items:center;padding:0 14px;font-weight:800}summary::-webkit-details-marker{display:none}summary::after{content:"+";margin-left:auto;font-size:24px;font-weight:900}details[open] summary::after{content:"–"}details p{padding:0 14px 14px;color:var(--mut)}
figure{margin:0}figure.pitaset{display:grid;gap:12px}figure.pitaset figcaption{font-size:14px;color:var(--mut);font-weight:600}
.pbaris{display:grid;grid-template-columns:48px 1fr;align-items:center;gap:10px}.plab{font-weight:900;font-size:18px;font-variant-numeric:tabular-nums}
svg.pita{display:block;width:100%;max-width:360px;height:auto}svg.pita .f{fill:var(--pri);stroke:var(--ink);stroke-width:2.2}svg.pita .e{fill:var(--surface);stroke:var(--ink);stroke-width:2.2}
.steps{margin:0;padding-left:24px;display:grid;gap:10px;font-weight:600}.steps li::marker{font-weight:900;color:var(--pri)}
.callout{border:var(--bw) solid var(--ink);border-radius:var(--r1);background:var(--acc);color:var(--on-fill);padding:12px 14px;box-shadow:3px 3px 0 var(--ink);font-weight:600}.callout a{font-weight:800}
.skor{display:flex;align-items:center;gap:14px}.skor b{display:inline-block;font-size:60px;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums;font-weight:900;background:var(--acc);color:var(--on-fill);border:var(--bw) solid var(--ink);border-radius:var(--r2);padding:8px 16px;box-shadow:var(--sh);transform:rotate(-2deg)}.skor span{color:var(--mut);font-weight:800}
.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.trio>div{border:var(--bw) solid var(--ink);border-radius:var(--r1);padding:10px 12px;color:var(--on-fill)}.trio>div:nth-child(1){background:var(--mint)}.trio>div:nth-child(2){background:var(--pink)}.trio>div:nth-child(3){background:var(--surface);color:var(--fg)}.trio b{display:block;font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums;font-weight:900}.trio span{font-size:13.5px;font-weight:700}
.tbl{width:100%;border-collapse:collapse;font-size:15px}.tbl th,.tbl td{padding:12px 10px;text-align:left;border-bottom:2px solid var(--ink)}.tbl th{font-size:13.5px;font-weight:900;text-transform:uppercase;letter-spacing:.04em}.tbl td.n,.tbl th.n{text-align:right;font-variant-numeric:tabular-nums;font-weight:800}
.only-desk{display:none}.sw{display:grid;gap:12px;list-style:none;margin:0;padding:0}.sw li{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:12px 14px;border:var(--bw) solid var(--ink);border-radius:var(--r1);background:var(--surface);box-shadow:3px 3px 0 var(--ink)}.sw li b.n{font-size:26px;font-variant-numeric:tabular-nums;font-weight:900}
.kpi{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}.kpi>div{border:var(--bw) solid var(--ink);border-radius:var(--r2);padding:14px;background:var(--surface);box-shadow:var(--sh)}.kpi>div:first-child{background:var(--acc);color:var(--on-fill)}.kpi>div:first-child span{color:#2B3140}.kpi b{display:block;font-size:34px;line-height:1.1;font-variant-numeric:tabular-nums;font-weight:900}.kpi span{font-size:13.5px;color:var(--mut);font-weight:700}
.idx{list-style:none;margin:0;padding:0;display:grid;gap:14px}.idx a{display:block;text-decoration:none}.idx .card{display:block;transition:transform .08s,box-shadow .08s;padding:14px 16px}.idx a:active .card{transform:translate(var(--off),var(--off));box-shadow:0 0 0 var(--ink)}.idx b{display:block;font-size:17px}
@media(min-width:900px){
 .ah{padding:16px 32px}main{padding:10px 32px 48px}body:not(.nonav){padding-left:232px}
 body:not(.nonav) .ah .brand{position:fixed;left:20px;top:48px;z-index:31}
 .tabs{top:0;right:auto;bottom:0;width:232px;grid-template-columns:1fr;align-content:start;gap:10px;padding:116px 14px 14px;border-top:0;border-right:var(--bw) solid var(--ink)}
 .tabs a{flex-direction:row;justify-content:flex-start;gap:12px;min-height:52px;padding:0 14px;font-size:15.5px}
 .only-desk{display:block}.tbl.only-desk{display:table}.only-mob{display:none}.kpi{grid-template-columns:repeat(4,1fr)}
 .twocol{display:grid;grid-template-columns:1.1fr .9fr;gap:20px;align-items:start}.twocol>*+*{margin-top:0}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media print{.tabs,.skip,.ah .btn{display:none}body:not(.nonav){padding-left:0}body:not(.nonav) .ah .brand{position:static}.card,.btn{box-shadow:none}}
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
