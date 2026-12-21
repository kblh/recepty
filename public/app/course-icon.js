// Druhy jídla, pro které máme ikonu, od nejkonkrétnějšího po nejobecnější.
// Recept má často víc tagů (např. hlavní-jídlo + těstoviny); vyhrává ten konkrétnější.
export const COURSE_ICON_KEYS = [
  'těstoviny', 'rizoto', 'polévka', 'salát', 'pečivo', 'dezert', 'cukroví', 'zavařenina',
  'nápoj', 'omáčka', 'pomazánka', 'snack', 'předkrm', 'příloha', 'hlavní-jídlo',
];

// courseIconKey(tags) -> klíč ikony, nebo null (pak se použije slunce).
export function courseIconKey(tags) {
  const have = new Set((tags || []).map((t) => String(t).toLowerCase()));
  return COURSE_ICON_KEYS.find((k) => have.has(k)) ?? null;
}
