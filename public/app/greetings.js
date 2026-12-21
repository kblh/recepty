// "Bon appétit" in other languages; one is picked per page load for the home hero.
export const GREETINGS = [
  'Dobrou chuť', 'Buon appetito', 'Bon appétit', 'Guten Appetit', 'Buen provecho', 'Bom apetite',
  'Smacznego', 'Enjoy your meal', 'Eet smakelijk', 'Velbekomme', 'Smaklig måltid', 'Jó étvágyat',
  'Dobrú chuť', 'Dobar tek', 'Poftă bună', 'Afiyet olsun',
];
export const pickGreeting = (random = Math.random) => GREETINGS[Math.min(GREETINGS.length - 1, Math.floor(random() * GREETINGS.length))];
