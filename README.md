# Recepty

Offline-first sbírka receptů jako PWA (vanilla JS, bez knihoven a bundleru). Recepty jsou markdown soubory z Obsidianu v `recepty-data/`; build je slepí do statického webu.

## Skripty

- `npm test` – testy (`node --test`)
- `npm run build` – z `recepty-data/` vyrobí `public/data.json`, `precache.json` a `sw.js` (varování o nerozlišených odkazech `[[…]]` vypíše na stderr)
- `npm run check` – ověří, že `sw.js` a `precache.json` nejsou zastaralé
- `npm run serve` – lokální server na `http://localhost:5173` (`PORT=5180 npm run serve` mění port). Pozor: service worker se registruje pro celý origin, takže na jednom portu nemíchejte víc aplikací.

## Data

- `recepty-data/*.md` – recepty (frontmatter `tags`, `category`, `video`, `url`; sekce `## Ingredience`, `## Postup`, `## Poznámky`)
- `recepty-data/~ suroviny/*.md` – poznámky k surovinám
- `[[odkaz]]` na recept nebo surovinu se změní na odkaz v aplikaci; tagy `*-kuchyně` tvoří filtr kuchyní, ostatní tagy filtr typu jídla.

## Nasazení (GitHub Pages)

Workflow `.github/workflows/pages.yml` při push do `main` spustí testy, `npm run build` a `npm run check` a nasadí `public/`. V repozitáři je potřeba nastavit **Settings → Pages → Source: GitHub Actions**. Úprava receptu v Obsidianu = commit + push.

`public/sw.js`, `public/precache.json` a `public/data.json` jsou generované a v `.gitignore`.
