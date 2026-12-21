# Recepty – návrh (fáze 1: čtení)

## Záměr a proč

Osobní sbírka receptů (~176 receptů, ~361 poznámek o surovinách) jako statický, offline-first web. Zdrojem pravdy zůstává Obsidian vault `recepty-data/` – recepty se dál editují v Obsidianu. Aplikace je **jen pro čtení**; cílem fáze 1 je pohodlně recepty procházet, hledat a číst (i u plotny, bez sítě) a **zachovat prolinkování recept ↔ surovina ↔ typ receptu**, které v Obsidianu existuje.

Vstupy: `zadani/app-zadani.md` (stack, offline), `zadani/graficke-zadani/` (vzhled art deco, obrazovky), vzor `../labe5` (build, service worker, struktura repa).

## Cíle

- Seznam, hledání, filtrování, detail receptu, režim vaření krok za krokem.
- Navigace odkazy mezi recepty, surovinami a typy/kuchyněmi.
- Po první návštěvě běží celá aplikace i všechna data bez sítě (cachuje se vše najednou).
- Vzhled věrný grafickému zadání, světlý i tmavý režim.
- Přidání/úprava receptu v Obsidianu = commit + build, žádná další úprava kódu.

## Ne-cíle (fáze 1)

- Porce a přepočty, nákupní seznam, časovače, strukturované množství, čas/obtížnost/kcal (UI je nezobrazuje, protože data nemá).
- Jakýkoli zápis z UI, účty, backend, fotky, vícejazyčnost.
- Skill `/rec-add` (samostatný navazující kus; bude psát soubory ve stejném formátu, který je v datech teď).
- Úprava nebo migrace existujících dat.

## Anti-cíle

- Přepis dat do jiného formátu, který by znepříjemnil editaci v Obsidianu.
- Jakákoli runtime/dev závislost v aplikaci, framework, bundler, knihovna.

## Omezení

- **Čisté SPA: vanilla JS (ESM) / HTML / CSS. Žádné knihovny.** Build skript v Node bez npm závislostí (vlastní malý parser frontmatteru).
- Stack zadání `graficke-zadani/SPEC.md` (React/TS/Vite, `recipes.json`) **neplatí**; z grafického zadání se přebírá vzhled (prototypy, tokeny, SVG, fonty) a chování obrazovek. Při rozporu platí `app-zadani.md`.
- UI česky, vykání s malým „v“.
- Písma (Montserrat, Poiret One) lokálně z `prototypes/assets/fonts/`, aby fungovala offline.

## Přístupy (zvažované)

- **A. Obsidian zůstává zdrojem, build jen čte (zvoleno).** Soubory beze změny; build vyrobí `data.json`, wikilinky → odkazy, tagy → typy/kuchyně, množství jako volný text.
- B. Jednorázová migrace do strukturovaných dat: umožní přepočty, ale vyžaduje přepsat ~176 receptů a zhorší editaci v Obsidianu; pro čtení zbytečné.
- C. Jako A + volitelný frontmatter (`cas`, `porce`…): otevřená cesta, ne nutná. Do A se dá přidat později bez přepisování (build parser pole ignoruje/odpouští).

Zvoleno A, protože zachová stávající workflow a pro čtení stačí.

## Návrh

### Data (vstup)

`recepty-data/*.md` (recept) a `recepty-data/~ suroviny/*.md` (surovina). Skutečný formát receptu:

```
---
category:            (téměř vždy prázdná; 1× "polévka")
tags: [česká-kuchyně, hlavní-jídlo]
video:
url:
---
# Název
## Ingredience   (řádky "- [[surovina]] — množství/poznámka", občas řádek bez [[ ]])
## Postup         (odstavce)
## Poznámky
```

Poznámka suroviny: volný text, může obsahovat `[[odkazy]]` na jiné poznámky/recepty. Složka `.claude` a ostatní netextové/netradiční soubory se ignorují.

### Build (`scripts/build.js`, Node, bez závislostí)

Vyrobí `public/data.json`, `public/precache.json`, `public/sw.js` (vzor labe5; generované soubory jsou v `.gitignore`, `npm run build` je poslední krok před nasazením, `npm run check` ověří aktuálnost). Plus `serve` (lokální server) a `test` (`node --test`).

Model v `data.json`:
- **recept**: `id` (slug z názvu souboru), `name`, `tags[]`, `video`, `url`, `ingredients[{ref|null, text}]` (`ref` = slug suroviny, `text` = zbytek řádku za „—“ nebo celý řádek bez odkazu), `steps[]` (odstavce Postupu), `notes` (Markdown-lite text), a zpětně spočtené odkazy.
- **surovina**: `id`, `name`, `note`, `recipes[]` (zpětné odkazy; surovina existuje i když má jen odkaz z receptu a nemá poznámku, i když nemá žádný recept).
- **typ**: odvozeno z tagů; tag → název (pomlčky → mezery, první písmeno velké). `category: polévka` se při buildu sloučí s tagem `polévka`.
- Wikilink v textu (`[[x]]`, `[[x|alias]]`) se převede na odkaz na recept, nebo surovinu (podle toho, co existuje; recept má přednost, jinak surovina, jinak prostý text). Build hlásí varování pro nerozlišené odkazy, nepadá.

### Aplikace (`public/`, hash-routing)

Routy (hash, funguje na statickém hostingu i offline, deep-linky po reloadu): `#/` seznam, `#/recept/<id>`, `#/recept/<id>/vareni`, `#/surovina/<id>`, `#/typ/<tag>`.

- **Seznam** (dle `prototypes/index.html`): záhlaví, hero, „Recept dne“ (deterministicky podle data, místo `featured`), hledání, řada typů, mřížka karet, prázdný stav, patička. Hledání: podřetězec bez ohledu na velikost písmen a diakritiku v názvu **a surovinách** (rozšíření oproti zadání). Řada typů: hlavní skupiny typů (jídlo/chod: hlavní jídlo, polévka, předkrm, příloha, dezert, pečivo, pomazánka…) s „Vše“; kuchyně (česká, italská…) jako druhá řada filtru. Kombinace filtrů = AND. Karta: název, štítky typů (místo „čas · obtížnost“, které chybí), odkaz na detail.
- **Detail** (dle `detail.html`, bez statistik a stepperu porcí): hero s názvem a tagy (každý tag odkazuje na `#/typ/…`), seznam surovin (suroviny s `ref` jsou odkazy na stránku suroviny, bez množství jen název; zaškrtávání zachováno), postup jako číslované kroky, poznámky, odkazy „Zdroj“ (`url`) a „Video“ (`video`) pokud jsou, CTA „Začít vařit krok za krokem“. Wikilinky v textu jsou odkazy.
- **Surovina**: název, poznámka (s odkazy), seznam receptů, které surovinu používají (karty).
- **Typ**: seznam receptů daného tagu.
- **Vaření** (dle `cooking.html`): kroky = odstavce Postupu; průběh, předchozí/další, „Dobrou chuť!“; bez časovače a bez „Budete potřebovat“ (nebo odvozeně ze surovin – ponecháno na builderovi, výchozí: vynechat). Pamatuje poslední krok per recept.
- **Globálně**: téma (světlé/tmavé, `prefers-color-scheme`, localStorage), oblíbené a poslední krok v localStorage (vše v `try/catch`), dotykové cíle ≥ 44 px, klávesnice + focus, `aria` dle `ACCEPTANCE.md`, `prefers-reduced-motion`.

### Offline

PWA: `manifest.webmanifest`, ikony, `sw.js` s precache všeho (app shell + `data.json` + fonty), vzor labe5 (`scripts/lib/precache.js`). Aktualizace verze cache při změně obsahu (hash).

### Struktura repa (návrh, podle labe5)

`recepty-data/` (zdroj), `public/` (app, css, fonty, ikony, generované soubory), `scripts/` (build, serve, lib), `tests/`, `docs/`, `zadani/`.

## Rozhodnuto uživatelem

Vanilla bez knihoven; data dle potřeby, ale editovatelná z Obsidianu (přístup A); prolinkování recept–surovina–typ zachovat; porce a nákupní seznam později; vkládání později přes `/rec-add` (zdroj: URL, text, obrázek).

## Moje rozhodnutí (ke kontrole)

Hash-routing; hledání i v surovinách a bez diakritiky; „Recept dne“ rotací podle data; druhá řada filtru pro kuchyně; vynechání čas/obtížnost/kcal; build bez závislostí; oblíbené a poslední krok zachovat v localStorage; písma lokálně.

## Nasazení (rozhodl uživatel)

GitHub Pages. Součástí fáze 1 je GitHub Actions workflow: `npm ci`/(bez závislostí) → `npm run build` → `npm run check` → nasazení složky `public/` přes `actions/upload-pages-artifact` + `actions/deploy-pages`. Generované `sw.js`, `precache.json` a `data.json` nejsou v repu. Hash-routing a relativní cesty k assetům, aby aplikace fungovala i pod podadresou `/<repo>/`.

## Stav

Návrh schválen uživatelem 2026-12-21.

## Moje rozhodnutí po kontrole návrhu

- **Rozložení repa:** `recepty-data/` je podsložka tohoto repa (součást repa, commituje se), build čte `../recepty-data` relativně ke kořeni.
- **Typy:** odvozují se z tagů v datech. Tagy `*-kuchyně` tvoří rodinu „kuchyně“, všechny ostatní tagy jsou „typ jídla“. Route `#/typ/<tag>` funguje pro obě rodiny.
- **Wikilinky:** v seznamu surovin i v textu platí stejná priorita: recept > surovina > prostý text.
- **Id/slug:** slug z názvu souboru, bez diakritiky, malá písmena, pomlčky; při kolizi uvnitř jednoho druhu se přidá číselný suffix. Odkazy tedy nejsou stabilní při přejmenování souboru (akceptováno).
- **Markdown-lite:** odstavce, odrážkové seznamy, tučné, kurzíva, wikilinky a holé http(s) odkazy. Vše ostatní se escapuje. `url` a `video` se zobrazí jen, pokud začínají `http://` nebo `https://`. Do DOM se vkládá jen escapovaný text/vytvořené uzly.

## Nechává se na builderovi

Přesné rozdělení tagů na „typ jídla“ vs. „kuchyně“ (podle skutečných hodnot), zpracování okrajových případů v datech (6 receptů s prázdnými `tags:`, řádky surovin bez odkazu, nerozlišené wikilinky), způsob nasazení (GitHub Pages + CI vs. commit generovaných souborů, viz labe5), konkrétní podoba ikon PWA, test strategie (`node --test` pro build a čistou logiku, Playwright volitelně).
