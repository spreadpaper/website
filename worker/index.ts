import { downloadTarget } from './download.ts'
import { photos, type PhotosEnv } from './photos.ts'

/**
 * Forwards `/ingest/*` to PostHog's US cloud, so the site's analytics travel
 * as first-party requests. The Mac app posts its usage counts to
 * `/ingest/i/v0/e/` too, and copies already installed keep that address for
 * good: never move or drop it. Everything else is a static asset that Cloudflare
 * serves before this script runs: `run_worker_first` in `wrangler.jsonc` sends
 * only `/ingest/*`, the download and `/api/*` here, so page views of the site itself
 * never invoke it.
 *
 * `/download/SpreadPaper.dmg` redirects to the newest DMG on GitHub.
 * `/api/photos/*` is the Mac app's photo search, see `photos.ts`.
 *
 * Cloudflare adds `CF-Connecting-IP`; it is passed on as `X-Forwarded-For` so
 * PostHog can derive its daily cookieless hash and country, then drop the IP
 * (the project has IP anonymisation on).
 */

const API_HOST = 'us.i.posthog.com'
const ASSET_HOST = 'us-assets.i.posthog.com'

interface Env extends PhotosEnv {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/download/SpreadPaper.dmg') {
      return new Response(null, {
        status: 302,
        headers: { location: await downloadTarget(), 'cache-control': 'no-store' },
      })
    }
    if (url.pathname.startsWith('/api/photos/')) {
      return photos(request, env, (caches as unknown as { default: Cache }).default)
    }
    if (!url.pathname.startsWith('/ingest/')) return env.ASSETS.fetch(request)

    const path = url.pathname.slice('/ingest'.length)
    const host = path.startsWith('/static/') ? ASSET_HOST : API_HOST
    const upstream = new URL(path + url.search, `https://${host}`)

    const headers = new Headers(request.headers)
    headers.delete('cookie')
    headers.set('host', host)
    const ip = request.headers.get('cf-connecting-ip')
    if (ip) headers.set('x-forwarded-for', ip)

    return fetch(upstream, {
      method: request.method,
      headers,
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
      redirect: 'follow',
    })
  },
}
