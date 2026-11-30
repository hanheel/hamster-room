import type { Post } from './posts';

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const ARROW = `<svg class="thumb-arrow" viewBox="0 0 44 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 16h40M30 4l12 12-12 12" /></svg>`;

/** 제목에서 highlight 부분만 형광펜(mark)으로 감쌈 */
function highlightTitle(title: string, highlight: string): string {
  const index = highlight ? title.indexOf(highlight) : -1;
  if (index === -1) return escapeHtml(title);
  return [
    escapeHtml(title.slice(0, index)),
    `<mark>${escapeHtml(highlight)}</mark>`,
    escapeHtml(title.slice(index + highlight.length)),
  ].join('');
}

/**
 * 글 썸네일. 이미지 파일 없이 frontmatter 값으로 그림
 * - 크기는 부모 폭에 맞춰 container query 단위(cqw)로 비례
 */
export function renderThumbnail(post: Post): string {
  const title = post.thumbnailTitle || post.title;
  const category = post.category ? `<span class="thumb-category"># ${escapeHtml(post.category)}</span>` : '';
  return `
    <div class="thumb" aria-hidden="true">
      <span class="thumb-mark">//</span>
      <p class="thumb-title">${highlightTitle(title, post.highlight)}</p>
      ${category}
      ${ARROW}
    </div>`;
}
