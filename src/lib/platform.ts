export type Platform = 'linux' | 'windows' | 'macos' | 'mobile';

export function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'linux';
  const ua = navigator.userAgent;
  // iPadOS reports a desktop Mac user agent, so touch points tell the two apart.
  const isIpad = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  if (isIpad || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return 'mobile';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macos';
  return 'linux';
}
