/**
 * Searches Unsplash for the Mac app, which cannot hold the API key itself: the
 * app is open source, so a key inside it is public.
 *
 * `GET /api/photos/search?q=<words>&page=<n>` returns one page of landscape
 * photos. Without words it returns Unsplash's own wallpaper topic.
 * `POST /api/photos/used?location=<url>` reports that someone took a photo, which
 * Unsplash requires and photographers see as a download.
 *
 * Only these calls count towards the hourly limit. The app loads the pictures
 * from Unsplash directly, as their guidelines ask.
 */

const API = 'https://api.unsplash.com'
const PAGE_SIZE = 30
const LAST_PAGE = 20

/** Seconds a page of results is served without asking Unsplash. */
const FRESH = 86_400
/** Seconds a page is kept as the answer for when Unsplash refuses. */
const KEPT = 30 * 86_400

export interface PhotosEnv {
  UNSPLASH_ACCESS_KEY?: string
  PHOTO_LIMIT?: { limit: (options: { key: string }) => Promise<{ success: boolean }> }
}

/** The parts of Cloudflare's cache this uses, so a test can stand in for it. */
interface PhotoCache {
  match: (key: string) => Promise<Response | undefined>
  put: (key: string, response: Response) => Promise<void>
}

export interface Photo {
  id: string
  title: string
  author: string
  authorURL: string
  pageURL: string
  /** Address the app adds a width to. Its query string has to stay. */
  imageURL: string
  downloadLocation: string
  width: number
  height: number
}

/** A photo as Unsplash returns it, as far as it is read here. */
interface UnsplashPhoto {
  id: string
  width: number
  height: number
  description: string | null
  alt_description: string | null
  urls: { raw: string }
  links: { html: string; download_location: string }
  user: { name: string; links: { html: string } }
}

/** Answers `/api/photos/*`. */
export async function photos(
  request: Request,
  env: PhotosEnv,
  cache: PhotoCache,
  upstream: typeof fetch = fetch,
  now: number = Date.now(),
): Promise<Response> {
  const url = new URL(request.url)
  const key = env.UNSPLASH_ACCESS_KEY
  if (!key) return failure(503)

  const visitor = request.headers.get('cf-connecting-ip') ?? 'unknown'
  if (env.PHOTO_LIMIT && !(await env.PHOTO_LIMIT.limit({ key: visitor })).success) return failure(429, 60)

  const headers = { authorization: `Client-ID ${key}`, 'accept-version': 'v1' }

  if (url.pathname === '/api/photos/used' && request.method === 'POST') {
    const location = downloadLocation(url.searchParams.get('location'))
    if (!location) return failure(400)
    const reply = await upstream(location, { headers })
    return reply.ok ? new Response(null, { status: 204 }) : failure(502)
  }

  if (url.pathname !== '/api/photos/search' || request.method !== 'GET') return failure(404)

  const words = (url.searchParams.get('q') ?? '').toLowerCase().split(/\s+/).filter(Boolean).join(' ').slice(0, 80)
  const page = Number(url.searchParams.get('page') ?? 1)
  if (!Number.isInteger(page) || page < 1 || page > LAST_PAGE) return failure(400)

  // One spelling of the address per search, so everyone shares the same entry.
  const entry = `https://spreadpaper.app/api/photos/search?${new URLSearchParams({ q: words, page: String(page) })}`
  const kept = await cache.match(entry)
  const age = kept ? (now - Number(kept.headers.get('x-fetched-at'))) / 1000 : Infinity
  if (kept && age < FRESH) return answer(await kept.text())

  const reply = await upstream(searchAddress(words, page), { headers }).catch(() => undefined)
  if (!reply?.ok) {
    // Last week's photos beat an apology.
    if (kept) return answer(await kept.text())
    // Unsplash answers 403 once the hour's requests are used up.
    return reply?.status === 403 || reply?.status === 429 ? failure(429, secondsToNextHour(now)) : failure(502)
  }

  const body = JSON.stringify(results(await reply.json(), page))
  await cache.put(entry, new Response(body, {
    headers: { 'cache-control': `public, max-age=${KEPT}`, 'x-fetched-at': String(now) },
  }))
  return answer(body)
}

function searchAddress(words: string, page: number): string {
  const parameters = new URLSearchParams({
    page: String(page), per_page: String(PAGE_SIZE), orientation: 'landscape',
  })
  if (!words) return `${API}/topics/wallpapers/photos?${parameters}`
  parameters.set('query', words)
  parameters.set('content_filter', 'high')
  return `${API}/search/photos?${parameters}`
}

/** A topic replies with a list, a search with a list in `results` and the number of pages. */
function results(reply: UnsplashPhoto[] | { results: UnsplashPhoto[]; total_pages: number }, page: number) {
  const list = Array.isArray(reply) ? reply : reply.results
  const more = Array.isArray(reply) ? reply.length === PAGE_SIZE : page < reply.total_pages
  return { photos: list.map(photo), next: more && page < LAST_PAGE ? page + 1 : null }
}

function photo(from: UnsplashPhoto): Photo {
  return {
    id: from.id,
    title: from.description || from.alt_description || 'Untitled',
    author: from.user.name,
    authorURL: from.user.links.html,
    pageURL: from.links.html,
    imageURL: from.urls.raw,
    downloadLocation: from.links.download_location,
    width: from.width,
    height: from.height,
  }
}

/** The address, if it is one Unsplash gives out for reporting a download. The key goes to no other. */
function downloadLocation(text: string | null): string | null {
  if (!text || !URL.canParse(text)) return null
  const url = new URL(text)
  return url.origin === API && /^\/photos\/[\w-]+\/download$/.test(url.pathname) ? url.href : null
}

function secondsToNextHour(now: number): number {
  return 3600 - (Math.floor(now / 1000) % 3600)
}

function answer(body: string): Response {
  return new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' } })
}

function failure(status: number, retryAfter?: number): Response {
  return new Response(null, {
    status,
    headers: { 'cache-control': 'no-store', ...(retryAfter ? { 'retry-after': String(retryAfter) } : {}) },
  })
}
