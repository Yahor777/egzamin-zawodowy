# Промпты Devin v2: сжатая теория (C1–C4) и точный интерфейс (U1–U3)

## Общие правила

```text
COMMON RULES
- Repo Yahor777/egzamin-zawodowy. Read AGENTS.md first (mandatory rules). Branch from claude/lucid-darwin-jey0v9 (name given below), PR into claude/lucid-darwin-jey0v9. Never push to claude/lucid-darwin-jey0v9 or main. Work autonomously to the end; do not stop to ask questions.
- In app/: npx tsc -b, npm run test:sim, npm run build must pass before the PR. Never mix Cyrillic and Latin letters inside one word. PR description: what changed, what is not done.
```

## C — сжать теорию без потери знаний

```text
GOAL (theory notes, files listed below): the student says the notes have too much "water". Make each note SHORT and DENSE but keep 100% of the knowledge.
- KEEP: every fact, number, term, command, option meaning, exam answer, Polish exam term, every worked example's steps (compress the prose around them), every "Ловушки на экзамене" item (one line each), every "Проверь себя" <details> block.
- REMOVE: filler, repeated explanations, long analogies (max one short sentence per section), intros like "Этот конспект…", restating the heading, motivational text.
- Prefer tables and short bullet lines over paragraphs. Each "Простыми словами" = 1–2 sentences.
- Keep EVERY existing ## and ### heading text unchanged (the learning path links to them; test: node src/path/__tests__/refs.test.ts). #### may be merged.
- Target: about 40–55% of the current length.
- Do the Russian file X.md AND its Polish twin X.pl.md the same way (same sections, same <details> count; Polish without Cyrillic; tests in src/lib/__tests__/docs-pl.test.ts).
- Verify facts were not lost: write a small script that extracts numbers, inline code and bold terms from the old and new file and prints what disappeared; everything printed must be either restored or be a pure duplicate. Mention the result in the PR.
- Phone-first: code blocks ≤ 40 characters wide, tables ≤ 4 columns.
<COMMON RULES>
```

- **C1** — branch devin/notes-c1: app/public/content/notes/{addressing,basics,protocols}.md (+ .pl.md)
- **C2** — branch devin/notes-c2: app/public/content/notes/{netdevices,cabling,security,law_bhp,english}.md (+ .pl.md)
- **C3** — branch devin/notes-c3: app/public/content/notes/{hardware,peripherals,printers}.md (+ .pl.md)
- **C4** — branch devin/notes-c4: app/public/content/notes/{linux,windows,winserver}.md (+ .pl.md)

## U — интерфейс как в настоящей системе

```text
GOAL: the student will sit the real exam on Windows Server 2022 (Polish) and Ubuntu Server, so every screen in our simulator must look and behave like the real one: same window titles, menus, menu order, context menus, tab names and order, field labels, default values, buttons (OK / Anuluj / Zastosuj), wizard pages and their order, icons placement, error dialogs and their texts.
Sources (use them, do not invent): Microsoft Learn in Polish (learn.microsoft.com/pl-pl), the public ZSE Rzeszów lessons with screenshots (zse.rzeszow.pl/windows/lista-cwiczen, zse.rzeszow.pl/ubuntu/lista-cwiczen; addresses also in work/refs/URLS.md), official Ubuntu docs/man pages. Screenshots only into a temp folder, never commit third-party images.
Method: for each screen listed below — open it in our app (npx vite --port 5190, Playwright), compare with the real one from the sources, write the differences into docs/FIDELITY.md (a table: screen → difference → fixed/not), then FIX them in code. Keep existing tests green; the grading checks (state-based) must keep working. Add Playwright screenshots (1280px and iPhone 14) of the 6 most changed screens to the PR.
<COMMON RULES>
```

- **U1** — branch devin/ui-ws-core, Windows Server shell: login screen, desktop, taskbar, Start menu, Menedżer serwera (Pulpit nawigacyjny, Serwer lokalny with all its properties links, Wszystkie serwery, Zarządzaj / Narzędzia menus with the full real tool list, flag notifications), Kreator dodawania ról i funkcji (every page), Właściwości: Internet Protocol Version 4 dialog, Network Connections (ncpa.cpl), Zarządzanie komputerem (Użytkownicy i grupy lokalne, Zarządzanie dyskami, Usługi), Zapora Windows Defender z zabezpieczeniami zaawansowanymi, Panel sterowania, Ustawienia, Eksplorator plików (Właściwości → Udostępnianie / Zabezpieczenia), cmd and PowerShell output texts. Files: app/src/sim/pc/{PcSim.tsx, apps-server.tsx, apps-net.tsx, apps-sys.tsx, apps-files.tsx, settings.tsx, shell*.ts, ui.tsx, pc.css}.
- **U2** — branch devin/ui-ws-mmc, Windows Server consoles: Użytkownicy i komputery usługi Active Directory (tree, menus, New Object dialogs, user properties tabs), DHCP (zakres wizard, Opcje zakresu, Zastrzeżenia, Pule adresów), DNS (strefy, rekordy A/CNAME/PTR dialogs, strefa wyszukiwania wstecznego), Zarządzanie zasadami grupy and Edytor zarządzania zasadami grupy (full tree), Menedżer internetowych usług informacyjnych (IIS) incl. FTP site wizard, Zarządzanie drukowaniem, Routing i dostęp zdalny wizard, Menedżer zasobów serwera plików (FSRM). Files: app/src/sim/pc/{apps-server-*.tsx, apps-domain.tsx, apps-print.tsx, sv-common.tsx, rras*.ts}.
- **U3** — branch devin/ui-linux, Ubuntu Server 24.04 terminal: login banner and MOTD, prompt, exact output formats and error messages of every command the simulator supports (ip a/r, netplan errors, systemctl status, apt, useradd/usermod/passwd, chmod/chown/ls -l, df/lsblk/fdisk/mount, nano screen and key hints, smbpasswd/testparm, apache2ctl, isc-dhcp-server, ssh), compared with real Ubuntu 24.04 output; add missing common commands that CKE sheets use (check work/ sheet texts). Files: app/src/sim/linux/*. Extend app/src/sim/linux/__tests__/scenarios.test.ts for every changed output.
