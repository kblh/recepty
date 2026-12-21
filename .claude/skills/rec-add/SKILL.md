---
name: rec-add
description: Přidá nový recept do vaultu `recepty-data/` tohoto projektu (Recepty). Použij při /rec-add, "přidej recept", "ulož recept", nebo když uživatel pošle URL, text, nadiktovaný recept či fotku/screenshot receptu. Zapíše soubor ve formátu, který zná build, založí chybějící stránky surovin a ověří build.
---

# rec-add

Přidá recept do `recepty-data/` (Obsidian vault, zdroj pravdy; build ho jen čte). Odpovídej česky.

Layout vaultu:
- Recepty: ploché `.md` v `recepty-data/`, jeden soubor na recept, název `<Název receptu>.md`.
- Suroviny: `recepty-data/~ suroviny/<surovina>.md` (malými písmeny, mezera za `~`).

## Vstup

- Vložený text, nadiktovaný recept → použij přímo.
- URL → stáhni přes WebFetch a vytáhni recept (bez reklam, příběhů a komentářů).
- Obrázek / screenshot / fotka → přečti text z obrázku. Čeho si nejsi jistý (množství, nečitelné slovo), se zeptej, nehádej.

## Postup

1. **Název**: stručný, bez názvu webu a clickbaitu. Je to název souboru i `# H1`. Pokud soubor už existuje, **nepřepisuj** – zeptej se uživatele.

2. **Šablona**:

   ```markdown
   ---
   category:
   tags: [tag1, tag2]
   video:
   url:
   pridano: YYYY-MM-DD
   ---

   # Název

   ## Ingredience

   - [[surovina]] — množství

   ## Postup

   Kroky…

   ## Poznámky

   ```

3. **Frontmatter**:
   - `category:` nech prázdné.
   - `pridano:` dnešní datum `YYYY-MM-DD` (povinné pro nové recepty; řadí "Od nejnovějších"). Zjisti ho příkazem `date +%F`.
   - `url:` zdrojová URL, u rodinných/nadiktovaných receptů prázdné. `video:` jen pokud zdroj video má.
   - `tags:` inline pole, malými písmeny, s pomlčkami. **Používej existující slovník**, nové tagy jen když nic nesedí. Aktuální přehled: `grep -h "^tags:" recepty-data/*.md | sed 's/tags: *\[//;s/\]//' | tr ',' '\n' | sed 's/^ *//' | sort | uniq -c | sort -rn`
     - druh jídla: `hlavní-jídlo`, `polévka`, `příloha`, `předkrm`, `dezert`, `pečivo`, `pomazánka`, `salát`, `omáčka`, `nápoj`, `zavařenina`, `těstoviny`, `rizoto`, `snack`, `cukroví`
     - kuchyně: tag **končící `-kuchyně`** (`česká-kuchyně`, `italská-kuchyně`, …). Aplikace podle přípony `-kuchyně` rozlišuje filtr Kuchyně od filtru Druh jídla, takže jiný tvar kuchyni rozbije.
     - Přidej alespoň jeden druh jídla a podle možnosti jednu kuchyni.
   - Žádná jiná pole nepřidávej (porce, čas apod.). Info o porcích dej jako obyčejný řádek pod H1.

4. **Řádky surovin**: `- [[surovina]] — množství`
   - Cíl odkazu je základní tvar malými písmeny; množství mimo odkaz (`2 stroužky česneku` → `- [[česnek]] — 2 stroužky`).
   - Alias `[[základ|slovo z receptu]]` jen když se znění liší.
   - Alternativy mají vlastní odkaz: `- [[žervé]] (nebo [[lučina]]) — 180 g`.
   - Banální suroviny (sůl, pepř, voda, olej) nech jako prostý text.
   - **Před odkazem zkontroluj `recepty-data/~ suroviny/`** a použij existující pravopis (`citron` vs `citrón`, `vlašské ořechy` vs `vlašský ořech`). Nevytvářej variantu existující suroviny. Build páruje odkazy bez ohledu na diakritiku a velikost písmen, takže varianta by se slila s jinou stránkou.

5. **Postup**: zachovej strukturu zdroje (číslovaný seznam nebo odstavce), nepřepisuj.

6. **Nové suroviny**: pro každý odkaz bez existující stránky vytvoř `recepty-data/~ suroviny/<surovina>.md` s obsahem přesně:

   ```markdown
   ---
   category:
   ---
   ```

7. **Ověření** (povinné, před oznámením hotovo):
   - `npm run build` – nesmí vypsat `warning: … nerozlišený odkaz` pro nový recept.
   - `npm test` – musí projít.
   - Řekni uživateli: název souboru, tagy, seznam nově založených surovin a případné varování.

## Pravidla

- **Nikdy neměň text původního receptu**, jen přeformátuj a doplň strukturu. Jazyk (česky/anglicky/smíšeně) zachovej, nepřekládej.
- Názvy sekcí jsou vždy česky: Ingredience, Postup, Poznámky.
- Je-li nejasné, co jsou suroviny a co kroky, zeptej se.
- **Necommituj ani nepushuj.** Commit a push dělej jen na výslovnou žádost uživatele; recepty se na web dostanou až po pushi (GitHub Actions).
- Nesahej na existující recepty ani suroviny a nepoužívej žádné skripty, které přepisují data.
