/**
 * Anonymous, cookieless page analytics through PostHog.
 *
 * Nothing is written to the visitor's browser: `cookieless_mode: 'always'`
 * sends every event under one shared ID, and PostHog derives a daily visitor
 * hash on its own side from the day, the user agent, the IP and the host, then
 * drops the IP. No cookie, no localStorage, so no consent banner.
 *
 * Requests go to `/ingest/` on this domain, which the Worker in
 * `worker/index.ts` forwards to PostHog, so a blocklist that names PostHog's
 * hosts does not hollow out the numbers.
 *
 * Only the production hostname reports. A dev server, a preview deploy and the
 * jsdom page test all run this file and send nothing.
 */

const PROJECT_TOKEN = 'phc_wV23L7Jrh5nEWjVoNA67CJEmTBgA7faiABC2VaZHNSw3'
const PRODUCTION_HOSTS = new Set(['spreadpaper.app', 'www.spreadpaper.app'])

type Properties = Record<string, string | number | boolean>
type Capture = (event: string, properties?: Properties) => void

/** Events raised before PostHog has loaded, sent once it has. */
const queue: Array<[string, Properties | undefined]> = []
let send: Capture = (event, properties) => {
  queue.push([event, properties])
}

/** Records one event. Safe to call before PostHog loads, and a no-op off production. */
export const track: Capture = (event, properties) => send(event, properties)

/**
 * Names the event a click on `link` stands for, or nothing for a link that is
 * not worth counting. Links can name their own event with `data-event`; the
 * rest are classified by where they go, so a new download button anywhere on
 * the site is counted without anyone remembering to tag it.
 */
export function classifyLink(link: HTMLAnchorElement, pageHost: string): [string, Properties] | null {
  const tagged = link.dataset.event
  const placement = link.closest<HTMLElement>('[data-section]')?.dataset.section ?? link.closest('section')?.id ?? 'page'
  if (tagged) return [tagged, { placement, ...extraProperties(link) }]

  let url: URL
  try {
    url = new URL(link.href)
  } catch {
    return null
  }
  if (url.host === pageHost || url.protocol === 'mailto:') return null

  if (url.host === 'github.com' && /\/releases(\/|$)/.test(url.pathname)) {
    return ['download_click', { placement, target: url.pathname.endsWith('.zip') ? 'zip' : url.pathname.endsWith('.dmg') ? 'dmg' : 'release_page' }]
  }
  if (url.host === 'github.com' && /^\/spreadpaper\/SpreadPaper\/?$/i.test(url.pathname)) {
    return ['github_click', { placement, star: link.matches('.cd-star, [data-star]') }]
  }
  return ['outbound_click', { placement, host: url.host, url: url.origin + url.pathname }]
}

/** `data-event-*` attributes become event properties, `data-event-format="zip"` as `format: 'zip'`. */
function extraProperties(link: HTMLElement): Properties {
  const props: Properties = {}
  for (const [key, value] of Object.entries(link.dataset)) {
    if (key.startsWith('event') && key !== 'event' && value !== undefined) {
      props[key.slice(5, 6).toLowerCase() + key.slice(6)] = value
    }
  }
  return props
}

/** Counts link clicks, and presses of buttons tagged `data-event`, through one listener on the document. */
function setupLinkTracking() {
  // A page's own script raises `cd:track` for what is not a click on a link, so
  // it need not import this file and pull it out of the shared bundle.
  document.addEventListener('cd:track', (event) => {
    const { event: name, properties } = (event as CustomEvent<{ event: string; properties?: Properties }>).detail
    track(name, properties)
  })
  document.addEventListener(
    'click',
    (event) => {
      const target = (event.target as Element | null)?.closest?.('a[href], button[data-event]')
      if (target instanceof HTMLButtonElement) {
        const placement = target.closest('section')?.id ?? 'page'
        track(target.dataset.event!, { placement, ...extraProperties(target) })
        return
      }
      if (!(target instanceof HTMLAnchorElement)) return
      const classified = classifyLink(target, location.host)
      if (classified) track(...classified)
    },
    { capture: true },
  )
}

/**
 * Marks a guide as read once three quarters of its article has scrolled past
 * the bottom of the viewport. Fires at most once per page view.
 */
function setupReadTracking() {
  if (!location.pathname.startsWith('/guides/') || location.pathname === '/guides/') return
  const article = document.querySelector('main') ?? document.body
  let sent = false
  const onScroll = () => {
    if (sent) return
    const rect = article.getBoundingClientRect()
    if (rect.height <= 0) return
    const seen = (window.innerHeight - rect.top) / rect.height
    if (seen >= 0.75) {
      sent = true
      track('guide_read', { guide: location.pathname })
      window.removeEventListener('scroll', onScroll)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
}

interface PostHogGlobal {
  capture?: (event: string, properties?: Properties) => void
  _i?: unknown[]
  __loaded?: boolean
}

/**
 * Loads PostHog after the page has settled, so it never competes with the hero
 * photograph. The library comes through the same proxy as the events, as a
 * plain script rather than a bundled import, which keeps it out of the page's
 * own bundle. It reads the init call queued in `window.posthog._i` and
 * replaces the stub with itself.
 */
function loadPostHog() {
  const w = window as unknown as { posthog?: PostHogGlobal }
  // Shaped like PostHog's own snippet: an empty call queue that also carries
  // the init arguments, which the library replays once it arrives.
  const stub = Object.assign([] as unknown[], { people: [] as unknown[] }) as unknown as PostHogGlobal
  stub._i = [
    [
      PROJECT_TOKEN,
      {
        api_host: '/ingest',
        ui_host: 'https://us.posthog.com',
        cookieless_mode: 'always',
        person_profiles: 'never',
        autocapture: false,
        capture_pageview: 'history_change',
        capture_pageleave: true,
        disable_session_recording: true,
        disable_surveys: true,
        advanced_disable_flags: true,
      },
      'posthog',
    ],
  ]
  w.posthog = stub
  const script = document.createElement('script')
  script.async = true
  script.crossOrigin = 'anonymous'
  script.src = '/ingest/static/array.js'
  script.addEventListener('load', () => {
    const posthog = w.posthog
    if (typeof posthog?.capture !== 'function') return
    send = (event, properties) => posthog.capture?.(event, properties)
    queue.splice(0).forEach(([event, properties]) => send(event, properties))
  })
  document.head.appendChild(script)
}

export function setupAnalytics() {
  if (!PRODUCTION_HOSTS.has(location.hostname)) {
    send = () => {}
    return
  }
  setupLinkTracking()
  setupReadTracking()
  if (document.readyState === 'complete') loadPostHog()
  else window.addEventListener('load', loadPostHog, { once: true })
}
