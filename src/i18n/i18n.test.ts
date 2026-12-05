import { assert, test } from 'orca/testing'
import { renderPreview } from '../latex/preview'
import { scan } from '../latex/scan'
import { documentLanguage, documentTerms } from './document'
import { en } from './en'
import { de } from './de'
import { es } from './es'
import { fr } from './fr'
import { it } from './it'
import { ja } from './ja'
import { ko } from './ko'
import { pt } from './pt'
import { ru } from './ru'
import { zhHans } from './zh-Hans'
import { zhHant } from './zh-Hant'
import { docTerms, localeChain, setUiLocale, type UiKey, uiLanguage, uiPlural, uiText } from './index'

const withLocale = (tag: string, run: () => void) => {
  setUiLocale(tag)
  try {
    run()
  } finally {
    setUiLocale(null)
  }
}

test('locales match by full tag, then language, then English', () => {
  assert.deepEqual(localeChain('ko-KR'), ['ko', 'en'])
  assert.deepEqual(localeChain('ja'), ['ja', 'en'])
  assert.deepEqual(localeChain('pt-BR'), ['pt', 'en'])
  assert.deepEqual(localeChain('de_AT'), ['de', 'en'])
  assert.deepEqual(localeChain('EN-us'), ['en'])
  assert.deepEqual(localeChain('nl-NL'), ['en'])
  assert.deepEqual(localeChain(''), ['en'])
  assert.deepEqual(localeChain(undefined), ['en'])
})

test('Chinese picks Simplified or Traditional by script, else by region', () => {
  assert.deepEqual(localeChain('zh-Hans-CN'), ['zh-Hans', 'en'])
  assert.deepEqual(localeChain('zh-Hant'), ['zh-Hant', 'en'])
  assert.deepEqual(localeChain('zh-Hant-HK'), ['zh-Hant', 'en'])
  assert.deepEqual(localeChain('zh-TW'), ['zh-Hant', 'en'])
  assert.deepEqual(localeChain('zh-HK'), ['zh-Hant', 'en'])
  assert.deepEqual(localeChain('zh-CN'), ['zh-Hans', 'en'])
  assert.deepEqual(localeChain('zh'), ['zh-Hans', 'en'])
})

test('UI text follows the locale, filling in values, and falls back to English', () => {
  assert.equal(uiLanguage(), 'en')
  assert.equal(uiText('readOnly'), 'This file is read-only.')
  assert.equal(uiText('undo', { keys: '⌘Z' }), 'Undo (⌘Z)')
  withLocale('ko-KR', () => {
    assert.equal(uiLanguage(), 'ko')
    assert.equal(uiText('readOnly'), ko.ui?.readOnly)
    assert.ok(uiText('undo', { keys: '⌘Z' }).includes('⌘Z'))
    assert.notEqual(uiText('undo', { keys: '⌘Z' }), 'Undo (⌘Z)')
  })
  withLocale('nl', () => assert.equal(uiText('readOnly'), 'This file is read-only.'))
  assert.equal(uiText('readOnly'), 'This file is read-only.')
})

test('plural forms follow the language’s rules', () => {
  assert.equal(uiPlural('words', 1), '1 word')
  assert.equal(uiPlural('words', 2), '2 words')
  assert.equal(uiPlural('words', 1200, { n: '1,200' }), '1,200 words')
  withLocale('ru', () => {
    const forms = new Set([uiPlural('words', 1), uiPlural('words', 3), uiPlural('words', 5)].map((s) => s.replace(/\d+/, '')))
    assert.equal(forms.size, 3)
  })
})

test('every translation keeps the English placeholders, and has no keys English lacks', () => {
  const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')
  const languages = { ko, ja, 'zh-Hans': zhHans, 'zh-Hant': zhHant, es, fr, de, ru, pt, it }
  for (const [tag, messages] of Object.entries(languages)) {
    for (const [key, value] of Object.entries(messages.ui ?? {})) {
      const source = (en.ui as Record<string, unknown>)[key]
      assert.ok(source !== undefined, `${tag}: unknown key ${key}`)
      const pairs = typeof value === 'string' ? [[value, source as string]] : Object.values(value ?? {}).map((v) => [v, (source as { other: string }).other])
      for (const [text, english] of pairs) assert.equal(placeholders(text as string), placeholders(english as string), `${tag}.${key}`)
    }
    withLocale(tag, () => {
      for (const key of Object.keys(en.ui)) {
        const value = (en.ui as Record<string, unknown>)[key]
        if (typeof value === 'string') assert.ok(uiText(key as UiKey).length > 0, `${tag}.${key}`)
      }
    })
  }
})

test('document terms per language, with English where a language has none', () => {
  assert.equal(docTerms('en').figure, 'Figure')
  assert.equal(docTerms('en').cref.figure, 'fig.')
  const deTerms = docTerms('de')
  assert.equal(deTerms.figure, 'Abbildung')
  assert.equal(deTerms.table, 'Tabelle')
  assert.equal(deTerms.proof, 'Beweis')
  assert.equal(deTerms.cref.figure, 'Abbildung')
  assert.equal(docTerms('ko').figure, '그림')
  assert.equal(docTerms('ja').figure, '図')
  assert.equal(docTerms('zh-TW').figure, '圖')
  assert.equal(docTerms('ru').figure, 'Рис.')
  assert.equal(docTerms('nl').figure, 'Figure')
})

const doc = (preamble: string, body = 'x') => `${preamble}\n\\begin{document}\n${body}\n\\end{document}\n`

test('document language from babel: main=, else the last language option', () => {
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage[english,ngerman]{babel}')), 'de')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage[ngerman,english]{babel}')), 'en')
  assert.equal(documentLanguage(doc('\\documentclass[11pt,french]{article}\n\\usepackage{babel}')), 'fr')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage[main=spanish,english]{babel}')), 'es')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage[T2A]{fontenc}\n\\usepackage[russian]{babel}')), 'ru')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage[brazil]{babel}')), 'pt')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage[italian]{babel}')), 'it')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n% \\usepackage[ngerman]{babel}')), 'en')
  assert.equal(documentLanguage(doc('\\documentclass[ngerman]{article}')), 'en')
})

test('document language from polyglossia', () => {
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage{polyglossia}\n\\setdefaultlanguage{french}\n\\setotherlanguage{english}')), 'fr')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage{polyglossia}\n\\setmainlanguage[spelling=new]{german}')), 'de')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage{polyglossia}\n\\setmainlanguage[variant=british]{english}')), 'en')
})

test('document language from CJK classes and packages', () => {
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage{kotex}')), 'ko')
  assert.equal(documentLanguage(doc('\\documentclass{oblivoir}')), 'ko')
  assert.equal(documentLanguage(doc('\\documentclass[UTF8]{ctexart}')), 'zh-Hans')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage{xeCJK}\n\\usepackage[UTF8]{ctex}')), 'zh-Hans')
  assert.equal(documentLanguage(doc('\\documentclass[UTF8,scheme=plain]{ctexart}')), 'en')
  assert.equal(documentLanguage(doc('\\documentclass{jsarticle}')), 'ja')
  assert.equal(documentLanguage(doc('\\documentclass{ltjsarticle}')), 'ja')
  assert.equal(documentLanguage(doc('\\documentclass[paper=a4]{jlreq}')), 'ja')
  assert.equal(documentLanguage(doc('\\documentclass{bxjsarticle}')), 'ja')
  assert.equal(documentLanguage(doc('\\documentclass{article}\n\\usepackage{luatexja}')), 'ja')
  assert.equal(documentLanguage(doc('\\documentclass{article}')), 'en')
  assert.equal(documentLanguage('just a fragment'), 'en')
})

test('the document’s own \\renewcommand of a name wins over its language', () => {
  const terms = documentTerms(doc('\\documentclass{article}\n\\usepackage[ngerman]{babel}\n\\renewcommand{\\figurename}{Abb.}\n\\renewcommand*\\proofname{\\textbf{Bew}}'))
  assert.equal(terms.figure, 'Abb.')
  assert.equal(terms.proof, 'Bew')
  assert.equal(terms.table, 'Tabelle')
  assert.equal(documentTerms(doc('\\documentclass{article}\n\\def\\tablename{Tab.}')).table, 'Tab.')
  assert.equal(documentTerms(doc('\\documentclass{article}\n% \\renewcommand{\\figurename}{Fig.}')).figure, 'Figure')
})

const renderMath = () => '<span class="katex"></span>'
const figure = '\\begin{figure}\\caption{A cat}\\label{fig:cat}\\end{figure}\nSee \\autoref{fig:cat}.\n\\begin{proof}Done.\\end{proof}'

test('the preview prints a Korean document’s terms in Korean', () => {
  const html = renderPreview(doc('\\documentclass{article}\n\\usepackage{kotex}', figure), { renderMath }).html
  assert.ok(html.includes('그림 1:'), html)
  assert.ok(html.includes('그림 1</span>'), html)
  assert.ok(html.includes('증명'), html)
  assert.ok(!html.includes('Figure'), html)
})

test('the preview prints a German document’s terms in German', () => {
  const src = doc('\\documentclass{article}\n\\usepackage[ngerman]{babel}', `\\tableofcontents\n\\begin{abstract}Kurz.\\end{abstract}\n${figure}\n\\begin{theorem}T\\end{theorem}`)
  const html = renderPreview(src, { renderMath }).html
  assert.ok(html.includes('Abbildung 1:'), html)
  assert.ok(html.includes('Inhaltsverzeichnis'), html)
  assert.ok(html.includes('Zusammenfassung'), html)
  assert.ok(html.includes('Beweis'), html)
  assert.ok(html.includes('Satz'), html)
})

test('the preview and the scan keep English for English documents', () => {
  const html = renderPreview(doc('\\documentclass{article}', figure), { renderMath }).html
  assert.ok(html.includes('Figure 1:'), html)
  assert.ok(html.includes('Figure 1</span>'), html)
  assert.ok(html.includes('Proof'), html)
  const caption = scan(doc('\\documentclass{article}', figure)).constructs.find((c) => 'prefix' in c && c.prefix)
  assert.equal(caption && 'prefix' in caption ? caption.prefix : null, 'Figure 1')
})

test('the scan names captions and proofs in the document’s language', () => {
  const result = scan(doc('\\documentclass{jsarticle}', figure))
  const prefixes = result.constructs.flatMap((c) => ('prefix' in c && c.prefix ? [c.prefix] : []))
  assert.ok(prefixes.includes('図1'), prefixes.join())
  assert.equal(result.terms.proof, '証明')
  const fig = renderPreview(doc('\\documentclass{article}\n\\renewcommand{\\figurename}{Fig.}', figure), { renderMath }).html
  assert.ok(fig.includes('Fig. 1:'), fig)
})
