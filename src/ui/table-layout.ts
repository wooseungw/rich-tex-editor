/**
 * Layout and scaling for rendered LaTeX tables.
 *
 * A narrow table stays inside the document column (`48rem` / `46rem`). A table wider than the
 * column expands symmetrically into the pane's unused margins; if it was wrapped in `\resizebox`,
 * `\scalebox` or `\adjustbox` and still exceeds its target width, it scales down proportionally so
 * all columns stay visible at once without extra blank space below it.
 */

export interface TableLayoutInput {
  /** Unscaled natural width of `<table class="rt-tabular">` in px. */
  naturalWidth: number
  /** Unscaled natural height of `<table class="rt-tabular">` in px. */
  naturalHeight: number
  /** Natural width of `.rt-table-wrap` inside the document column in px. */
  columnWidth: number
  /** Natural left edge of `.rt-table-wrap` relative to the scroll pane's content origin in px. */
  columnLeft: number
  /** Visible viewport width of the scroll pane (`pane.clientWidth`) in px. */
  paneWidth: number
  /** Target width percentage from `\resizebox` / `\adjustbox` (e.g. `100` for `\textwidth`), or null. */
  fitPercent: number | null
  /** Explicit scale factor from `\scalebox` / `\adjustbox{scale=…}`, or null. */
  explicitScale: number | null
}

export interface TableLayoutResult {
  /** Whether `.rt-table-wrap` expands beyond the document column into the pane. */
  breakout: boolean
  /** Width to apply to `.rt-table-wrap` in px when `breakout` is true. */
  boxWidth: number
  /** Horizontal `margin-left` shift in px when `breakout` is true. */
  shiftX: number
  /** Scale factor applied to `<table class="rt-tabular">` (`1` when unscaled). */
  scale: number
  /** Whether a transform scale is applied (`scale` differs from `1`). */
  scaled: boolean
  /** Layout width of `.rt-table-stage` in px. */
  stageWidth: number
  /** Layout height of `.rt-table-stage` in px. */
  stageHeight: number
}

/** Floor below which an ultra-wide table stops shrinking and falls back to horizontal scroll. */
const MIN_SCALE = 0.25

/** Pure layout calculation, kept separate from DOM measurements for unit testing. */
export function computeTableLayout(input: TableLayoutInput): TableLayoutResult {
  const { naturalWidth, naturalHeight, columnWidth, columnLeft, paneWidth, fitPercent, explicitScale } = input
  if (naturalWidth <= 0 || naturalHeight <= 0 || columnWidth <= 0 || paneWidth <= 0) {
    return {
      breakout: false,
      boxWidth: columnWidth,
      shiftX: 0,
      scale: 1,
      scaled: false,
      stageWidth: naturalWidth,
      stageHeight: naturalHeight
    }
  }

  const gutter = Math.min(24, Math.max(8, Math.floor(paneWidth * 0.025)))
  const paneMaxW = Math.max(columnWidth, Math.floor(paneWidth - gutter * 2))

  let scale = explicitScale ?? 1
  let desiredW = naturalWidth * scale

  if (fitPercent !== null) {
    const ratio = Math.min(1, Math.max(0.05, fitPercent / 100))
    const colTarget = columnWidth * ratio
    const paneTarget = Math.max(1, Math.floor(paneMaxW * ratio))
    if (desiredW > paneTarget) {
      scale = Math.max(MIN_SCALE, paneTarget / naturalWidth)
      desiredW = Math.min(paneTarget, Math.ceil(naturalWidth * scale))
    } else if (desiredW <= colTarget) {
      // Fits inside the normal document column without breaking out.
      desiredW = naturalWidth * scale
    }
  } else if (explicitScale !== null && desiredW > paneMaxW) {
    scale = Math.max(MIN_SCALE, paneMaxW / naturalWidth)
    desiredW = Math.min(paneMaxW, Math.ceil(naturalWidth * scale))
  }

  const breakout = desiredW > columnWidth + 1 && paneMaxW > columnWidth + 1
  const boxWidth = breakout ? Math.min(paneMaxW, Math.ceil(desiredW)) : columnWidth
  const desiredLeft = Math.floor((paneWidth - boxWidth) / 2)
  const shiftX = breakout ? Math.round(desiredLeft - columnLeft) : 0

  const scaled = Math.abs(scale - 1) > 0.002
  if (!scaled) {
    return {
      breakout,
      boxWidth,
      shiftX,
      scale: 1,
      scaled: false,
      stageWidth: naturalWidth,
      stageHeight: naturalHeight
    }
  }

  const rawStageW = Math.ceil(naturalWidth * scale)
  // Avoid a 1px phantom scrollbar when rounding makes the scaled table 1px wider than its target box.
  const stageWidth = rawStageW <= boxWidth + 1 ? Math.min(boxWidth, rawStageW) : rawStageW
  const stageHeight = Math.ceil(naturalHeight * scale)
  return { breakout, boxWidth, shiftX, scale, scaled: true, stageWidth, stageHeight }
}

function parseAttr(value: string | undefined): number | null {
  if (!value) return null
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

/**
 * Measures and fits every `.rt-table-wrap` inside `container` against the visible width of `pane`.
 * Resets, reads and writes in three batched passes to avoid layout thrashing across multiple tables.
 * Returns `true` if any table's rendered height changed.
 */
export function fitTables(container: HTMLElement, pane: HTMLElement): boolean {
  const paneWidth = pane.clientWidth
  if (paneWidth <= 0) return false

  const wraps = Array.from(container.querySelectorAll<HTMLElement>('.rt-table-wrap'))
  if (wraps.length === 0) return false

  interface Entry {
    wrap: HTMLElement
    stage: HTMLElement
    table: HTMLElement
    prevHeight: number
    input: TableLayoutInput
  }

  const items: Array<{ wrap: HTMLElement; stage: HTMLElement; table: HTMLElement; prevHeight: number }> = []
  for (const wrap of wraps) {
    const stage = wrap.querySelector<HTMLElement>(':scope > .rt-table-stage')
    const table = stage?.querySelector<HTMLElement>(':scope > .rt-tabular')
    if (!stage || !table) continue
    items.push({ wrap, stage, table, prevHeight: wrap.offsetHeight })
  }
  if (items.length === 0) return false

  // Pass 1: reset inline overrides so every table reports its true natural geometry.
  for (const { wrap, stage, table } of items) {
    wrap.style.width = ''
    wrap.style.maxWidth = ''
    wrap.style.marginLeft = ''
    wrap.style.overflowX = ''
    stage.classList.remove('rt-table-scaled')
    stage.style.width = ''
    stage.style.height = ''
    table.style.width = ''
    table.style.transform = ''
    table.style.transformOrigin = ''
  }

  // Pass 2: measure in a single read pass.
  const paneOriginLeft = pane.getBoundingClientRect().left - pane.scrollLeft
  const entries: Entry[] = items.map(({ wrap, stage, table, prevHeight }) => {
    const wrapRect = wrap.getBoundingClientRect()
    return {
      wrap,
      stage,
      table,
      prevHeight,
      input: {
        naturalWidth: table.offsetWidth,
        naturalHeight: table.offsetHeight,
        columnWidth: wrap.clientWidth,
        columnLeft: wrapRect.left - paneOriginLeft,
        paneWidth,
        fitPercent: parseAttr(wrap.dataset.rtFit),
        explicitScale: parseAttr(wrap.dataset.rtScale)
      }
    }
  })

  // Pass 3: apply computed layout.
  for (const { wrap, stage, table, input } of entries) {
    const layout = computeTableLayout(input)
    if (layout.breakout) {
      wrap.style.width = `${layout.boxWidth}px`
      wrap.style.maxWidth = 'none'
      wrap.style.marginLeft = `${layout.shiftX}px`
    }
    if (layout.scaled) {
      stage.classList.add('rt-table-scaled')
      stage.style.width = `${layout.stageWidth}px`
      stage.style.height = `${layout.stageHeight}px`
      table.style.width = `${input.naturalWidth}px`
      table.style.transform = `scale(${layout.scale})`
      table.style.transformOrigin = 'top left'
      if (layout.stageWidth <= layout.boxWidth) wrap.style.overflowX = 'hidden'
    }
    wrap.dataset.rtFitted = `${paneWidth}`
  }

  return entries.some(({ wrap, prevHeight }) => Math.abs(wrap.offsetHeight - prevHeight) > 0.5)
}
