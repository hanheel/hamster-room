/**
 * 티스토리 글을 md 파일로 옮기는 스크립트
 * - sitemap에서 글 주소를 모으고, 글마다 본문만 골라 마크다운으로 변환
 * - 이미지는 CDN 링크가 만료될 수 있어 public/posts/<slug>/ 아래로 내려받음
 *
 * 사용법: node scripts/import-tistory.mjs [--force]
 * - 이미 있는 md 파일은 건너뜀 (--force면 덮어씀)
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'node-html-parser';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const BLOG = 'https://hanheel.tistory.com';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = path.join(ROOT, 'src/content/posts');
const IMAGES_DIR = path.join(ROOT, 'public/posts');
const FORCE = process.argv.includes('--force');
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (blog migration script)' };

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const exists = (file) => access(file).then(() => true, () => false);

async function fetchText(url) {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

async function listPostUrls() {
  const xml = await fetchText(`${BLOG}/sitemap.xml`);
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => match[1])
    .filter((url) => url.startsWith(`${BLOG}/entry/`));
}

function toSlug(url) {
  return decodeURIComponent(url.slice(`${BLOG}/entry/`.length))
    .replace(/[^0-9A-Za-z가-힣-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const meta = (root, property) => root.querySelector(`meta[property="${property}"]`)?.getAttribute('content') ?? '';
const yamlString = (value) => JSON.stringify(value);

function createTurndown() {
  const service = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
  service.use(gfm);
  service.addRule('tistoryCodeBlock', {
    filter: (node) => node.nodeName === 'PRE',
    replacement: (_content, node) => {
      const language = node.getAttribute('data-ke-language') || '';
      const code = node.textContent.replace(/\n$/, '');
      return `\n\n\`\`\`${language}\n${code}\n\`\`\`\n\n`;
    },
  });
  service.addRule('figure', {
    filter: 'figure',
    replacement: (_content, node) => {
      const image = node.querySelector('img');
      if (!image) return '';
      const caption = node.querySelector('figcaption')?.textContent.trim() ?? '';
      const alt = caption || image.getAttribute('alt') || '';
      return `\n\n![${alt}](${image.getAttribute('src')})\n\n`;
    },
  });
  return service;
}

async function downloadImages(content, slug) {
  const images = content.querySelectorAll('img');
  let index = 0;
  for (const image of images) {
    const wrapperUrl = image.parentNode?.getAttribute?.('data-url');
    const source = wrapperUrl || image.getAttribute('src');
    if (!source || !/^https?:/.test(source)) continue;
    index += 1;
    const extension = (new URL(source).pathname.match(/\.(png|jpe?g|gif|webp|svg)$/i)?.[1] ?? 'png').toLowerCase();
    const fileName = `${String(index).padStart(2, '0')}.${extension}`;
    const target = path.join(IMAGES_DIR, slug, fileName);
    try {
      const response = await fetch(source, { headers: HEADERS });
      if (!response.ok) throw new Error(String(response.status));
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, Buffer.from(await response.arrayBuffer()));
      image.setAttribute('src', `/posts/${slug}/${fileName}`);
    } catch (error) {
      console.warn(`  ! image failed (${error.message}): ${source.slice(0, 80)}`);
      image.setAttribute('src', source);
    }
  }
  return index;
}

async function importPost(url, turndown) {
  const slug = toSlug(url);
  const file = path.join(POSTS_DIR, `${slug}.md`);
  if (!FORCE && (await exists(file))) return { slug, skipped: true };

  const root = parse(await fetchText(url));
  const content = root.querySelector('.tt_article_useless_p_margin') ?? root.querySelector('.contents_style');
  if (!content) throw new Error(`content not found: ${url}`);
  content.querySelectorAll('script, style, .revenue_unit_wrap, .another_category').forEach((node) => node.remove());

  const imageCount = await downloadImages(content, slug);
  const body = turndown
    .turndown(content.innerHTML)
    .replace(/ /g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const categoryMatch = root.toString().match(/"categoryLabel":"([^"]*)"/);
  const tags = root.querySelectorAll('a[rel="tag"]').map((tag) => tag.textContent.trim());
  // NOTE: og:description은 문단 사이 공백이 빠져 있어 본문 문단을 공백으로 이어 붙여 요약을 만듦
  const description = content
    .querySelectorAll('p')
    .map((paragraph) => paragraph.textContent.replace(/\u00a0/g, ' ').trim())
    .filter(Boolean)
    .join(' ');
  const frontmatter = [
    '---',
    `title: ${yamlString(meta(root, 'og:title'))}`,
    `date: ${meta(root, 'article:published_time').slice(0, 10)}`,
    `category: ${yamlString(categoryMatch?.[1] ?? '')}`,
    `tags: ${yamlString(tags)}`,
    `summary: ${yamlString(description.length > 120 ? `${description.slice(0, 120).trimEnd()}…` : description)}`,
    `source: ${yamlString(url)}`,
    '---',
  ].join('\n');

  await writeFile(file, `${frontmatter}\n\n${body}\n`);
  return { slug, imageCount };
}

async function main() {
  await mkdir(POSTS_DIR, { recursive: true });
  const urls = await listPostUrls();
  console.log(`found ${urls.length} posts`);
  const turndown = createTurndown();
  for (const url of urls) {
    try {
      const result = await importPost(url, turndown);
      console.log(result.skipped ? `- skip ${result.slug}` : `✓ ${result.slug} (images: ${result.imageCount})`);
    } catch (error) {
      console.error(`✗ ${url}\n  ${error.message}`);
    }
    await sleep(400);
  }
}

main();
