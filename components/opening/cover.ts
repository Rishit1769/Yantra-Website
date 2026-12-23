/**
 * Finds how far the glyph must grow to fill a viewport: the rectangle of solid
 * ink that needs the least enlargement to match it, for any aspect ratio.
 * Returns its centre in glyph units and the scale at which it covers the view.
 */
export function coverScale(path: string, width: number, height: number, viewWidth: number, viewHeight: number) {
  const unit = 4 // glyph units per sampled pixel
  const columns = Math.floor(width / unit)
  const rows = Math.floor(height / unit)
  const canvas = document.createElement('canvas')
  canvas.width = columns
  canvas.height = rows
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.scale(1 / unit, 1 / unit)
  context.fill(new Path2D(path))
  const pixels = context.getImageData(0, 0, columns, rows).data
  const ink = new Array<number>(columns + 1).fill(0)
  let best = { scale: Infinity, x: 0, y: 0 }

  // Largest rectangles under each row's histogram of consecutive ink pixels.
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < columns; i++) ink[i] = pixels[(row * columns + i) * 4 + 3] > 250 ? ink[i] + 1 : 0
    const open: number[] = []
    for (let i = 0; i <= columns; i++) {
      while (open.length && ink[open[open.length - 1]] >= ink[i]) {
        const tall = ink[open.pop()!]
        const left = open.length ? open[open.length - 1] + 1 : 0
        // One sample is shaved from each side to stay clear of soft edges.
        const w = (i - left - 2) * unit
        const h = (tall - 2) * unit
        if (w <= 0 || h <= 0) continue
        const scale = Math.max(viewWidth / w, viewHeight / h)
        if (scale < best.scale) best = { scale, x: (left + i) / 2 * unit, y: (row + 1 - tall / 2) * unit }
      }
      open.push(i)
    }
  }
  return { ...best, scale: best.scale * 1.02 }
}
