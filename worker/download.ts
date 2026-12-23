const RELEASES = 'https://github.com/spreadpaper/SpreadPaper/releases'
const LATEST_DMG = `${RELEASES}/latest/download/SpreadPaper.dmg`

/**
 * Finds where a click on Download should go.
 *
 * A new release is public some minutes before its DMG is uploaded, and GitHub
 * answers 404 for the file in between. The release page still works then, with
 * the previous version one scroll down, so that is the way out for any answer
 * other than "here is the file".
 *
 * GitHub redirects twice: from `latest` to the release's own path, then to
 * storage. The second redirect only happens for a file that exists.
 *
 * @param request - Fetch implementation, passed in so a test can stand in for GitHub.
 * @returns The DMG's address, or the release page when there is no DMG to give.
 */
export async function downloadTarget(request: typeof fetch = fetch): Promise<string> {
  try {
    const latest = await request(LATEST_DMG, { method: 'HEAD', redirect: 'manual' })
    const file = latest.headers.get('location')
    if (!file) return RELEASES
    const stored = await request(file, { method: 'HEAD', redirect: 'manual' })
    return stored.status === 302 ? file : RELEASES
  } catch {
    return RELEASES
  }
}
