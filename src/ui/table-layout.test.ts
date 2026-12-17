import { assert, test } from 'orca/testing'
import { computeTableLayout } from './table-layout'

test('narrow table stays inside the document column at 1:1 scale', () => {
  const r = computeTableLayout({
    naturalWidth: 420,
    naturalHeight: 180,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: null,
    explicitScale: null
  })
  assert.equal(r.breakout, false)
  assert.equal(r.scaled, false)
  assert.equal(r.scale, 1)
  assert.equal(r.shiftX, 0)
  assert.equal(r.boxWidth, 696)
})

test('wide plain table expands into pane margins before scrolling', () => {
  const fitsPane = computeTableLayout({
    naturalWidth: 1050,
    naturalHeight: 300,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: null,
    explicitScale: null
  })
  assert.equal(fitsPane.breakout, true)
  assert.equal(fitsPane.scaled, false)
  assert.equal(fitsPane.boxWidth, 1050)
  assert.equal(fitsPane.shiftX, Math.round((1440 - 1050) / 2 - 372))
  assert.ok(372 + fitsPane.shiftX >= 24)
  assert.ok(372 + fitsPane.shiftX + fitsPane.boxWidth <= 1440 - 24)

  const widerThanPane = computeTableLayout({
    naturalWidth: 1800,
    naturalHeight: 400,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: null,
    explicitScale: null
  })
  assert.equal(widerThanPane.breakout, true)
  assert.equal(widerThanPane.scaled, false)
  assert.equal(widerThanPane.boxWidth, 1392)
  assert.equal(372 + widerThanPane.shiftX, 24)
})

test('12-column resizebox table expands to pane width and scales down to fit completely', () => {
  const widePane = computeTableLayout({
    naturalWidth: 1650,
    naturalHeight: 620,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: 100,
    explicitScale: null
  })
  assert.equal(widePane.breakout, true)
  assert.equal(widePane.scaled, true)
  assert.equal(widePane.boxWidth, 1392)
  assert.equal(widePane.stageWidth, 1392)
  assert.ok(widePane.scale > 0.84 && widePane.scale < 0.85)
  assert.equal(widePane.stageHeight, Math.ceil(620 * widePane.scale))
  assert.equal(372 + widePane.shiftX, 24)

  // Narrow split preview pane: reclaims side padding and still fits all 12 columns.
  const splitPane = computeTableLayout({
    naturalWidth: 1650,
    naturalHeight: 620,
    columnWidth: 616,
    columnLeft: 52,
    paneWidth: 720,
    fitPercent: 100,
    explicitScale: null
  })
  assert.equal(splitPane.breakout, true)
  assert.equal(splitPane.scaled, true)
  assert.equal(splitPane.boxWidth, 684)
  assert.equal(splitPane.stageWidth, 684)
  assert.ok(52 + splitPane.shiftX >= 18)
  assert.ok(52 + splitPane.shiftX + splitPane.boxWidth <= 720 - 18)
})

test('resizebox with fractional width respects target percentage and never enlarges narrow tables', () => {
  const narrow = computeTableLayout({
    naturalWidth: 300,
    naturalHeight: 120,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: 100,
    explicitScale: null
  })
  assert.equal(narrow.breakout, false)
  assert.equal(narrow.scaled, false)
  assert.equal(narrow.scale, 1)

  const eighty = computeTableLayout({
    naturalWidth: 1600,
    naturalHeight: 400,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: 80,
    explicitScale: null
  })
  const expectedTarget = Math.floor(1392 * 0.8)
  assert.equal(eighty.breakout, true)
  assert.equal(eighty.scaled, true)
  assert.equal(eighty.boxWidth, expectedTarget)
  assert.equal(eighty.stageWidth, expectedTarget)
})

test('scalebox applies explicit scale and shrinks further when still wider than the pane', () => {
  const fits = computeTableLayout({
    naturalWidth: 800,
    naturalHeight: 200,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: null,
    explicitScale: 0.75
  })
  assert.equal(fits.breakout, false)
  assert.equal(fits.scaled, true)
  assert.equal(fits.scale, 0.75)
  assert.equal(fits.stageWidth, 600)
  assert.equal(fits.stageHeight, 150)

  const overflows = computeTableLayout({
    naturalWidth: 2000,
    naturalHeight: 400,
    columnWidth: 696,
    columnLeft: 372,
    paneWidth: 1440,
    fitPercent: null,
    explicitScale: 0.9
  })
  assert.equal(overflows.breakout, true)
  assert.equal(overflows.scaled, true)
  assert.equal(overflows.boxWidth, 1392)
  assert.equal(overflows.stageWidth, 1392)
  assert.ok(overflows.scale < 0.7)
})

test('ultra-wide tables clamp at the minimum scale floor', () => {
  const huge = computeTableLayout({
    naturalWidth: 8000,
    naturalHeight: 400,
    columnWidth: 600,
    columnLeft: 60,
    paneWidth: 720,
    fitPercent: 100,
    explicitScale: null
  })
  assert.equal(huge.scaled, true)
  assert.equal(huge.scale, 0.25)
  assert.equal(huge.stageWidth, 2000)
  assert.equal(huge.stageHeight, 100)
  assert.equal(huge.boxWidth, 684)
})
