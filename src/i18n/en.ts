/**
 * English, the source of truth: every other language translates (some of) these keys, and a key
 * it leaves out reads in English. `{name}` marks a value filled in by the caller.
 */

/** Text that changes with a count; `other` is required, the rest follow Intl.PluralRules. */
export interface Plural {
  zero?: string
  one?: string
  two?: string
  few?: string
  many?: string
  other: string
}

export const en = {
  /** The editor's own text, in Orca's language. */
  ui: {
    // Toolbar
    toolbar: 'Formatting',
    view: 'View',
    visual: 'Visual',
    visualTitle: 'Visual: rendered as you type',
    split: 'Split',
    splitTitle: 'Split: source beside a live preview',
    undo: 'Undo ({keys})',
    redo: 'Redo ({keys})',
    paragraphStyle: 'Paragraph style',
    styleText: 'Text',
    stylePart: 'Part',
    styleChapter: 'Chapter',
    styleSection: 'Section',
    styleSubsection: 'Subsection',
    styleSubsubsection: 'Subsubsection',
    styleParagraph: 'Paragraph',
    bold: 'Bold ({keys})',
    italic: 'Italic ({keys})',
    underline: 'Underline ({keys})',
    monospace: 'Monospace',
    bulletedList: 'Bulleted list',
    numberedList: 'Numbered list',
    link: 'Link ({keys})',
    inlineMath: 'Inline math ({keys})',
    displayMath: 'Display math ({keys})',
    insert: 'Insert',
    insertMenu: 'Insert…',
    insertImage: 'Image…',
    insertEquation: 'Numbered equation',
    insertAlign: 'Aligned equations',
    insertFigure: 'Figure',
    insertTable: 'Table',
    insertTheorem: 'Theorem',
    insertProof: 'Proof',
    insertQuote: 'Quote',
    insertCode: 'Code listing',
    insertFootnote: 'Footnote',
    insertCitation: 'Citation',
    insertCrossReference: 'Cross-reference',
    insertLabel: 'Label',
    symbols: 'Symbols',
    find: 'Find and replace ({keys})',
    boundaries: 'Show where environments begin and end',
    picturesOff: 'Draw TikZ and other pictures with your TeX',
    picturesOn: 'Drawing TikZ and other pictures with your TeX (click to show their code)',
    picturesProblem: 'Pictures are shown as code: {problem}',
    exportHtml: 'Export as HTML',
    words: { one: '{n} word', other: '{n} words' } as Plural,

    // Editor
    editorLabel: 'LaTeX document',
    placeholder: 'Start writing LaTeX…',
    resizePreview: 'Resize preview',
    documentPreview: 'Document preview',
    readOnly: 'This file is read-only.',
    couldNotStart: 'Rich TeX Editor could not start:',
    untitled: 'Untitled',
    preamble: 'Preamble',
    editPreamble: 'Click to edit the preamble',
    lines: { one: '{n} line', other: '{n} lines' } as Plural,

    // Images
    saving: 'Saving {name}{count}…',
    savingProgress: 'Saving {name}{count}… {percent}%',
    imageNotSaved: 'Image not saved: {reason}',
    savedFile: 'Saved {path}',
    savedImages: { one: 'Saved {n} image', other: 'Saved {n} images' } as Plural,
    workerNotRunning: 'the plugin worker is not running',
    imageTooLarge: '{name} is larger than {mb} MB',
    saveTexFirst: 'save the .tex file first (⌘S), so the image can go next to it',
    couldNotSave: 'Could not save {name}',
    imageNotFound: '{file} (not found)',
    pdfNotDrawn: '{command}: PDF figures are not drawn in the editor',

    // Pictures drawn with TeX
    pictureAlt: 'Picture drawn by TeX',
    pictureTooLarge: 'this picture is too large to draw here',
    notDrawn: 'Not drawn: {message}',
    drawing: 'Drawing with TeX…',
    drawingNamed: 'Drawing {name} with TeX…',
    redrawing: 'Redrawing with TeX…',
    clickToEdit: 'Click to edit',
    line: 'Line {n}',
    lineOfPicture: 'Line {n} of the picture',
    file: 'File',
    texTimeout: 'TeX took too long. Large plots can be compiled to an image and \\includegraphics-ed instead.',
    filesNextToDocument:
      'Files the picture reads are looked for next to this document; a document on an SSH host is drawn from its text alone.',
    tryAgain: 'Try again',
    luaNotice:
      'Drawn with XeLaTeX. This document asks for LuaLaTeX, which runs the Lua code in it, and that code can read any file on this computer.',
    luaAllow: 'Use LuaLaTeX for this document',
    luaAllowTitle:
      'LuaLaTeX runs the Lua code written in this document, and that code can read any file on this computer. Allow it only for documents you trust.',

    // Preview notes
    includedFile: 'Included file',
    bibEntriesFrom: 'Entries from {files} are not rendered in the preview.',
    bibEntries: 'Bibliography entries are not rendered in the preview.',
    diagram: 'Diagram',
    commutativeDiagram: 'Commutative diagram',
    tree: 'Tree',
    picture: 'Picture',
    tikzPicture: 'TikZ picture',
    pstricksPicture: 'PSTricks picture',
    namedPicture: '{name} picture',
    footnotes: 'Footnotes',
    invalidFormula: 'Invalid formula',
    unexpectedError: 'Unexpected error',
    previewFailed: 'Preview failed: {message}'
  },

  /** What LaTeX prints for its constructs, in the document's language (babel's `\figurename`…). */
  doc: {
    figure: 'Figure',
    table: 'Table',
    algorithm: 'Algorithm',
    listing: 'Listing',
    equation: 'Equation',
    section: 'Section',
    paragraph: 'Paragraph',
    item: 'Item',
    footnote: 'Footnote',
    part: 'Part',
    chapter: 'Chapter',
    appendix: 'Appendix',
    proof: 'Proof',
    abstract: 'Abstract',
    references: 'References',
    bibliography: 'Bibliography',
    contents: 'Contents',
    /** A name and its number: `Figure 2`, `図2`. */
    numbered: '{name} {n}',
    /** Heading labels: `Chapter 3`, `第3章`. */
    partHeading: '{name} {n}',
    chapterHeading: '{name} {n}',
    appendixHeading: '{name} {n}',
    /** `\cref`'s lowercase names; a language without them uses its capitalized names. */
    cref: {
      part: 'part',
      chapter: 'chapter',
      section: 'section',
      paragraph: 'paragraph',
      appendix: 'appendix',
      figure: 'fig.',
      table: 'table',
      equation: 'eq.',
      item: 'item',
      algorithm: 'algorithm',
      listing: 'listing',
      footnote: 'footnote'
    },
    /** Names for theorem-like environments used without `\newtheorem`. */
    theorems: {
      theorem: 'Theorem',
      lemma: 'Lemma',
      proposition: 'Proposition',
      corollary: 'Corollary',
      conjecture: 'Conjecture',
      claim: 'Claim',
      fact: 'Fact',
      definition: 'Definition',
      example: 'Example',
      exercise: 'Exercise',
      problem: 'Problem',
      assumption: 'Assumption',
      axiom: 'Axiom',
      hypothesis: 'Hypothesis',
      question: 'Question',
      notation: 'Notation',
      remark: 'Remark',
      note: 'Note',
      observation: 'Observation'
    }
  }
}

export type Messages = typeof en

type DeepPartial<T> = { [K in keyof T]?: T[K] extends string ? string : T[K] extends Plural ? Plural : DeepPartial<T[K]> }

/** What a translation file exports: any subset of the English keys, and no others. */
export type Translation = DeepPartial<Messages>
