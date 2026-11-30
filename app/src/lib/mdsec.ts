// Section lookup by heading position: in PL mode a stored Russian section name
// maps to the heading at the same position in the Polish twin document.

const HEADING_RE = /^#{1,6}\s/

/** Lines that are Markdown headings (fenced code blocks skipped), 0-based indexes. */
function headingLines(md: string): number[] {
  const lines = md.split('\n')
  const out: number[] = []
  let fence = false
  for (let i = 0; i < lines.length; i++) {
    if (/^```/.test(lines[i])) {
      fence = !fence
      continue
    }
    if (!fence && HEADING_RE.test(lines[i])) out.push(i)
  }
  return out
}

/** Heading texts of a Markdown doc, in document order (without '#'). */
export function mdHeadings(md: string): string[] {
  const lines = md.split('\n')
  return headingLines(md).map((i) => lines[i].replace(/^#+\s*/, ''))
}

const norm = (s: string) =>
  s
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\d+(\.\d+)*\.?\s+/, '')
    .toLowerCase()

/** 0-based index of the heading matching `section` (leading numbering ignored); -1 when not found. */
export function mdHeadingIndex(md: string, section: string): number {
  const want = norm(section)
  return mdHeadings(md).findIndex((h) => norm(h).startsWith(want))
}

/** The part of `md` under its i-th heading (up to the next heading of same or higher level). */
export function mdSectionAt(md: string, i: number): string {
  const lines = md.split('\n')
  const heads = headingLines(md)
  if (i < 0 || i >= heads.length) return md
  const lvl = /^#+/.exec(lines[heads[i]])![0].length
  let j = heads[i] + 1
  let fence = false
  while (j < lines.length) {
    if (/^```/.test(lines[j])) fence = !fence
    if (!fence && HEADING_RE.test(lines[j]) && /^#+/.exec(lines[j])![0].length <= lvl) break
    j++
  }
  return lines.slice(heads[i], j).join('\n')
}

/** The part of a Markdown page under `section` by name (whole doc when missing/not found). */
export function mdSection(md: string, section?: string): string {
  if (!section) return md
  return mdSectionAt(md, mdHeadingIndex(md, section))
}
