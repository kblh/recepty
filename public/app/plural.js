export function countLabel(n) {
  const word = n === 1 ? 'recept' : n >= 2 && n <= 4 ? 'recepty' : 'receptů';
  return `${n} ${word}`;
}
