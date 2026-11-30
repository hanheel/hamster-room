import { marked } from 'marked';

import { CATEGORY_COUNTS, findPost, POSTS, topCategory, type Post } from './posts';
import { ROUTE_HASH, type Route } from './router';
import { renderThumbnail } from './thumbnail';

/** 문 열고 나가는 아이콘 (lucide door-open) */
const ROOM_BUTTON = `
  <a class="blog-exit" href="${ROUTE_HASH.room}" aria-label="방으로" title="방으로">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M13 4h3a2 2 0 0 1 2 2v14" />
      <path d="M2 20h3" />
      <path d="M13 20h9" />
      <path d="M10 12v.01" />
      <path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z" />
    </svg>
  </a>`;

/**
 * 본문 이미지 경로(/posts/...)에 배포 base 경로를 붙임
 * - md에는 /posts/... 로 적고, GitHub Pages(/hamster-room/) 같은 하위 경로 배포에서도 깨지지 않게 함
 */
const withBasePath = (html: string) => html.replaceAll('src="/posts/', `src="${import.meta.env.BASE_URL}posts/`);

const formatDate = (date: string) => date.replaceAll('-', '.');

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function renderCategoryTabs(selected: string | null): string {
  const tab = (label: string, count: number, href: string, isActive: boolean) =>
    `<a class="category-tab${isActive ? ' active' : ''}" href="${href}">${escapeHtml(label)}<sup>${count}</sup></a>`;
  return `
    <nav class="category-tabs" aria-label="카테고리">
      ${tab('전체', POSTS.length, ROUTE_HASH.list, !selected)}
      ${CATEGORY_COUNTS.map(([category, count]) => tab(category, count, ROUTE_HASH.category(category), category === selected)).join('')}
    </nav>`;
}

function renderList(category: string | null): string {
  const posts = category ? POSTS.filter((post) => topCategory(post.category) === category) : POSTS;
  const items = posts.map(
    (post) => `
      <li>
        <a class="post-item" href="${ROUTE_HASH.post(post.slug)}">
          <div class="post-text">
            <time class="post-date">${formatDate(post.date)}</time>
            <h2 class="post-title">${escapeHtml(post.title)}</h2>
            <p class="post-summary">${escapeHtml(post.summary)}</p>
          </div>
          ${renderThumbnail(post)}
        </a>
      </li>`,
  ).join('');
  return `
    <header class="blog-bar">
      <span class="blog-count">${posts.length}개의 글</span>
      ${ROOM_BUTTON}
    </header>
    ${renderCategoryTabs(category)}
    <ul class="post-list">${items}</ul>`;
}

function renderPost(post: Post): string {
  const meta = [formatDate(post.date), post.category].filter(Boolean).map(escapeHtml).join(' · ');
  const tags = post.tags.map((tag) => `<span class="post-tag">#${escapeHtml(tag)}</span>`).join('');
  const source = post.source
    ? `<a class="post-source" href="${escapeHtml(post.source)}" target="_blank" rel="noopener">티스토리 원문 ↗</a>`
    : '';
  return `
    <header class="blog-bar">
      <a class="blog-back" href="${ROUTE_HASH.list}">← 목록</a>
      ${ROOM_BUTTON}
    </header>
    <article class="post">
      <p class="post-meta">${meta}</p>
      <h1 class="post-heading">${escapeHtml(post.title)}</h1>
      <div class="post-body">${withBasePath(marked.parse(post.body, { async: false }))}</div>
      <footer class="post-footer">
        <div class="post-tags">${tags}</div>
        ${source}
      </footer>
    </article>`;
}

function renderNotFound(): string {
  return `
    <header class="blog-bar">
      <a class="blog-back" href="${ROUTE_HASH.list}">← 목록</a>
      ${ROOM_BUTTON}
    </header>
    <p class="post-empty">글을 찾을 수 없음</p>`;
}

/** 블로그 영역(목록·본문)을 라우트에 맞게 다시 그림 */
export function renderBlog(container: HTMLElement, route: Route): void {
  if (route.view === 'room') return;
  if (route.view === 'list') {
    container.innerHTML = renderList(route.category);
  } else {
    const post = findPost(route.slug);
    container.innerHTML = post ? renderPost(post) : renderNotFound();
  }
  container.scrollTop = 0;
}
