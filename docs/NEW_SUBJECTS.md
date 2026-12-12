# New subjects queue (resume here after any session reset)

Owner picked: Polity, Economy, Sociology, Psychology, Philosophy, Economics for Curious People,
Mythology and Comparative Religion, Geology, Brain and Mind. Work across sessions, using HAIKU writers.

## How to resume (any new session)
1. Run `node scripts/progress.js`. It prints, per subject, lessons written / planned. Continue the first unfinished one.
2. For a subject with no `syllabus.json`: design it (parts, units, 3-6 lessons per unit), add to `subjects.json`, theme in
   themes.js, SUBJPOSE (app.js), ACC + a SCENE (livehero.js), icon (icons.js). Anthropology (commit 8b37f6a) is the template.
3. Writers: Haiku agents, 12-16 lessons each, brief = `docs/WRITER_BRIEF.md` + `docs/UPSC_QUIZ_BRIEF.md` (UPSC subjects)
   or the plain 5+5 quiz mix (fun subjects). Include a "Go deeper" card (docs/DEEPEN_BRIEF.md). Job lists go in a scratchpad file.
4. After writers: `node scripts/build.js` (must print ok), `node scripts/lint.js subjects/<id>`, then a fact-check pass
   (checkers MUST web-search doubtful claims; Haiku/Sonnet from memory is not enough).
5. Update the table below, commit, push (owner approves the push).

## Queue (order = build order)
| # | id | name | kind | syllabus | lessons written |
|---|----|------|------|----------|-----------------|
| 1 | sociology | Sociology | UPSC optional | done | 53/53 written and web fact-checked |
| 2 | polity | Indian Polity | UPSC GS-II | done | 56/56 written and web fact-checked |
| 3 | economy | Indian Economy | UPSC GS-III | done and LIVE | 58/58 written and web fact-checked |
| 4 | psychology | Psychology | fun | done and LIVE | all lessons written and web fact-checked (12 Dec) |
| 5 | philosophy | Philosophy | fun | done and LIVE | all lessons written and web fact-checked (12 Dec) |
| 6 | econfun | Economics for Curious People | fun | done and LIVE | all lessons written and web fact-checked (12 Dec) |
| 7 | mythology | Mythology and Comparative Religion | fun | done and LIVE | all lessons written and web fact-checked (12 Dec) |
| 8 | geology | Geology and Earth Science | fun | done and LIVE | all lessons written and web fact-checked (12 Dec) |
| 9 | brain | The Human Brain and Mind | fun | done and LIVE | all lessons written and web fact-checked (12 Dec) |

## Status 11 Dec (wiring done for the remaining 7)
Subjects economy, psychology, philosophy, econfun, mythology, geology, brain are WIRED (subjects.json with "soon": true, theme, icon, hero scene, syllabus.json) but have NO lessons. Reused Lumen poses until the owner sends sheets C and D (docs/LUMEN_NEW_SUBJECTS_PROMPTS.txt).
To build one: write lessons in batches of 8 (Haiku writers; job lists = list the next 8 missing lesson ids from `node scripts/progress.js` logic / syllabus), then remove `"soon": true` from its subjects.json entry only when ALL lessons exist, then fact-check with web search.
Photos: art/photo_queries/<id>.json is made by a Haiku agent per subject after the lessons exist (docs/PHOTO_QUERY_BRIEF.md); doodle matches go to art/doodle-lib/map-<id>.json then merge into doodle-map.json.

## Done
- polity: syllabus + 56 lessons + theme (Lex) written; next step is a web fact-check pass (Haiku checkers, must web-search). Unsure facts: Kesavananda/Golaknath bench splits, Indra Sawhney details, 2023 EC appointment law, electoral bonds 2024 reasoning, Art 370 2023 verdict, Samatha, Bommai, One Nation One Election status, Third Judges Case, committee sizes (PAC 22, COPU 22, Estimates 30).
- sociology: syllabus + 53 lessons + theme (Socius) written; web fact-check done (4 Haiku checkers); old note: (list of unsure facts: Kothari 6% GDP, NHP 2017 2.5%, Article 45 wording, Erikson-Goldthorpe 1992, Crenshaw 1989, Dalit Panthers 1972, BKU 1978, Paper I/II split vs current UPSC syllabus).
- anthropology (94 lessons, pushed 8b37f6a). Fact-check audit of it was in progress (6 checkers; batch 0 done from memory only).

## Mythology & Comparative Religion: tone rule (owner's instruction)
Owner is an atheist and wants it brutally honest. Writers must: separate what is historically/archaeologically evidenced from what is faith claim or legend; say plainly when a figure/event has no contemporary evidence, when a text was written centuries later, edited, or borrowed from older traditions; name violence, misogyny, caste, and failed prophecies in scriptures without softening; compare religions evenly (no tradition gets a pass, none is mocked for sport); state scholarly consensus, and where scholars disagree say so. No preaching either way. Every claim still web-fact-checked.

## Status 12 Dec: ALL TEN requested subjects are LIVE (no "soon" left in subjects.json)
Anthropology, Sociology, Polity, Economy, Psychology, Philosophy, Econfun, Mythology, Geology, Brain: every lesson written, web fact-checked by Haiku checkers, pushed to main.
Still open (not content): (1) photos: `python3 scripts/photos.py anthropology` was still running; Sociology and Polity photos are merged into photos.json (commit 844cc42). When anthropology finishes, merge photos-anthropology.json into photos.json the same way and commit art/photos/anthropology.
(2) Photo queries + doodle maps for economy, psychology, philosophy, econfun, mythology, geology, brain (Haiku agents, docs/PHOTO_QUERY_BRIEF.md), then `python3 scripts/photos.py <ids>`.
(3) Lumen sheets C and D (docs/LUMEN_NEW_SUBJECTS_PROMPTS.txt): owner makes images, then cut into art/lumen/subjects-c-*.webp, subjects-d-*.webp and update SUBJPOSE in app.js.
(4) Phone-test the new subjects. Many writers flagged citations as "from memory": a second web-search pass on citations only is worthwhile later.
