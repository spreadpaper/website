/**
 * The arithmetic behind the wallpaper size calculator: how many pixels one
 * image needs to cover a row (or a stack) of displays at full sharpness.
 *
 * macOS lays displays out in points, not pixels. A Retina screen draws two
 * pixels per point, a plain 1440p monitor one. A spanning app maps the image
 * across the point layout, so the image needs as many pixels per point as the
 * densest display has, across the whole layout. Summing native widths only
 * works when every display has the same density, and undersizes a mixed desk.
 */

/** One display as the calculator knows it. */
export type DisplaySpec = {
  /** Native pixels, landscape. */
  pixelsW: number
  pixelsH: number
  /** The "looks like" size from System Settings > Displays, landscape. */
  pointsW: number
  pointsH: number
  /** On its end, so width and height swap. */
  portrait: boolean
}

export type Arrangement = 'row' | 'stack'

export type WallpaperSize = {
  width: number
  height: number
  /** Width over height, for matching the ratio filters wallpaper sites offer. */
  ratio: number
  /** Pixels per point on the densest display: 2 when any screen is Retina. */
  scale: number
}

/** A model the calculator offers, with the "looks like" size macOS picks by default. */
export type DisplayPreset = {
  id: string
  name: string
  /** The heading it sits under in the menu. */
  group: 'Monitors' | 'Ultrawide monitors' | 'Apple displays' | 'MacBooks'
  pixelsW: number
  pixelsH: number
  pointsW: number
  pointsH: number
  /** Screen diagonal, which the splitter uses to keep a line level across unlike screens. */
  inches: number
}

/**
 * Defaults for the common screens. The point sizes are macOS's default
 * scaling, which people change, so the calculator lets every number be edited.
 */
export const PRESETS: DisplayPreset[] = [
  { id: 'fhd24', group: 'Monitors', name: '24-inch 1080p monitor', pixelsW: 1920, pixelsH: 1080, pointsW: 1920, pointsH: 1080, inches: 24 },
  { id: 'qhd27', group: 'Monitors', name: '27-inch 1440p monitor', pixelsW: 2560, pixelsH: 1440, pointsW: 2560, pointsH: 1440, inches: 27 },
  { id: 'uhd27', group: 'Monitors', name: '27-inch 4K monitor', pixelsW: 3840, pixelsH: 2160, pointsW: 1920, pointsH: 1080, inches: 27 },
  { id: 'uhd32', group: 'Monitors', name: '32-inch 4K monitor', pixelsW: 3840, pixelsH: 2160, pointsW: 2560, pointsH: 1440, inches: 32 },
  { id: 'uw34', group: 'Ultrawide monitors', name: '34-inch ultrawide (3440\u00a0×\u00a01440)', pixelsW: 3440, pixelsH: 1440, pointsW: 3440, pointsH: 1440, inches: 34 },
  { id: 'suw49', group: 'Ultrawide monitors', name: '49-inch super ultrawide (5120\u00a0×\u00a01440)', pixelsW: 5120, pixelsH: 1440, pointsW: 5120, pointsH: 1440, inches: 49 },
  { id: 'studio', group: 'Apple displays', name: 'Apple Studio Display (5K)', pixelsW: 5120, pixelsH: 2880, pointsW: 2560, pointsH: 1440, inches: 27 },
  { id: 'xdr', group: 'Apple displays', name: 'Apple Pro Display XDR (6K)', pixelsW: 6016, pixelsH: 3384, pointsW: 3008, pointsH: 1692, inches: 32 },
  { id: 'air13', group: 'MacBooks', name: 'MacBook Air 13-inch', pixelsW: 2560, pixelsH: 1664, pointsW: 1470, pointsH: 956, inches: 13.6 },
  { id: 'mbp14', group: 'MacBooks', name: 'MacBook Pro 14-inch', pixelsW: 3024, pixelsH: 1964, pointsW: 1512, pointsH: 982, inches: 14.2 },
  { id: 'mbp16', group: 'MacBooks', name: 'MacBook Pro 16-inch', pixelsW: 3456, pixelsH: 2234, pointsW: 1728, pointsH: 1117, inches: 16.2 },
]

/** A display as it stands on the desk, portrait already applied. */
function oriented(d: DisplaySpec) {
  return d.portrait
    ? { pw: d.pixelsH, ph: d.pixelsW, lw: d.pointsH, lh: d.pointsW }
    : { pw: d.pixelsW, ph: d.pixelsH, lw: d.pointsW, lh: d.pointsH }
}

/**
 * The smallest image that covers every display at its native sharpness.
 *
 * Displays in a row are taken as centred on each other, and a stack as one
 * above the other. Bezel compensation adds a little on top, so treat the
 * answer as a minimum.
 *
 * @returns Whole pixels, rounded up, or null for an empty or invalid list.
 */
export function wallpaperSize(displays: DisplaySpec[], arrangement: Arrangement = 'row'): WallpaperSize | null {
  const valid = displays.filter((d) => [d.pixelsW, d.pixelsH, d.pointsW, d.pointsH].every((n) => Number.isFinite(n) && n > 0))
  if (!valid.length) return null

  const placed = valid.map(oriented)
  const scale = Math.max(...placed.map((d) => Math.max(d.pw / d.lw, d.ph / d.lh)))

  const pointsW = arrangement === 'row' ? placed.reduce((sum, d) => sum + d.lw, 0) : Math.max(...placed.map((d) => d.lw))
  const pointsH = arrangement === 'row' ? Math.max(...placed.map((d) => d.lh)) : placed.reduce((sum, d) => sum + d.lh, 0)

  const width = Math.ceil(pointsW * scale)
  const height = Math.ceil(pointsH * scale)
  return { width, height, ratio: width / height, scale }
}

/** Width over height written the way wallpaper sites label it: 32:9, 21:9, 16:9, or 2.67:1 when nothing common fits. */
export function ratioLabel(ratio: number): string {
  const common: [string, number][] = [
    ['48:9', 48 / 9],
    ['32:9', 32 / 9],
    ['21:9', 64 / 27],
    ['16:9', 16 / 9],
    ['16:10', 16 / 10],
    ['3:2', 3 / 2],
    ['4:3', 4 / 3],
    ['9:16', 9 / 16],
  ]
  const match = common.find(([, value]) => Math.abs(value - ratio) / value < 0.02)
  return match ? match[0] : `${ratio.toFixed(2)}:1`
}

/**
 * A Wikimedia Commons search for photographs at least this big. Every file
 * there states its licence. `filew:>N` means N or more, not strictly more.
 */
export function imageSearchUrl({ width, height, ratio }: WallpaperSize): string {
  const subject = ratio >= 2 ? 'panorama' : 'landscape'
  const query = new URLSearchParams({ search: `${subject} filew:>${width} fileh:>${height}`, ns6: '1' })
  return `https://commons.wikimedia.org/w/index.php?${query}`
}
