export type Route = { view: 'room' } | { view: 'list' } | { view: 'post'; slug: string };

/**
 * 해시 기반 라우팅
 * - #/blog, #/blog/<slug>
 * - 정적 호스팅에서 서버 설정 없이 새로고침·뒤로가기·링크 공유가 동작함
 */
export function parseRoute(hash: string = window.location.hash): Route {
  const path = decodeURIComponent(hash.replace(/^#/, ''));
  const [, section, slug] = path.split('/');
  if (section !== 'blog') return { view: 'room' };
  return slug ? { view: 'post', slug } : { view: 'list' };
}

export const ROUTE_HASH = {
  room: '#/',
  list: '#/blog',
  post: (slug: string) => `#/blog/${encodeURIComponent(slug)}`,
} as const;

export function navigate(hash: string): void {
  if (window.location.hash !== hash) window.location.hash = hash;
}

export function onRouteChange(listener: (route: Route) => void): void {
  window.addEventListener('hashchange', () => listener(parseRoute()));
}
