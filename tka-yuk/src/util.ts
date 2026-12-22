export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// Teks soal memakai **tebal** dan \n; diubah menjadi HTML aman.
export const fmt = (s: string) => esc(s).replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
export const SITE = "https://tka-yuk.web.id";
export const CBT = "https://cbt-yuk.web.id";
export const GROUP = "https://chat.whatsapp.com/IncXzLhpxfa5gjB3JOVORF";
export const CHANNEL = "https://whatsapp.com/channel/0029VbEGfOh1XquXeYnHCw2V";
export const TIKTOK = "https://www.tiktok.com/@pak.choyy";
export const MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--pri)"/><path d="M9 17l5 5 9-11" fill="none" stroke="var(--pri-ink)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
