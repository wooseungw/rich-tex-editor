// Writing systems a picture's text may use, and what a preamble made here needs to draw them.
// It matters only when the document's own preamble is not used (a section file on an SSH host,
// or a preamble this computer cannot compile): the document's preamble already knows its
// languages. The fonts are ones TeX Live ships, found by file name, so the same lines work on
// every TeX Live install.
//
// To support another script, add one entry: the characters that mark it, the engine, the
// preamble lines, and the files those lines need (an entry whose files are not installed is
// skipped). Entries in the same `group` exclude each other: the first that matches wins.

export interface ScriptSupport {
  /** For the note that says how the picture was drawn. */
  name: string
  /** Characters of the script. */
  test: RegExp
  engine: 'pdflatex' | 'xelatex'
  lines: string[]
  /** Files kpsewhich must find (packages and fonts). */
  needs: string[]
  /** `cjk`: one CJK setup; `font`: one main font. */
  group?: 'cjk' | 'font'
}

export const SCRIPTS: readonly ScriptSupport[] = [
  {
    name: 'Korean',
    test: /[ᄀ-ᇿ㄰-㆏가-힯]/,
    engine: 'pdflatex',
    lines: ['\\usepackage{kotex}'],
    needs: ['kotex.sty'],
    group: 'cjk'
  },
  {
    name: 'Japanese',
    test: /[぀-ヿㇰ-ㇿ]/,
    engine: 'xelatex',
    lines: ['\\usepackage{xeCJK}', '\\setCJKmainfont{HaranoAjiMincho-Regular.otf}', '\\setCJKsansfont{HaranoAjiGothic-Regular.otf}'],
    needs: ['xeCJK.sty', 'HaranoAjiMincho-Regular.otf', 'HaranoAjiGothic-Regular.otf'],
    group: 'cjk'
  },
  {
    name: 'Chinese',
    test: /[㐀-䶿一-鿿豈-﫿]/,
    engine: 'xelatex',
    lines: ['\\usepackage{xeCJK}', '\\setCJKmainfont{FandolSong-Regular.otf}', '\\setCJKsansfont{FandolHei-Regular.otf}'],
    needs: ['xeCJK.sty', 'FandolSong-Regular.otf', 'FandolHei-Regular.otf'],
    group: 'cjk'
  },
  {
    name: 'Arabic',
    test: /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/,
    engine: 'xelatex',
    lines: ['\\usepackage{fontspec}', '\\setmainfont{Amiri-Regular.ttf}[Script=Arabic,BoldFont=Amiri-Bold.ttf]'],
    needs: ['fontspec.sty', 'Amiri-Regular.ttf'],
    group: 'font'
  },
  {
    // Hebrew, Armenian, Georgian, Ethiopic, the Indic scripts, Thai, Lao: GNU FreeSerif covers them.
    name: 'Hebrew, Indic, Thai and other scripts',
    test: /[԰-׿ऀ-෿฀-໿Ⴀ-ჿሀ-᎟]/,
    engine: 'xelatex',
    lines: ['\\usepackage{fontspec}', '\\setmainfont{FreeSerif.otf}[BoldFont=FreeSerifBold.otf,ItalicFont=FreeSerifItalic.otf]'],
    needs: ['fontspec.sty', 'FreeSerif.otf'],
    group: 'font'
  },
  {
    name: 'Cyrillic and Greek',
    test: /[Ͱ-Ͽἀ-῿Ѐ-ԯ]/,
    engine: 'xelatex',
    lines: ['\\usepackage{fontspec}', '\\setmainfont{cmunrm.otf}[BoldFont=cmunbx.otf,ItalicFont=cmunti.otf,BoldItalicFont=cmunbi.otf]'],
    needs: ['fontspec.sty', 'cmunrm.otf'],
    group: 'font'
  }
]

export interface ScriptSetup {
  /** pdfLaTeX unless a script needs XeLaTeX. */
  engine: 'pdflatex' | 'xelatex'
  lines: string[]
  /** The scripts set up, for a note. */
  names: string[]
}

/** The preamble lines for the scripts `text` uses, of those whose files `installed` finds. */
export function scriptSetup(text: string, installed: (file: string) => boolean, table: readonly ScriptSupport[] = SCRIPTS): ScriptSetup {
  const lines: string[] = []
  const names: string[] = []
  const groups = new Set<string>()
  let engine: ScriptSetup['engine'] = 'pdflatex'
  for (const script of table) {
    if (!script.test.test(text)) continue
    if (script.group && groups.has(script.group)) continue
    if (!script.needs.every(installed)) continue
    if (script.group) groups.add(script.group)
    for (const line of script.lines) if (!lines.includes(line)) lines.push(line)
    names.push(script.name)
    if (script.engine === 'xelatex') engine = 'xelatex'
  }
  return { engine, lines, names }
}

/** Every file some entry needs, to ask kpsewhich about at once. */
export const scriptFiles = (table: readonly ScriptSupport[] = SCRIPTS) => [...new Set(table.flatMap((s) => s.needs))]
