/** One shipped version of the app, as the changelog page lists it. */
export type ReleaseNote = {
  version: string
  /** ISO date, `2026-09-14`. */
  date: string
  url: string
  /** Sections in the order release-please writes them, such as Features and Bug Fixes. */
  sections: { title: string; items: string[] }[]
}

let cached: ReleaseNote[] | undefined

/**
 * Turns one release-please bullet into plain text: drops the trailing issue and
 * commit links, keeps the words. The page renders text, never the body's HTML.
 */
export function cleanItem(line: string): string {
  return line
    .replace(/^\*\s+/, '')
    .replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim()
    .replace(/^./, (first) => first.toUpperCase())
}

/** release-please's headings, renamed to what each section means for someone using the app. */
const SECTION_NAMES: Record<string, string> = {
  Features: 'New',
  'Bug Fixes': 'Fixed',
  'Performance Improvements': 'Faster',
}

/** Reads the `### Title` sections and their `* item` bullets out of a release body. */
export function parseBody(body: string): ReleaseNote['sections'] {
  const sections: ReleaseNote['sections'] = []
  for (const line of body.split('\n')) {
    const heading = /^###\s+(.+)$/.exec(line)
    if (heading) {
      const title = heading[1].trim()
      sections.push({ title: SECTION_NAMES[title] ?? title, items: [] })
    } else if (/^\*\s+/.test(line) && sections.length) {
      sections[sections.length - 1].items.push(cleanItem(line))
    }
  }
  // Chores are release plumbing, not something a user of the app can see.
  return sections.filter((s) => s.items.length && !/chore/i.test(s.title))
}

/**
 * Every published release, newest first, read once per build. An unreachable
 * API gives an empty list, and the page then points at GitHub instead of
 * failing the build.
 */
export async function releaseNotes(): Promise<ReleaseNote[]> {
  if (cached) return cached
  cached = []
  try {
    const res = await fetch('https://api.github.com/repos/spreadpaper/SpreadPaper/releases?per_page=100', {
      headers: { accept: 'application/vnd.github+json', 'user-agent': 'spreadpaper-site' },
    })
    if (!res.ok) return cached
    const releases = (await res.json()) as {
      tag_name?: string
      published_at?: string
      html_url?: string
      body?: string
      draft?: boolean
      prerelease?: boolean
    }[]
    cached = releases
      .filter((r) => !r.draft && !r.prerelease && r.tag_name && r.published_at)
      .map((r) => ({
        version: r.tag_name!.replace(/^v/, ''),
        date: r.published_at!.slice(0, 10),
        url: r.html_url ?? '',
        sections: parseBody(r.body ?? ''),
      }))
  } catch {
    // Offline or rate limited: the page falls back to a link.
  }
  return cached
}
