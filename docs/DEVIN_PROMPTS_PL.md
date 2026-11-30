# Промпты Devin: польские версии теории и документации (пакеты T1–T4)

Каждый промпт — отдельная сессия. Файлы у пакетов не пересекаются.

## Общие правила (входят в каждый промпт)

```text
COMMON RULES
- Read AGENTS.md. Branch from claude/lucid-darwin-jey0v9, PR into claude/lucid-darwin-jey0v9. Never push to claude/lucid-darwin-jey0v9 or main. Work autonomously; do not stop to ask questions.
- For each listed file X.md create X.pl.md next to it: a full Polish translation for Polish students of technikum (technik informatyk). Same structure 1:1: same headings order and count, tables, code blocks, <details> blocks, links. Do not change X.md.
- Terminology exactly as in CKE INF.02 exam sheets and Polish Windows/Linux UI (see work/ texts and existing *.pl.md files, e.g. app/public/content/howto/linux-users.pl.md). Commands, paths, config keys, UI names of devices unchanged.
- Polish text in Latin script only: no Cyrillic characters at all, and no Cyrillic look-alike letters inside Polish words. Remove Russian-specific remarks in parentheses that only translate a Polish term back to Polish (e.g. "права (uprawnienia)" → "uprawnienia").
- Headings: translate them, but keep the leading numbering. Learning-path links stay on the Russian files, so do not edit curriculum.json.
- Phone-first: code blocks max 40 characters wide, tables max 4 columns (as in the source).
- Test: app/src/lib/__tests__/docs-pl.test.ts must cover the new files (every .pl.md has a twin .md, no Cyrillic, same number of ## headings and same number of <details> blocks as the twin). Extend it if needed.
- In app/: npx tsc -b, npm run test:sim, npm run build — all green. PR description: list of files, anything unsure, iPhone 14 screenshot of 1 translated page in PL mode.
```

---

## T1 — notes, part 1 + Polish in every docs viewer

```text
INF.02 pack T1 — Polish versions of theory notes (part 1). Repo Yahor777/egzamin-zawodowy. Branch devin/pack-t1.
FILES: app/public/content/notes/{addressing,basics,protocols,netdevices,cabling}.md → *.pl.md.
ALSO: make every place that renders these Markdown files use the Polish twin in PL mode (hook useLocalizedMarkdown in app/src/lib/content.ts; it already works for howto/practice pages in src/pages/Theory.tsx and Practice.tsx): the notes page (route #/notes/<id>), DocInline in src/quiz/ui.tsx (path steps show one section via mdSection — in PL mode map the Russian section name to the Polish heading by heading position: the N-th heading of the RU file = the N-th heading of the PL file), and the docs tab of labs/drills (DocsView in src/sim/labs/LabPage.tsx). Add a test for the RU→PL section mapping.
<COMMON RULES from docs/DEVIN_PROMPTS_PL.md>
```

## T2 — notes, part 2

```text
INF.02 pack T2 — Polish versions of theory notes (part 2). Repo Yahor777/egzamin-zawodowy. Branch devin/pack-t2.
FILES: app/public/content/notes/{hardware,peripherals,printers,security,law_bhp,english}.md → *.pl.md.
english.md is about English IT vocabulary: in the Polish version explain the English terms in Polish.
<COMMON RULES from docs/DEVIN_PROMPTS_PL.md>
```

## T3 — notes, part 3 + «Что не так?» по-польски

```text
INF.02 pack T3 — Polish versions of OS notes + Polish terminal help. Repo Yahor777/egzamin-zawodowy. Branch devin/pack-t3.
FILES: app/public/content/notes/{linux,windows,winserver}.md → *.pl.md.
ALSO: the terminal help «Что не так?» (app/src/sim/help/explain.ts, TermHelp.tsx) must speak Polish in PL mode (RU/PL switch: useLang in src/lib/store.ts): add title_pl/text_pl for every Help, show them in PL mode, button labels in Polish. Extend src/sim/help/__tests__/explain.test.ts: every Help has Polish text without Cyrillic.
<COMMON RULES from docs/DEVIN_PROMPTS_PL.md>
```

## T4 — документация: сеть и Windows

```text
INF.02 pack T4 — Polish versions of network and Windows how-to docs. Repo Yahor777/egzamin-zawodowy. Branch devin/pack-t4.
FILES: app/public/content/howto/{router,router-wifi,switch,switch-t2500g,draytek,subnets,bench}.md, app/public/content/howto/windows-*.md, app/public/content/howto/winserver-*.md, app/public/content/practice/{cheat-router-switch,cheat-windows-client,cheat-windows-server}.md → *.pl.md (skip files that already have a .pl.md).
<COMMON RULES from docs/DEVIN_PROMPTS_PL.md>
```
