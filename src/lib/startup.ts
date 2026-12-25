import { docSearchConfig, docTopics, topicPath } from '../config/documentation';

/** The part of an address the first render depends on. */
export type Address = Pick<Location, 'pathname' | 'search' | 'hash'>;

/** The path of the router: without the path the site is served under. */
function routerPath(pathname: string, base: string): string {
  return pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : pathname;
}

/**
 * Topics of the documentation used to be a part of one page, `/documentation#blocklists`. Gives the
 * address such a link opens now, or `undefined` for any other address.
 */
export function movedTopic({ pathname, hash }: Address, base: string): string | undefined {
  if (routerPath(pathname, base).replace(/\/$/, '') !== '/documentation') return undefined;
  const topic = docTopics.find(({ id }) => `#${id}` === hash);
  return topic && `${base.replace(/\/$/, '')}${topicPath(topic.id)}`;
}

/**
 * Whether the static HTML in `root` is that of the address, so React can take it over. It is not on the
 * 404 page, which stands in for any address, for the results of a search, or without static HTML.
 */
export function hasStaticPage(root: HTMLElement, { pathname, search }: Address, base: string): boolean {
  return (
    root.dataset.page === routerPath(pathname, base) && !new URLSearchParams(search).has(docSearchConfig.queryParam)
  );
}
