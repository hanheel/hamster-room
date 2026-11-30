export interface Post {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  category: string;
  tags: string[];
  summary: string;
  /** 원문 주소 (티스토리에서 옮긴 글만) */
  source: string;
  /** 썸네일에 쓸 짧은 제목. 없으면 title */
  thumbnailTitle: string;
  /** 썸네일 제목에서 형광펜을 칠할 부분 */
  highlight: string;
  body: string;
}

/**
 * src/content/posts/*.md 를 빌드 시점에 모두 읽음
 * - 파일을 추가하면 글이 생기고, 지우면 글이 사라짐
 */
const files = import.meta.glob<string>('/src/content/posts/*.md', { query: '?raw', import: 'default', eager: true });

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;

/** frontmatter 값은 따옴표 문자열·배열이면 JSON으로, 그 외는 그대로 읽음 */
function parseValue(raw: string): unknown {
  const value = raw.trim();
  if (value.startsWith('"') || value.startsWith('[')) {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');
const asStrings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

function parsePost(path: string, raw: string): Post {
  const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? path;
  const match = raw.match(FRONTMATTER);
  const data = new Map<string, unknown>();
  match?.[1]?.split('\n').forEach((line) => {
    const index = line.indexOf(':');
    if (index > 0) data.set(line.slice(0, index).trim(), parseValue(line.slice(index + 1)));
  });

  return {
    slug,
    title: asString(data.get('title')) || slug,
    date: asString(data.get('date')),
    category: asString(data.get('category')),
    tags: asStrings(data.get('tags')),
    summary: asString(data.get('summary')),
    source: asString(data.get('source')),
    thumbnailTitle: asString(data.get('thumbnailTitle')),
    highlight: asString(data.get('highlight')),
    body: match ? raw.slice(match[0].length) : raw,
  };
}

export const POSTS: readonly Post[] = Object.entries(files)
  .map(([path, raw]) => parsePost(path, raw))
  .sort((a, b) => b.date.localeCompare(a.date));

/** '공부/네트워크' → '공부'. 목록 필터는 상위 카테고리 기준 */
export const topCategory = (category: string): string => category.split('/')[0] ?? category;

/** 상위 카테고리별 글 수. 글이 많은 순 */
export const CATEGORY_COUNTS: readonly (readonly [category: string, count: number])[] = [
  ...POSTS.reduce((counts, post) => {
    const category = topCategory(post.category);
    if (category) counts.set(category, (counts.get(category) ?? 0) + 1);
    return counts;
  }, new Map<string, number>()),
].sort((a, b) => b[1] - a[1]);

export const findPost = (slug: string): Post | undefined => POSTS.find((post) => post.slug === slug);
