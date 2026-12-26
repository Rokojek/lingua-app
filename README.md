# LinguaApp

A phone app for learning languages: Croatian and Spanish, from Polish and from English.

**Open the app: https://rokojek.github.io/lingua-app/** (add it to the home screen, it also works offline)

The specification and decisions live in [CLAUDE.md](CLAUDE.md).

## Jak uruchomić

Potrzebny jest Node 22.18 lub nowszy. Za pierwszym razem:

```powershell
npm install
npm run db:setup
```

Potem już tylko:

```powershell
npm run dev
```

Aplikacja działa pod adresem http://localhost:3100.

- **Wygląd:** wszystkie kolory, fonty i odstępy są w `src/styles/tokens.css`, podgląd na http://localhost:3100/styleguide
- **Teksty interfejsu:** `messages/en.json` i `messages/pl.json`
- **Podgląd bazy:** `npm run db:studio`

## Scripts

| Command               | What it does                                                |
| --------------------- | ----------------------------------------------------------- |
| `npm run dev`         | Development server on port 3100                             |
| `npm run publish:app` | Publishes the last commit at rokojek.github.io/lingua-app   |
| `npm run build`       | Builds the finished app in `out`                            |
| `npm start`           | Serves `out` the way GitHub Pages does                      |
| `npm test`            | Unit tests (Vitest)                                         |
| `npm run test:e2e`    | Browser tests (Playwright, uses the installed Chrome)       |
| `npm run typecheck`   | TypeScript check                                            |
| `npm run lint`        | ESLint                                                      |
| `npm run db:setup`    | Applies migrations and seeds the database, keeps your data  |
| `npm run db:reset`    | **Deletes all local data** and starts from a fresh database |

## Structure

| Path                    | Contents                                        |
| ----------------------- | ----------------------------------------------- |
| `src/styles/tokens.css` | Design tokens                                   |
| `src/components/ui`     | Reusable components, previewed at `/styleguide` |
| `src/config`            | Languages, courses and content sources          |
| `src/lib`               | Content, exercises and the saved progress       |
| `prisma`                | Database schema, migrations, seed               |

## Content

Everything the lessons show lives in `content/` and `public/media/`, so a fresh copy works
without downloading anything. `npm run db:setup` loads it into the database.

| File                                    | Edited by hand | Contents                                                  |
| --------------------------------------- | -------------- | --------------------------------------------------------- |
| `content/units/<language>/*.json`       | yes            | Units, lessons, words, translations, grammar              |
| `content/picks/<language>.json`         | yes            | Chosen Tatoeba sentences with Polish translations         |
| `content/words/<language>.json`         | no             | Pronunciation, gender and forms from Wiktionary           |
| `content/sentences/<language>.json`     | no             | Sentence texts, English translations and authors          |
| `public/media/audio/<language>/*.mp3`   | no             | Recordings (Gemini or Piper)                              |
| `content/image-picks/<language>.json`   | yes            | Chosen Pixabay photos and words they can be confused with |
| `content/images/<language>.json`        | no             | Photo authors and links                                   |
| `public/media/images/<language>/*.webp` | no             | Cropped photos                                            |

To change or add content (needs about 700 MB of disk space, Git Bash and ffmpeg):

1. `npm run data:download -- hr`, then unpack in `data/raw`: `bzip2 -dk *.tsv.bz2 && tar xjf user_languages.tar.bz2`
2. The voices need a free `GEMINI_API_KEY` in `.env.local` (10 requests a day; run the audio script again the next day if it stops). A language without a Gemini voice in `src/config/voices.ts` uses a local one, install it once: `py -m venv data/tools/piper && data/tools/piper/Scripts/python -m pip install piper-tts`
3. Edit `content/units`, then `npm run data:words -- hr`
4. `npm run data:suggest -- hr` lists matching sentences, put the chosen ones in `content/picks`
5. `npm run data:sentences -- hr`, `npm run data:audio -- hr`, `npm run db:setup`

To change photos, put a free Pixabay key in `.env.local` as `PIXABAY_API_KEY`, then:

1. `npm run images:find -- hr` downloads candidates to `data/raw/images`
2. Put the chosen photo id in `content/image-picks`, then `npm run images:prepare -- hr` and `npm run db:setup`

## Moving to Postgres later

Change `provider` in `prisma/schema.prisma`, swap the adapter in `src/lib/create-prisma.ts`,
and generate a fresh set of migrations, because SQLite migrations do not run on Postgres.
