// Only the official embed player is used. Videos are never downloaded or cached.
const ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function parseYouTubeId(input: string): string | null {
  const s = (input || '').trim();
  if (ID_RE.test(s)) return s;
  try {
    const u = new URL(s.startsWith('http') ? s : `https://${s}`);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') {
      const id = u.pathname.slice(1).split('/')[0];
      return ID_RE.test(id) ? id : null;
    }
    if (/^(youtube|youtube-nocookie)\.com$/.test(host)) {
      const v = u.searchParams.get('v');
      if (v && ID_RE.test(v)) return v;
      const m = u.pathname.match(/\/(embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
      if (m) return m[2];
    }
  } catch {
    // not a URL
  }
  return null;
}

export const embedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&modestbranding=1`;
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Checks the video exists and allows embedding (oEmbed returns 401/403/404 otherwise). */
export async function checkEmbeddable(id: string): Promise<'ok' | 'blocked' | 'unknown'> {
  try {
    const r = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(id))}`,
    );
    if (r.ok) return 'ok';
    if ([401, 403, 404].includes(r.status)) return 'blocked';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}
