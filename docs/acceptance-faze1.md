# Akceptace fáze 1

Kritéria z `zadani/graficke-zadani/ACCEPTANCE.md` projitá 2026-12-21 (Chrome, lokální server). Ověřeno ručně nebo skriptem v prohlížeči, kde není uvedeno jinak.

## Seznam receptů
- [x] Záhlaví, hero, „Recept dne“, hledání, typy a mřížka karet (všech 177 receptů z dat, ne „6“).
- [x] Klik na „Polévka“ → 26 receptů, nadpis „Polévka“, `aria-pressed="true"` (kategorie jsou odvozeny z tagů, ne „Polévky/Hlavní jídla/…“ ze vzoru).
- [x] Hledání (název i suroviny, bez diakritiky) a kombinace s typem/kuchyní = AND (např. Polévka + Indická kuchyně → 2 recepty).
- [x] Skloňování „1 recept“, „2 recepty“, „5 receptů“, „0 receptů“ (test `plural`/`text.test.js`).
- [x] Prázdný stav „Nic jsme nenašli. Zkuste jiné slovo nebo kategorii.“
- [x] Karta i „Recept dne“ jsou odkazy; metadata v kartě se na 390 px nezalomí; 2 sloupce na 390 px, 4 na 1280 px; řady chipů scrollují vodorovně (ověřeno v iframu 390 px).

## Detail receptu
- [x] Detail s názvem, tagy (odkazy na typ), surovinami (odkazy na surovinu/recept), postupem, poznámkami, zdrojem a videem.
- [x] Zaškrtnutí suroviny ji přeškrtne a ztlumí; klik na popisek přepíná checkbox.
- [x] Oblíbené se přepíná a stav přežije reload (`receptar.favorites`).
- [x] Na desktopu suroviny a postup vedle sebe, na mobilu pod sebou (flex-wrap).
- [x] „Začít vařit…“ vede na `#/recept/<id>/vareni` (skryté u receptů bez postupu), Zpět na `#/`.
- Mimo rozsah fáze 1: porce a přepočty, statistiky (čas, obtížnost, kcal) – v datech nejsou.

## Vaření krok za krokem
- [x] Krok i z n (nebo naposledy otevřený krok po reloadu), text kroku, průběh s `role="progressbar"`.
- [x] „Další krok“ posune krok a průběh, „Předchozí“ je na 1. kroku neaktivní, poslední krok „Dobrou chuť!“ vrací na krok 1, × vede na detail.
- Mimo rozsah: štítek časovače a „Budete potřebovat“ (data je nemají).

## Téma a vzhled
- [x] Přepínač tématu na všech obrazovkách, volba přežije reload, bez volby `prefers-color-scheme`.
- [x] Poiret One pro nadpisy, Montserrat pro text, česká diakritika (fonty lokálně).
- [x] Dvojité rámečky a rádius 1rem podle `DESIGN.md` §4.
- [ ] Pixelová shoda se `screenshots/` – vizuálně porovnáno namátkou (seznam, detail, vaření ve tmavém režimu), automatické porovnání neproběhlo.

## Kvalita
- [x] Dotykové cíle ≥ 44 × 44 px na všech obrazovkách (skript; opraveny tagy a odkazy surovin).
- [x] Ikonová tlačítka mají `aria-label`, dekorativní SVG `aria-hidden`, jediný `h1` na stránce, `lang="cs"`, viditelný focus (`:focus-visible`).
- [x] Kontrast textu: fg1/fg2/CTA ≥ 6,5 : 1 v obou tématech (výpočet).
- [ ] Lighthouse Accessibility ≥ 95 – nástroj není v prostředí dostupný, nahrazeno kontrolami výše.
- [x] Žádné chyby v konzoli; deep-link na detail i vaření funguje po reloadu (hash routing), i pod podadresou `/recepty/`.
- [x] `prefers-reduced-motion: reduce` vypíná přechody.
- [x] Offline: po první návštěvě běží aplikace při zastaveném serveru (ověřeno).
