// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchWeb, parseListing } from "../../scripts/lib/collect/web";
import { COLLECTOR_UA, type SourceConfig } from "../../scripts/lib/collect/rss";

// anthropic.com/news 구조(2026-12-01) 축약: 1면 타일(<article>, 제목 앞 <time>)·목록 행(<li>, 제목 뒤 <time>
// + 접힌 상세 영역에 같은 링크 반복)·날짜 없는 메뉴 <li>.
const HTML = `
<nav><ul><li><a href="/news"><h4>News</h4></a></li></ul></nav>
<main><article><h1>News</h1><section>
<article><header><p><a href="/news/announcements">Announcements</a></p><time>Nov 9, 2026</time></header>
  <a href="/claude-fable-and-mythos-5-2"><h2>Introducing Claude Fable 5.2</h2><p>Our most capable models.</p></a></article>
<ul><li><div><a href="/news/ipo-close"><span><span><h3>Anthropic announces closing of IPO </h3></span></span></a></div>
  <div><a tabindex="-1" href="/news/ipo-close"><span><p>Today Anthropic&#x27;s IPO closed.</p></span></a></div>
  <div><a href="/news/announcements">Announcements</a></div><div><time>Nov 20, 2026</time></div>
  <div aria-hidden="true"><a href="/news/ipo-close"><h3>Anthropic announces closing of IPO</h3></a></div></li>
<li><div><a href="https://www.anthropic.com/news/dated"><h3>With datetime</h3></a></div><time datetime="2026-11-18T15:30:00Z">Nov 18</time></li>
</ul></section></article></main>`;

describe("parseListing", () => {
  it("<time> 과 제목 링크가 함께 있는 블록만 기사로 읽는다(타일·목록 행 모두, 메뉴 제외)", () => {
    expect(parseListing(HTML, "https://www.anthropic.com/news")).toEqual([
      {
        link: "https://www.anthropic.com/claude-fable-and-mythos-5-2",
        title: "Introducing Claude Fable 5.2",
        pubDate: "2026-11-09",
        contentSnippet: "Our most capable models.",
      },
      {
        link: "https://www.anthropic.com/news/ipo-close",
        title: "Anthropic announces closing of IPO",
        pubDate: "2026-11-20",
        contentSnippet: "Today Anthropic's IPO closed.",
      },
      {
        link: "https://www.anthropic.com/news/dated",
        title: "With datetime",
        pubDate: "2026-11-18T15:30:00Z",
        contentSnippet: undefined,
      },
    ]);
  });
});

describe("fetchWeb", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("수집기 UA 로 받아 RSS 와 같은 규칙(기간 창·소스 지역 시간대)으로 RawItem 을 만든다", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-11-21T00:00:00Z"), toFake: ["Date"] });
    const fetchMock = vi.fn(
      async (_url: string, _init: { headers: Record<string, string> }) =>
        new Response(HTML, { headers: { "content-type": "text/html" } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const src: SourceConfig = {
      id: "anthropic_news",
      name: "Anthropic",
      kind: "web",
      url: "https://www.anthropic.com/news",
      enabled: 1,
    };
    const items = await fetchWeb(src);
    vi.useRealTimers();
    expect(fetchMock.mock.calls[0][1].headers["User-Agent"]).toBe(COLLECTOR_UA);
    // 11-09 는 7일 창 밖이라 빠지고, 날짜만 있는 표기는 해외 소스라 UTC 자정.
    expect(items.map((i) => [i.url, i.publishedAt])).toEqual([
      ["https://www.anthropic.com/news/ipo-close", "2026-11-20T00:00:00.000Z"],
      ["https://www.anthropic.com/news/dated", "2026-11-18T15:30:00.000Z"],
    ]);
  });
});
