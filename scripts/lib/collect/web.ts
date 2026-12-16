/**
 * WEB 어댑터 — RSS 가 없거나 멈춘 소스의 뉴스 목록 HTML 페이지를 읽는다(첫 소스: anthropic.com/news,
 * RSSHub 미러가 2026-10-17 이후 멈춤). 클래스 이름은 빌드마다 바뀌므로 태그 구조만 본다:
 * `<article>`·`<li>` 블록 하나에 `<time>` 과 제목 링크(`<a href>` 안 `<h1~6>`)가 함께 있으면 기사 한 건.
 * 날짜·기간 창·발췌 자르기는 RSS 와 같은 규칙(feedToRawItems)을 쓴다.
 */
import type { RawItem } from "../../../src/lib/types";
import { feedToRawItems, fetchText, stripHtml, type SourceConfig } from "./rss";

const BLOCK_START = /<(?:article|li)\b/gi;
const TIME = /<time\b([^>]*)>([^<]*)<\/time>/i;
const HEADING_LINK =
  /<a\b[^>]*\bhref="([^"]+)"[^>]*>(?:\s*<span\b[^>]*>)*\s*<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i;
const PARAGRAPH = /<p\b[^>]*>([\s\S]*?)<\/p>/i;

/** "Nov 20, 2026" 같은 날짜만 있는 표기 → 시간대 없는 "2026-11-20"(parseFeedDate 가 소스 지역 시간대로 읽는다). */
function toIsoDate(attrs: string, text: string): string | undefined {
  const dt = /\bdatetime="([^"]+)"/i.exec(attrs)?.[1];
  if (dt) return dt;
  const d = new Date(text.trim()); // 실행 환경 로컬 자정 — 아래에서 로컬 연·월·일만 쓴다
  if (Number.isNaN(d.getTime())) return undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 목록 HTML → feedToRawItems 가 받는 항목들(같은 URL 은 처음 것만). */
export function parseListing(html: string, pageUrl: string) {
  const starts = [...html.matchAll(BLOCK_START)].map((m) => m.index!);
  const seen = new Set<string>();
  const items: { link: string; title: string; pubDate: string; contentSnippet?: string }[] = [];
  starts.forEach((start, i) => {
    const block = html.slice(start, starts[i + 1] ?? html.length);
    const time = TIME.exec(block);
    const head = HEADING_LINK.exec(block);
    if (!time || !head) return;
    const pubDate = toIsoDate(time[1], time[2]);
    const title = stripHtml(head[2]);
    const link = new URL(head[1], pageUrl).href;
    if (!pubDate || !title || seen.has(link)) return;
    seen.add(link);
    const summary = PARAGRAPH.exec(block.slice(head.index + head[0].length));
    items.push({
      link,
      title,
      pubDate,
      contentSnippet: summary ? stripHtml(summary[1]) : undefined,
    });
  });
  return items;
}

export async function fetchWeb(source: SourceConfig): Promise<RawItem[]> {
  const html = await fetchText(source.url, "text/html");
  return feedToRawItems({ items: parseListing(html, source.url) }, source);
}
