/**
 * The arithmetic behind the wallpaper splitter: which part of one picture each
 * screen shows.
 *
 * Screens are laid out in millimetres rather than pixels. A 27-inch 1440p
 * monitor and a 14-inch laptop have pixels of different sizes, so a layout in
 * pixels draws the same tree at two heights on the desk. Measured on the
 * glass, a line that leaves one screen enters the next where the eye expects.
 */

/** One screen as the reader describes it. */
export type Screen = {
  /** Native pixels, landscape. */
  pixelsW: number
  pixelsH: number
  /** Diagonal in inches. */
  inches: number
  /** On its end, so width and height swap. */
  portrait: boolean
}

export type SplitArrangement = 'row' | 'stack'
/** Which edges line up: tops, middles or bottoms in a row, and left, centre or right in a stack. */
export type Align = 'start' | 'middle' | 'end'

/** A screen on the desk. Millimetres, except `pixelsW` and `pixelsH`, the size of its file. */
export type Placed = { x: number; y: number; w: number; h: number; pixelsW: number; pixelsH: number }

export type Desk = { screens: Placed[]; w: number; h: number }

/** A rectangle of the source picture, in its pixels. */
export type Crop = { x: number; y: number; w: number; h: number }

/** Where the reader has put the picture. `x` and `y` run 0 to 1 over whatever room is left to move. */
export type View = { zoom: number; x: number; y: number }

const MM_PER_INCH = 25.4

export type SizeField = 'pixelsW' | 'pixelsH' | 'inches'

const SIZE_FIELDS: SizeField[] = ['pixelsW', 'pixelsH', 'inches']

/** Every size still to fill in, in the order the fields stand on the page. */
export const missingSizes = (screens: Screen[]): { index: number; field: SizeField }[] =>
  screens.flatMap((s, index) =>
    SIZE_FIELDS.filter((field) => !(Number.isFinite(s[field]) && s[field] > 0)).map((field) => ({ index, field })),
  )

/**
 * Puts the screens on a desk with `gap` millimetres between each pair.
 *
 * @returns null when a screen has no usable size, or there are none.
 */
export function layoutDesk(screens: Screen[], arrangement: SplitArrangement = 'row', align: Align = 'middle', gap = 0): Desk | null {
  if (!screens.length || missingSizes(screens).length) return null
  const space = Number.isFinite(gap) && gap > 0 ? gap : 0

  const sized = screens.map((s) => {
    const mm = (s.inches * MM_PER_INCH) / Math.hypot(s.pixelsW, s.pixelsH)
    const [pixelsW, pixelsH] = s.portrait ? [s.pixelsH, s.pixelsW] : [s.pixelsW, s.pixelsH]
    return { w: pixelsW * mm, h: pixelsH * mm, pixelsW, pixelsH }
  })

  const row = arrangement === 'row'
  const across = Math.max(...sized.map((s) => (row ? s.h : s.w)))
  const share = { start: 0, middle: 0.5, end: 1 }[align]

  let along = 0
  const placed = sized.map((s) => {
    const offset = (across - (row ? s.h : s.w)) * share
    const at = row ? { x: along, y: offset } : { x: offset, y: along }
    along += (row ? s.w : s.h) + space
    return { ...s, ...at }
  })
  along -= space

  return { screens: placed, w: row ? along : across, h: row ? across : along }
}

/** Source pixels per millimetre with the picture covering the whole desk at `zoom`. */
const density = (desk: Desk, imageW: number, imageH: number, zoom: number) =>
  Math.min(imageW / desk.w, imageH / desk.h) / Math.max(1, zoom)

/** The part of the picture the whole desk covers. It never reaches past the picture's edge. */
export function deskCrop(desk: Desk, imageW: number, imageH: number, view: View): Crop {
  const scale = density(desk, imageW, imageH, view.zoom)
  const w = desk.w * scale
  const h = desk.h * scale
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  return { x: (imageW - w) * clamp(view.x), y: (imageH - h) * clamp(view.y), w, h }
}

/** The part of the picture each screen shows, in the order the screens were given. */
export function splitCrops(desk: Desk, imageW: number, imageH: number, view: View): Crop[] {
  const all = deskCrop(desk, imageW, imageH, view)
  const scale = all.w / desk.w
  return desk.screens.map((s) => ({ x: all.x + s.x * scale, y: all.y + s.y * scale, w: s.w * scale, h: s.h * scale }))
}

/** How far the picture is stretched on the screen that stretches it most. 1 or less is sharp everywhere. */
export function stretch(desk: Desk, crops: Crop[]): number {
  return Math.max(...desk.screens.map((s, i) => s.pixelsW / crops[i].w))
}

let crcTable: Uint32Array | undefined
function crc32(bytes: Uint8Array): number {
  crcTable ??= Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c
  })
  let crc = 0xffffffff
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

/**
 * Packs files into a ZIP without compressing them, which PNGs would not gain
 * from anyway. Names must be plain ASCII.
 */
export function zipFiles(files: { name: string; bytes: Uint8Array }[]): Uint8Array<ArrayBuffer> {
  const DOS_DATE = (1 << 5) | 1 // 1 January 1980, the earliest date the format holds.
  const names = files.map((f) => new TextEncoder().encode(f.name))
  const size = files.reduce((sum, f, i) => sum + 30 + 46 + names[i].length * 2 + f.bytes.length, 22)
  const out = new Uint8Array(size)
  const view = new DataView(out.buffer)
  const offsets: number[] = []
  const crcs = files.map((f) => crc32(f.bytes))
  let at = 0

  // The run of fields the local and the central header share, version to extra length.
  const shared = (i: number) => {
    view.setUint16(at, 20, true)
    view.setUint16(at + 8, DOS_DATE, true)
    view.setUint32(at + 10, crcs[i], true)
    view.setUint32(at + 14, files[i].bytes.length, true)
    view.setUint32(at + 18, files[i].bytes.length, true)
    view.setUint16(at + 22, names[i].length, true)
    at += 26
  }

  files.forEach((f, i) => {
    offsets.push(at)
    view.setUint32(at, 0x04034b50, true)
    at += 4
    shared(i)
    out.set(names[i], at)
    out.set(f.bytes, at + names[i].length)
    at += names[i].length + f.bytes.length
  })

  const directory = at
  files.forEach((_, i) => {
    view.setUint32(at, 0x02014b50, true)
    view.setUint16(at + 4, 20, true)
    at += 6
    shared(i)
    view.setUint32(at + 10, offsets[i], true)
    at += 14
    out.set(names[i], at)
    at += names[i].length
  })

  view.setUint32(at, 0x06054b50, true)
  view.setUint16(at + 8, files.length, true)
  view.setUint16(at + 10, files.length, true)
  view.setUint32(at + 12, at - directory, true)
  view.setUint32(at + 16, directory, true)
  return out
}
