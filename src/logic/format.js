const locale = (lang) => (lang === 'fa' ? 'fa-IR' : 'en-US');
export const num = (n, lang) => new Intl.NumberFormat(locale(lang)).format(n);
export const percent = (n, lang) => new Intl.NumberFormat(locale(lang), { style: 'percent' }).format(n / 100);
export const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
