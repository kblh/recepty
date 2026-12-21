export const isLast = (i, total) => i >= total - 1;
export const nextStep = (i, total) => (isLast(i, total) ? 0 : i + 1);
export const prevStep = (i) => Math.max(0, i - 1);
export const clampStep = (n, total) => (Number.isInteger(n) ? Math.min(Math.max(n, 0), Math.max(total - 1, 0)) : 0);
