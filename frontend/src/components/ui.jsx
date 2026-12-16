const btnBase =
  'px-3.5 py-2 rounded border cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';
const variants = {
  default: `${btnBase} border-[#c9bda9] bg-white text-ink hover:bg-[#f1eadc]`,
  primary: `${btnBase} border-accent bg-accent text-white hover:bg-accent-dark`,
  danger: `${btnBase} border-bad bg-white text-bad hover:bg-[#f8e4e1]`,
  ghost: `${btnBase} w-full border-[#5a5042] bg-transparent text-[#efe7d8] hover:bg-[#2f2820]`,
  link: 'px-1.5 py-0.5 text-sm text-accent underline underline-offset-2 hover:text-accent-dark cursor-pointer',
  linkDanger: 'px-1.5 py-0.5 text-sm text-bad underline underline-offset-2 hover:opacity-80 cursor-pointer',
};

export function Button({ variant = 'default', className = '', ...props }) {
  return <button className={`${variants[variant]} ${className}`} {...props} />;
}

const control =
  'min-h-9 px-2.5 py-2 border border-[#c9bda9] rounded bg-white text-ink focus:outline-2 focus:outline-offset-1 focus:outline-accent';
export function Input({ className = '', ...props }) {
  return <input className={`${control} ${className}`} {...props} />;
}
export function Select({ className = '', ...props }) {
  return <select className={`${control} ${className}`} {...props} />;
}

export const ui = {
  link: variants.link,
  card: 'bg-card border border-line rounded-md p-4 mb-4',
  cardFlush: 'bg-card border border-line rounded-md mb-4 overflow-x-auto',
  th: 'px-3 py-2.5 text-left align-top font-semibold text-muted text-sm bg-[#f4eee2] border-b border-line',
  td: 'px-3 py-2.5 align-top',
  noticeBase: 'flex items-center gap-3 px-3.5 py-2.5 rounded-md mb-4 border',
  notice: {
    ok: 'bg-[#e8f2ea] border-[#b7d3bf] text-ok',
    warn: 'bg-[#fbf1d8] border-[#e6cf97] text-warn',
    bad: 'bg-[#f8e4e1] border-[#e3b5af] text-bad',
  },
  badge: {
    PROPOSED: 'bg-[#e6eef9] border-[#b4c8e6] text-[#284d86]',
    ACCEPTED: 'bg-[#def2ef] border-[#a6d4cd] text-[#1c6a60]',
    EXHIBITED: 'bg-[#e3f1e5] border-[#a9d1b0] text-ok',
    DECLINED: 'bg-[#ebe7e0] border-[#cfc7ba] text-[#6b6354]',
  },
  fill: { PROPOSED: 'bg-[#4a72b3]', ACCEPTED: 'bg-[#2f8f82]', EXHIBITED: 'bg-ok', DECLINED: 'bg-[#8a8173]' },
};
