# CLAUDE.md

**AI Daybook**(한국어 표기 "AI 데이북", 2026-11 구 Daily AI Brief에서 이름 변경) — 글로벌·한국의 AI/IT 뉴스·오픈소스·모델·논문을 매일 1회 자동 수집하고 LLM으로 한국어 요약·분류·중요도 평가하여, 매일 발행되는 한 호(號)의 편집 지면으로 제공하는, 토큰 비용을 최소화한 큐레이션 웹서비스입니다.

운영비 ≈ 0을 목표로 **SQLite 파일 DB + GitHub Actions cron + GitHub Pages 정적 배포** 위에서 동작하며, LLM이 하루치 후보에서 35건 이하만 골라(같은 사건 묶기) 묶음 가공하고 Message Batches API(50% 할인)로 보내 1회 수집 비용을 $0.1 이하로 묶습니다.

- 요구사항 원천: [docs/PRD.md](docs/PRD.md) (구 Daily AI Brief PRD — v1.1에서 분야·형식·1면 반영)
- 개발 계획·진행 현황: [docs/WORK-PLAN.md](docs/WORK-PLAN.md)
- 배포 전환: [docs/PRD-github-pages.md](docs/PRD-github-pages.md) · [docs/WORK-PLAN-github-pages.md](docs/WORK-PLAN-github-pages.md) (Phase 0~5 완료)
- 콘텐츠·1면 개편: [docs/contents-upgrade-plan.md](docs/contents-upgrade-plan.md) (분야 6개·형식 축·호 단위 1면·소스 확장·선별 개편 결정 기록)
- 영어판: [docs/english-version-plan.md](docs/english-version-plan.md) (같은 호 영어 발행 `/en/`·Korea Desk·백필·다국어 구조·용량 대책·영어 SEO 단계 계획)
- 디자인 토큰/원칙: [DESIGN.md](DESIGN.md) (v2.1)

> **현재 구현 단계:** WORK-PLAN Phase 0~6, GitHub Pages 전환(클린 컷오버), 콘텐츠·1면 개편 Phase 1~6 완료, Phase 7 통합 검증 후 2026-10-31 배포(배포 후 3일 KPI 관찰은 11-03 예약 루틴이 기록), Phase 8 추가 아이디어(세 줄 요약·후속 보도·소스 헬스·주간 레이더·같은 사건 합치기·홈 페이로드·정리) 2026-11-01 배포. 영어판([english-version-plan.md](docs/english-version-plan.md)) Phase 0 기준선·검증, Phase 1 영어 가공 데이터(수집에서 `title_en`·`summary_en` 생성·검사, 화면 노출 없음) 2026-11-04 배포(3일 관찰은 11-07 예약 루틴이 기록). Phase 2 지난 기사 영어 백필(`db:backfill-en`·`backfill-en.yml`, 1,241/1,255건, $0.733 — 한국어 숫자·사실 오류 26건 수정 포함) 2026-11-04 완료. Phase 3 다국어 기반 구조(`(ko)`·`(en)/en` 레이아웃, `src/views`, 문구 사전 `src/lib/messages`, 이중 언어 404 — 한국어 화면 무변화, 영어 페이지는 아직 없음) 2026-11-04 배포. Phase 4 사이트 용량 대책(컴포넌트 클래스·`ArticleLink`+기사 `.txt` 삭제·호/홈/셸 클라이언트 섬·색인 월별 분할·og 호 30일 창·90일 지난 기사·호 보관 지면·`size:report` 배포 검사 — `out/` 155→57MB, 한국어 화면 무변화) 2026-11-05 배포. Phase 5 영어 화면(`/en/` 홈·호·기사·검색·보관 지면, Korea Desk·`KOREA` 표시, 언어 전환 + hreflang ko/en 쌍, 한글 누출 검사 `en:hangul-check` — 한국어 화면 무변화)과 Phase 6 영어 SEO(영어 공유 메타·자기 canonical·hreflang ko/en/x-default, 한국어 메타는 한국어만, `/sitemap.xml` 사이트맵 인덱스·`/en/feed.xml`·영어 JSON-LD·`/og/en/` 썸네일, SEO 배포 검사 `seo:check`, IndexNow)는 기능 브랜치 `feat/en-pages`에서 만들어 **2026-11-06 영어판 출시**(PR #9 → `deploy/github-pages`, c024ced). Phase 7 통합 검증·출시 마무리(테스트·Docker 빌드·크기(`out/` 112.9MB)·링크(깨짐·언어 누수 0)·한국어 회귀·Lighthouse SEO 100, 최근 두 호 영어 정독 + 백필 영어 재검토 → 규칙·용어집 보강과 텍스트 수정 67항목을 `db:backfill-en --fixes-only`로 반영, `latest.json` `titleEn`·`summaryEn`([공지](docs/notices/latest-json-2026-11.md)), 저장소 변수 `INDEXNOW_ENABLED=1`로 IndexNow 켬 — 첫 전송 202) 2026-11-06. Search Console·Bing 등록은 [6-3 안내서](docs/english-version/phase6/6-3-search-engines.md). 상세 체크리스트는 각 계획 문서가 단일 출처입니다.

> **배포 구조 (`deploy/github-pages`):** Vercel/`standalone`은 폐기됐습니다. `npm run build`(= `PHASE_PRODUCTION_BUILD`)가 곧 `output:'export'` 정적 export(`out/`, `basePath:'/global-ai-news'`)이고 `deploy.yml`이 GitHub Pages로 배포합니다. admin/api/middleware는 `*.local.ts(x)` 파일로 두고 `pageExtensions` 게이팅으로 **로컬 `next dev`에서만** 라우트가 됩니다(프로덕션 빌드에서 제외). 개편 브랜치 `feat/contents-upgrade`와 영어판 브랜치 `feat/en-pages`(PR #9, 2026-11-06)는 `deploy/github-pages`에 병합됐고, 일일 수집 커밋(`data/app.db`)은 `deploy/github-pages`에 쌓입니다.

## 기술 스택

- **Framework**: Next.js 15 (App Router), React 19, TypeScript (strict)
- **Styling**: TailwindCSS v4, shadcn/ui (New York, baseColor: zinc)
- **Database**: SQLite (`better-sqlite3`) — 파일 DB `data/app.db`, **빌드타임 readonly 조회**(정적 export → 공개 페이지 런타임 DB 접근 없음; 로컬 `next dev` admin만 런타임 조회)
- **검색**: 빌드 시 `public/search-index/<언어>/`(호 월별 조각 `<YYYY-MM>.json` + `manifest.json`, 영어판 Phase 4-2) 생성 → 브라우저가 최근 3개월을 먼저 받아 FlexSearch(`flexsearch`)로 검색, 지난 달은 "지난 기사에서도 찾기"·결과 0건일 때 받는다
- **수집**: `rss-parser` (RSS/Atom, UA `COLLECTOR_UA` — 기본 "rss-parser" 는 TechCrunch 가 403), 뉴스 목록 HTML(`web`), HN Algolia·GitHub(Search API·트렌딩 페이지)·HuggingFace(Daily Papers·트렌딩 모델)·arXiv API(+ Semantic Scholar·OpenAlex 게이트). Reddit 어댑터는 남아 있으나 등록된 소스는 없음
- **AI/LLM**: Anthropic SDK (`@anthropic-ai/sdk`, 수집 파이프라인 전용) — Message Batches API + 구조화 출력(`output_config.format`, `zod/v4` 스키마), 기본 모델 `claude-haiku-4-5`
- **스키마/검증**: `zod` (LLM 출력 구조화)
- **스크립트 실행**: `tsx` (배치 `scripts/*.ts`)
- **Package manager**: npm
- **Linter/Formatter**: ESLint (next flat config), Prettier (+ prettier-plugin-tailwindcss)
- **Test**: Vitest + React Testing Library (jsdom)
- **Runtime**: Node.js 20+ (빌드/스크립트 기준; 빌드·CI(`collect.yml`·`deploy.yml`)는 Node 22 고정)
- **인프라**: 외부 크론(cron-job.org)이 06:00 KST 에 `collect.yml` 을 `workflow_dispatch`(GitHub `schedule` 은 2~8h 지연돼 06:47 KST 백업 전용 — 이미 발행된 날은 `guard` 잡이 건너뜀, README "발행 트리거") → `data/app.db` 를 `deploy/github-pages` 에 커밋 → `deploy.yml` 을 dispatch → 정적 export → GitHub Pages 배포

## 디렉토리 구조

```
.
├── src/                          # 웹 애플리케이션 소스
│   ├── app/                      # Next.js App Router
│   │   ├── (ko)/                 # 한국어판 라우트 그룹(URL 접두어 없음)
│   │   │   ├── layout.tsx        # 한국어 최상위 레이아웃(<html lang="ko">, 사이트 metadata) — 앱 루트 레이아웃은 없다
│   │   │   ├── not-found.tsx     # null — Next 기본 404 트리가 모든 RSC 에 실리지 않게(루트 app/not-found.tsx·(en)/en 도 같다, 보이는 404 는 global-not-found)
│   │   │   ├── page.tsx          # 홈(/) — 최신 호 지면·색인 첫 30건 SSG + 누적 색인(feed-index/ 조각) 클라 필터
│   │   │   ├── article/[id]/page.tsx # 상세(/article/[id]) — SSG generateStaticParams
│   │   │   ├── search/page.tsx   # 검색(/search) — 정적 셸 + SearchClient
│   │   │   ├── edition/[date]/page.tsx # 호 고정 링크(/edition/YYYY-MM-DD) — 그날 수집분(호) 지면 SSG
│   │   │   └── admin/            # 운영 콘솔 — 로컬 전용(page.local.tsx, login/page.local.tsx)
│   │   ├── (en)/en/              # 영어판 라우트 그룹(`/en/` 접두어, 영어판 Phase 5 — 같은 뷰에 locale="en", 영어 본문이 있는 기사만)
│   │   │   ├── layout.tsx        # 영어 최상위 레이아웃(<html lang="en">, LocaleProvider)
│   │   │   ├── not-found.tsx     # null — (ko) 와 같은 이유(보이는 404 는 global-not-found 의 영어 단)
│   │   │   ├── page.tsx          # 영어 홈(/en/) — 1면·Korea Desk·섹션 밴드·색인(feed-index/en/)
│   │   │   ├── article/[id]/page.tsx  # 영어 상세 — 한국 매체는 `lang="ko"` 원제 병기·원문 언어 안내, 90일 지난 기사는 영어 보관 지면
│   │   │   ├── edition/[date]/page.tsx # 영어 호 고정 링크 — 영어 기사가 있는 호만
│   │   │   └── search/page.tsx   # 영어 검색(search-index/en/, FlexSearch forward + latin:simple)
│   │   ├── SiteShell.tsx         # 문서 셸(html·body·globals.css + 고정 크롬 ShellChrome) + siteViewport — 두 레이아웃·404 공용
│   │   ├── fonts.ts              # next/font 인스턴스(Pretendard·Hahmlet) — SiteShell 이 쓴다
│   │   ├── global-not-found.tsx  # 앱 전체 404(experimental.globalNotFound, out/404.html) — 이중 언어, /en/ 아래면 lang=en
│   │   ├── globals.css           # Tailwind v4 + DESIGN.md 디자인 토큰 + 컴포넌트 클래스(`@layer components`, sg-·st-·ed-… 접두어)
│   │   ├── icon.svg              # 파비콘 원본(이니셜 "D.") — favicon.ico·apple-icon.png 는 여기서 래스터화
│   │   ├── og/                   # 공유 썸네일(og:image) — 빌드타임 PNG: edition/<날짜>·article/<id>(최근 기사만)·default, 영어판은 og/en/ 아래 같은 셋(영어판 기사·호 ∩ 같은 창)
│   │   ├── sitemap.xml/route.ts  # 사이트맵 인덱스(/sitemap.xml — 제출한 주소 그대로) → sitemaps/[file]/route.ts 조각: pages.xml(두 언어 홈·검색)·ko-<YYYY>.xml·en-<YYYY>.xml(호 날짜 연도, xhtml:link ko·en·x-default)
│   │   ├── feed.xml/route.ts     # RSS(/feed.xml) — 최신 호 기준 3일 수집분 60건, 빌드타임 정적 (영어는 (en)/en/feed.xml/route.ts — 영어 본문 기사, language en)
│   │   └── api/                  # Route Handler — 로컬 전용(route.local.ts)
│   │       ├── health/
│   │       └── admin/{login,logout,sources,collect}/  # 인증·소스 커밋·workflow_dispatch 트리거
│   ├── components/
│   │   ├── Masthead.tsx          # 마스트헤드(폴리오·제호·'귀' 이번 호 통계·섹션 내비)
│   │   ├── IssueDelayNotice.tsx  # 발행 지연 줄 "발행 전/발행 지연"(브라우저 KST 시각으로 판정)
│   │   ├── IssueBrief.tsx        # 세 줄 요약 띠(마스트헤드 아래, 1면 위계 순 번호 줄 ≤3, 2줄 미만이면 숨김)
│   │   ├── ShareButton.tsx       # 호 공유(모바일 공유 시트·데스크톱 링크 복사) — 호 고정 링크를 공유
│   │   ├── Edition.tsx           # FrontPage(리드·서브·오늘의 브리핑)·RadarBand·TrendingList(지금 화제)·이 호의 지면·SectionBands·KoreaDeskBand(영어판) — 카드 타입은 StoryCard(ArticleCard 전체 불필요)
│   │   ├── EditionBody.tsx       # 호 고정 링크 본문 클라이언트 섬: 1면·주간 레이더·섹션 밴드·이 호의 기사를 기사 한 벌의 행 페이로드(editionPayload)로 그린다
│   │   ├── Story.tsx             # 스토리 변형 7종(Lead/Secondary/SectionItem/Brief/Radar/Weekly/Entry)
│   │   ├── ArticleLink.tsx       # 기사 링크 = 일반 <a>(basePath·localePath, prefetch 없음 — 기사 index.txt 는 postbuild 가 지운다)
│   │   ├── ShellChrome.tsx       # 고정 크롬 클라이언트 섬 하나(테마·Header·MobileTopBar·Footer·BottomTabBar·Analytics, 영어면 LocaleProvider) — RSC 참조 1줄
│   │   ├── RelatedStories.tsx    # 상세 "같은 분야 기사" 클라이언트 섬 — toEntryCard 카드 props 로 StoryEntry 를 그린다(RSC 에 렌더 트리 대신 값만)
│   │   ├── StoryIndex.tsx        # 전체 기사 색인(30건씩 더 보기, 홈은 첫 30건 밖을 색인 머리·월별 조각으로 받아 펼침)
│   │   ├── ArticleMeta.tsx       # 신호: 키커·FormatBadge·중요도 미터·바이라인·화제 바·태그
│   │   ├── FollowUpThread.tsx    # 상세 사건 타임라인(이전 보도·후속 보도 — follow_up_of 양방향)
│   │   ├── RelativeTime.tsx      # 상대 시각("3시간 전") — 정적 HTML은 호 발행 시각 기준, 마운트 후 실시각
│   │   ├── FeedView.tsx / FeedClient.tsx # 홈 지면+색인 렌더 / useSearchParams 필터 래퍼 + FeedFallback(정적 HTML 지면, FeedClient 와 props 공유)
│   │   ├── SearchClient.tsx      # 검색 인덱스 fetch + FlexSearch + 필터·정렬
│   │   ├── FilterBar.tsx         # 정렬 탭 + 분야/매체/태그 필터 칩
│   │   ├── EditionPager.tsx      # 지난 호 이전/다음 — 보관 호(Phase 4-3)로 가는 링크는 RSC 가 없어 next/link 대신 일반 <a>
│   │   ├── HeaderWordmark.tsx    # 헤더 워드마크(홈에선 제호를 지나면 등장)
│   │   ├── SearchInput.tsx       # 라이브 검색 입력 (디바운스)
│   │   ├── Analytics.tsx         # 방문 집계(GoatCounter count.js, 쿠키 없음) — 경로 전환마다 직접 집계
│   │   ├── VisitorCount.tsx      # 푸터 "누적 방문 N회"(GoatCounter TOTAL.json, VISITOR_COUNT_MIN 미만이면 숨김)
│   │   ├── JsonLd.tsx            # 구조화 데이터(JSON-LD) 스크립트 — 홈 WebSite·상세 NewsArticle
│   │   ├── LocaleProvider.tsx    # 클라이언트 언어 컨텍스트(useLocale·useMessages, 기본 ko) — 영어 레이아웃만 감싼다
│   │   ├── LocaleSwitch.tsx      # 언어 전환 `EN`/`한국어`(ShellChrome 안, 일반 <a>) — SSR 은 상대 언어 홈, 마운트 뒤 hreflang alternate 로 같은 페이지
│   │   ├── EnglishNotice.tsx     # 한국어 페이지 `Read AI Daybook in English →` 안내 줄(브라우저 언어에 ko 없을 때 마운트 뒤, 닫기 기억)
│   │   ├── Icon.tsx              # 공개 페이지 인라인 SVG 아이콘(lucide 도형 사본, 기본 속성은 globals.css `.ic`)
│   │   ├── NotFoundNotice.tsx    # 404 본문 '독자 안내'(세리프 404·이중 괘선·한/영 두 단, lang-en 변형으로 순서·크기 교체)
│   │   ├── mobile/               # 모바일 앱 셸(MobileTopBar·BottomTabBar·FilterSheet)
│   │   ├── admin/                # Admin 전용 컴포넌트 (KpiPanel·EnglishKpiPanel(영어 커버리지·기각 사유)·SourceHealthPanel·SourceManager 등)
│   │   └── ui/                   # shadcn/ui 프리미티브
│   ├── views/                    # 페이지 본문(언어판 공용, `locale` prop) — 라우트는 경로 목록·메타만 두고 `<XView locale=… />`를 그린다
│   │   ├── data.ts               # 뷰 데이터 로더(loadHome·loadEdition·loadArticlePage·loadSearch) — 언어판에 실을 기사 범위의 단일 자리(localeArticles, 영어 거르기는 Phase 5)
│   │   ├── HomeView.tsx          # 홈 — JSON-LD + Suspense(FeedFallback / FeedClient — 둘 다 클라이언트라 RSC 에는 같은 props 한 벌만)
│   │   ├── EditionView.tsx       # 호 고정 링크 — 마스트헤드·세 줄 요약·지난 호 안내(서버) + EditionBody 섬(1면·주간 레이더·섹션·이 호의 기사) + 호 이동
│   │   ├── ArticleView.tsx       # 상세 — 신호 패널·요약·사건 타임라인·다른 매체 보도·원문 발췌·원문 CTA·같은 분야 기사
│   │   └── SearchView.tsx        # 검색 정적 셸(머리 + SearchClient)
│   ├── lib/
│   │   ├── db.ts                 # SQLite readonly 조회 (getFeed/getArticle/getIssueArticles/getEditionRefs/getLatestEditionRef/getFollowUpThread/searchArticles/getKpiSummary 등)
│   │   ├── types.ts              # RawItem, ArticleCard(format 포함), SourceConfig, RunRow 등
│   │   ├── edition.ts            # 1면 편집(buildEdition: 리드·서브·브리핑·레이더·화제·섹션) + frontArticles·issueStats
│   │   ├── i18n.ts               # 다국어 기반: Locale·localePath(ko 는 입력 그대로, en 은 /en 접두)·splitLocalePath·defineMessages·getMessages·plural·formatNumber
│   │   ├── messages/             # 영역별 문구 사전 `defineMessages({ ko, en })`(common·notFound·article·edition·search·localeSwitch …, ko 가 원본 — en 모양은 타입·i18n.test 가 검사)
│   │   ├── articleText.ts        # 기사 표시 헬퍼 headlineOf·summaryOf·sourceNameOf(en 은 한국어로 폴백하지 않음)·hasEnglish
│   │   ├── labels.ts             # 분야 CATEGORIES·표시명·코드, 형식 FORMATS·배지, 소스 축약명, KST 날짜·상대 시각·발행 지연 문구 (단일 출처)
│   │   ├── radarMeta.ts          # 레이더 카드 메타 레일(리포 ★·모델 파라미터·논문 arXiv ID 등)
│   │   ├── englishKpi.ts         # 영어판 KPI 정의·notes 파싱(`영어 가공 N/M건`·`영어 기각`·`한국어 숫자 불일치`) — admin·kpi 공용
│   │   ├── sourceHealth.ts       # 소스 헬스 판정(notes 소스별 결과 → 연속 실패 2회=오류·연속 0건 3회=경고) — admin·kpi·CI 공용
│   │   ├── weeklyRadar.ts        # 주간 레이더(일요일 특집): 주 경계·같은 대상 합치기·형식 혼합·순위(buildWeeklyRadar)
│   │   ├── koreaDesk.ts          # Korea Desk(영어판): selectKoreaDesk(한국 매체·1면 제외·한국 주제 우선 ≤4)·applyKoreaDesk(섹션 밴드에서 빼기·Elsewhere)
│   │   ├── localeSwitch.ts       # 언어 전환 순수 규칙(상대 언어판 = 페이지 hreflang alternate, 없으면 그 언어 홈·영어 안내 줄 표시 판정)
│   │   ├── feedFilter.ts         # 클라 필터·정렬 + URL 옵션 파싱(구 분야값 URL 호환)
│   │   ├── editionPayload.ts     # 호 지면 섬 페이로드: packEdition(편집 → 매체 표·행·슬롯 id, 레이더만 URL·메트릭)·unpackEdition·packWeekly — 행은 색인 조각 인코딩(indexShards)
│   │   ├── feedIndex.ts          # 홈 색인: IndexCard 변환·첫 페이지/머리/전체 합치기·FEED_HEAD_SIZE(목록에 싣는 다음 4페이지)
│   │   ├── indexShards.ts        # 검색·홈 색인 월별 조각: 행 인코딩(encodeRow·decodeRow)·호 월·최근 N개월 나누기·목록/조각 URL·받기(1회 캐시)·기본 정렬 합치기, 언어 고르기 INDEX_LOCALE
│   │   ├── searchIndex.ts        # FlexSearch 문서 빌드·추가·질의(필드당 상한 없음)
│   │   ├── site.ts               # 사이트 정체성(이름·검색 제목·설명)·공유 메타(OG/카카오톡)·canonical·검색엔진 소유 확인 값 단일 출처
│   │   ├── seo.ts                # 사이트맵·RSS·JSON-LD 빌더(순수 함수)
│   │   ├── pageMetadata.ts       # 페이지 metadata 빌더(서버 전용): KO_LAYOUT_METADATA·articlePageMetadata·editionPageMetadata — 전체 페이지 라우트와 보관 지면 공용
│   │   ├── archive.ts            # 보관 등급 규칙 단일 출처: ARCHIVE_WINDOW_DAYS(90)·isArchivedIssueDate(DB 최신 호 기준)·planArchive·보관 표지 메타
│   │   ├── archivePage.ts        # 보관 지면 렌더러(순수 문자열 템플릿, locale 인자): 기사 ≤8KB·호 헤드라인 목록 ≤40KB, metadata→<head> 태그(metadataTags)
│   │   ├── ogImage.tsx           # 공유 썸네일 렌더러(next/og + Google Fonts 정적 TTF)
│   │   ├── paths.ts              # 프로젝트 경로 상수 (DB_PATH·EVAL_DIR 등)
│   │   ├── auth.ts               # HMAC 서명 쿠키 인증
│   │   ├── github.ts             # sources.json GitHub 커밋
│   │   ├── sources.ts            # sources.json 로컬 읽기/쓰기 + admin 스키마 검증(format·topic·keywordFilter)
│   │   ├── config.ts             # configs/ 로더
│   │   └── utils.ts              # shadcn cn() — 글자 크기 토큰(FONT_SIZE_TOKENS)을 twMerge에 등록
│   └── middleware.local.ts       # /admin/* 인증 보호 — 로컬 전용
├── scripts/                      # 배치 파이프라인 (tsx 실행)
│   ├── collect.ts                # 수집→전처리→선별→가공→재보도 검사→같은 사건 합치기→SQLite 오케스트레이터 (--dry-run / --no-save / --db)
│   ├── reclassify.ts             # 구 분야값 → 6개 키 LLM 재분류 (npm run db:reclassify, 기본 dry-run)
│   ├── backfill-en.ts            # 지난 기사 영어 백필 + 검토된 텍스트 수정 목록 적용(--fixes, 옛 이름 --ko-fixes — ko·en 제목·요약, 영어 수정은 --fixes-only: LLM 없이 수정만·checkEnglish 통과해야 적용) (npm run db:backfill-en, 기본 dry-run)
│   ├── fix-published-at.ts       # 일회성: 시간대 없는 KST pubDate(AI타임스·로봇신문)를 UTC 로 읽어 +9h 저장된 published_at 보정 — 회차 표본 기사 페이지로 확인 (npm run db:fix-published-at, 기본 dry-run)
│   ├── triage-compare.ts         # no-save 스냅숏으로 개편 전후 선별 비교 (npm run triage:compare)
│   ├── html-regress.ts           # 한국어 HTML 회귀 비교(build·select·snapshot·compare, 대상 configs/html-regress-pages.json, 기준선 data/regress/ git 제외)
│   ├── export-search-index.ts    # public/search-index/<언어>/ — 검색 색인 호 월별 조각 + manifest.json (prebuild)
│   ├── export-feed-index.ts      # public/feed-index/<언어>/ — 홈 전체 기사 색인 월별 조각 + manifest.json(색인 머리 포함, prebuild)
│   ├── export-latest.ts          # 최근 3일 수집분 public/latest.json — 외부 소비용(자랑터 큐레이터, prebuild, 영어가 있는 항목만 titleEn·summaryEn — docs/notices/)
│   ├── kpi.ts                    # KPI CLI (npm run kpi — 영어판 지표 목표 PASS/FAIL 포함) + baseline 하위 명령(콘텐츠 개편 지표) + health(소스 헬스, --ci 는 collect.yml 요약) + traffic(GoatCounter 방문 — 언어판 비율·국가·유입, lib/traffic.ts)
│   ├── social-weekly.ts          # 주간 SNS 키트(npm run social:weekly — Korea Desk·주간 레이더 영어 초안 posts.md + 카드 PNG, data/social/ git 제외, LLM 없음 — lib/social/)
│   ├── postbuild.ts              # npm postbuild 훅(next build 직후): out/ 후처리 단계 목록(lib/postbuild.ts) — ① 기사 RSC index.txt 삭제 ② 보관 지면 쓰기(lib/archive.ts, 같은 빌드의 out/index.html 에서 CSS·폰트·사이트 주소를 읽는다 — lib/archiveAssets.ts), 멱등·out/ 없거나 보관 판정이 어긋나면 실패
│   ├── en-hangul-check.ts        # 영어판 한글 누출 검사(out/en/** HTML·RSC + {search,feed}-index/en/**, 허용은 lang="ko" 요소 안뿐 — 판정 lib/enHangulCheck.ts, --ci 는 deploy.yml)
│   ├── seo-check.ts              # SEO 정합성 검사(모든 페이지 자기 canonical·og:url·lang·og:locale, hreflang ko·en·x-default 상호 참조, og:image·RSS 파일, JSON-LD 필수 필드, 사이트맵 인덱스·조각·xhtml:link, RSS — 판정 lib/seoCheck.ts, --ci 는 deploy.yml)
│   ├── indexnow.ts               # IndexNow 알림(최신 호 두 언어 홈·호·기사 URL, 키 lib/indexNow.ts·public/<키>.txt, --dry-run·--emit — deploy.yml 은 vars.INDEXNOW_ENABLED=1 일 때만)
│   ├── size-report.ts            # out/ 크기 보고(분류별·기사/호 페이지 평균·p90·무거운 쪽, 보관 지면은 HTML 머리 표지로 따로, --base 비교) — --ci 는 deploy.yml 검사(700MB 경고·950MB 실패, 기준값은 lib/sizeReport.ts)
│   └── lib/
│       ├── schema.ts             # 선별·가공·재보도 출력 스키마(zod/v4), CATEGORIES 재수출(정의는 src/lib/labels.ts)
│       ├── schema.sql            # SQLite DDL + FTS5 트리거
│       ├── initDb.ts             # 테이블 생성 (npm run db:init) + ensureSchema(컬럼 마이그레이션), --existing(prebuild)
│       ├── syncSources.ts        # configs/sources.json → sources 테이블 동기화(format 포함, 비활성 포함 전체)
│       ├── reindexFts.ts         # FTS 재색인 (npm run db:reindex)
│       ├── dedup.ts              # URL 정규화 + dedup_key(sha256)
│       ├── trending.ts           # 코드 기반 트렌딩 점수(HN·GitHub stars_today·HF likes 등)
│       ├── llm.ts                # Claude 호출 계층 (Batches API + 일반 호출 대체, usage 비용 누적)
│       ├── triage.ts             # 선별 풀(형식·Physical AI 최소 할당) + LLM 선별(PICK_QUOTAS·이미 보도함·할당 경고)
│       ├── enrich.ts             # LLM 가공: 선정 기사 10건씩 묶음 → 한국어 제목·요약·분야·태그 + 영어 제목·요약 (형식 줄 포함), resolveEnglish(영어 검사 단일 자리)
│       ├── glossary.ts           # 영어 용어집(glossary.en.md) 파서·묶음별 선택기(입력에 나온 항목만 `[용어집]` 블록)
│       ├── englishCheck.ts       # 영어 품질 검사(한글·길이·원문에 없는 숫자/통화 → 영어만 기각) + 한국어 숫자 경고 + notes 줄
│       ├── brief.ts              # 세 줄 요약: 선별 brief → 게재분·기사 내용·수치 코드 대조 → brief_json (fail-open)
│       ├── repeatCheck.ts        # LLM 재보도 검사: 가공 제목·요약 첫 문장 ↔ 최근 호 게재분 대조, 새 전개 없는 재보도 제외(코드 확인으로 오탐 기각, 실패 시 전부 게재)
│       ├── textTokens.ts         # 재보도 코드 확인용 내용어 토큰(조사·어미 절단, 회사 표기 통일, 일반어 제외)
│       ├── sameEvent.ts          # 호 안 같은 사건 합치기(코드만): 오늘 게재 뉴스끼리 내용어 대조 → 대표의 related 로 합침(실패 시 그대로 게재)
│       ├── cost.ts               # 토큰→비용 산출 (Haiku 단가, Batches 50% 할인, 문자 종류별 토큰 추정)
│       ├── tags.ts               # tags/article_tags upsert
│       ├── env.ts                # 환경변수 헬퍼(Actions 빈 vars → 코드 기본값)
│       ├── evalRun.ts            # dry-run·no-save 인자·스냅숏(data/eval/, git 제외)·분포 집계
│       ├── baseline.ts           # kpi baseline 집계(형식·분야·Physical AI·1면 지표)
│       ├── englishReport.ts      # kpi 영어판 절 출력(집계는 src/lib/db.ts getEnglishKpi)
│       ├── healthReport.ts       # 소스 헬스 Markdown·::warning:: 출력(판정은 src/lib/sourceHealth.ts)
│       ├── indexShards.ts        # 색인 조각 만들기·쓰기(buildIndexShards·writeIndexShards, 내용 해시) — 형식·읽기는 src/lib/indexShards.ts
│       └── collect/
│           ├── rss.ts            # RSS/Atom 어댑터 + SourceConfig 타입 — 날짜는 parseFeedDate(시간대 없는 값은 region kr → KST, 그 밖 UTC; 수집 시각보다 1시간 넘게 미래면 수집 시각으로)
│           ├── api.ts            # HN Algolia / GitHub Search·Trending / HF Daily Papers / HF 트렌딩 모델
│           ├── arxiv.ts          # arXiv 어댑터("유명 논문" 게이트) — scholar.ts(인용·소속)·paperFilter.ts 사용
│           ├── web.ts            # WEB 어댑터(kind "web"): RSS 없는 뉴스 목록 HTML — `<article>`·`<li>` 블록의 `<time>`+제목 링크, 날짜·기간 창은 RSS 규칙(현재 anthropic_news)
│           ├── keywordFilter.ts  # 소스별 키워드 사전 필터(configs/keyword-filters.json)
│           └── reddit.ts         # Reddit OAuth2 client_credentials (현재 등록 소스 없음)
├── configs/
│   ├── sources.json              # 소스 정의 — format·topic·keywordFilter·maxItems (Admin이 GitHub API로 커밋)
│   ├── keyword-filters.json      # 키워드 사전 필터 목록(예: github_trending 의 "ai")
│   ├── paper-filter.json         # arXiv 인용·기관 게이트, HF Papers upvote 임계값
│   ├── backfill/                 # 검토된 텍스트 수정 목록 `{id, field, from, to}`(db:backfill-en --fixes): ko-number-fixes(Phase 2 한국어 숫자)·en-fixes-p7-editions·en-fixes-backfill·ko-fixes-p7(Phase 7 검토)·fixes-p8(Phase 8-1)
│   └── prompts/
│       ├── triage.system.md      # 선별 시스템 프롬프트 (형식별 선정 기준·묶기·중요도·할당·이미 보도함)
│       ├── enrich.system.md      # 가공 시스템 프롬프트 ({{CATEGORIES}} 자리에 categories.md, {{ENGLISH}} 자리에 english.md 삽입)
│       ├── english.md            # 영어 제목·요약 작성 규칙(가공·백필 공용)
│       ├── glossary.en.md        # 한→영 용어집(묶음마다 걸러 유저 메시지에, 성씨·계급표만 시스템 프롬프트에 고정)
│       ├── categories.md         # 분야 6개 정의·경계 규칙 단일 출처 (가공·재분류 공용)
│       ├── repeat.system.md      # 재보도 검사 시스템 프롬프트
│       ├── backfill-en.system.md # 영어 백필 시스템 프롬프트(db:backfill-en)
│       └── enrich.fewshot.json   # 가공 few-shot 6건 (뉴스·Physical AI·리포·모델·논문)
├── .github/workflows/
│   ├── collect.yml               # 외부 크론 dispatch + schedule 백업 → 수집 → app.db 커밋 → deploy dispatch → 소스 헬스 요약
│   ├── backfill-en.yml           # 수동: 영어 백필 dry-run/apply(collect 와 같은 concurrency, 03:50~07:30 KST apply 거부, 입력 fixes·fixes_only 로 수정 목록만 적용) → app.db 커밋 → deploy dispatch
│   ├── traffic.yml               # 매주 월 09:13 KST: 방문 요약(kpi traffic, 시크릿 GOATCOUNTER_API_TOKEN 없으면 공개 카운터) + 영어판 KPI 를 Job Summary 로(커밋 없음)
│   └── deploy.yml                # 정적 빌드 → 산출물 크기 검사(size:report --ci) → 영어 한글 검사(en:hangul-check --ci) → SEO 검사(seo:check --ci) → GitHub Pages 배포 → IndexNow 알림(저장소 변수 INDEXNOW_ENABLED=1 일 때만 — 2026-11-06 켬)
├── data/
│   ├── app.db                    # SQLite DB (db:init/collect로 생성)
│   └── eval/                     # collect --no-save 스냅숏 (git 제외)
├── docs/                         # PRD.md, PRD-github-pages.md, WORK-PLAN*.md, contents-upgrade-plan.md, design/mockups/
├── public/                       # 정적 자산 + 빌드 생성물(search-index/·feed-index/·latest.json)
└── DESIGN.md                     # v2.1 "Edition" 에디토리얼 디자인 토큰/가이드
```

## 아키텍처 / 파이프라인

배치(`scripts/collect.ts`)가 GitHub Actions로 일 1회 실행되어 다음 단계를 수행합니다 (PRD §4, 개편 결정은 contents-upgrade-plan):

1. **수집** — RSS/Atom, 뉴스 목록 HTML(`web` — RSS 없는 소스), HN Algolia, GitHub(토픽 검색 3개 + 트렌딩 페이지), HuggingFace(Daily Papers·트렌딩 모델), arXiv(cs.CL·cs.RO, 인용·기관 게이트)에서 raw item 수집. 소스별 try/catch로 부분 실패 격리. `keywordFilter`가 지정된 소스는 수집 직후 키워드 없는 항목을 버린다(dedup 키도 남기지 않음).
2. **코드 전처리** — `normalize(url)` + `dedup_key`(sha256) 중복 제거(`articles`·`seen_items` 모두 스킵), `trendingScore()` 산출, 소스별 신규 상한(`maxItems`). 신규 후보 + 최근 7일 가공 실패분을 소스별 라운드로빈으로 선별 풀(`TRIAGE_POOL_SIZE`, 180건)에 담되, **비뉴스 2/9·Physical AI 소스(`topic: physical`) 1/9 최소 할당**을 보장한다.
3. **LLM 선별 → 가공 → 재보도 검사** — 선별 1회로 최대 `MAX_PICKS_PER_RUN`(35)건을 고르고 같은 사건을 묶고 중요도(1~5, 형식 안에서 상대 평가)를 매긴다. 선정 기사만 10건씩 묶어 한국어 제목·요약·분야·태그와 영어 제목·요약(같은 호출, 화면 미노출 — 영어판 Phase 1)을 생성한 뒤, 재보도 검사 1회로 새 전개 없는 재보도를 뺀다. 이어서 코드만으로(LLM 호출 없음) 오늘 게재 뉴스끼리 같은 사건을 다시 대조해, 선별이 묶지 못한 보도를 대표 기사의 `related`로 합치고, 최종 게재분의 영어를 코드로 검사해 기각된 기사는 영어만 비운다(한국어 게재는 그대로). 모든 호출은 Message Batches API(50% 할인, 시간 초과 시 일반 호출로 대체), 실행당 비용 상한 `MAX_COST_USD_PER_RUN`($0.1). 회차당 LLM 호출은 보통 6회(선별 1·가공 4·재보도 1). 선별 출력의 세 줄 요약(`brief`)은 합친 뒤 게재분·내용·수치를 코드로 대조해 남은 줄만 `collection_runs.brief_json`에 저장한다(별도 호출 없음, fail-open).
4. **저장** — 선정 기사는 `articles`(+`related_json`: 묶인 다른 매체 보도)·`tags`/`article_tags`, 미선정·재보도 후보와 같은 사건으로 합쳐진 기사는 `seen_items`에 키만 기록. 실행 통계(`llm_calls`/토큰/비용/상태)와 notes(소스별 결과, `형식별 후보→풀→게재`, `할당 미달/초과`, `재보도 제외 N건`, `같은 사건 합침 N건`, `영어 가공 N/M건` 등)를 `collection_runs`에 1행 기록(notes 구분자 `; `). 공개 페이지는 가공을 마친 기사(`summary_ko IS NOT NULL`)만 노출한다.

결과 `data/app.db`를 `deploy/github-pages`에 커밋하고 `deploy.yml`을 dispatch → `npm run build`(prebuild: `initDb --existing`(스키마·sources 동기화) → `export-search-index` → `export-feed-index`(언어별 호 월 조각) → `export-latest`) → `next build` → postbuild(`scripts/postbuild.ts`: 기사 `article/<id>/index.txt` 삭제 → 90일 지난 기사·호의 보관 지면 쓰기·확인) → `out/`을 GitHub Pages에 배포합니다.

### 호(issue)와 1면

- **호 = 그날 수집분.** 기사의 호 날짜는 `created_at`의 KST 날짜(`published_at` 아님). 홈은 최신 호(`getLatestEditionRef`, 공개 기사가 있는 날만), `/edition/[date]`는 그날 호를 `getIssueArticles(date)`로 조회한다. 호수는 실패하지 않은 회차 순번.
- **1면(`buildEdition`, `EDITION_LIMITS`)** — 오늘 호 기사만 쓴다: 리드 1·서브 3·오늘의 브리핑 3(뉴스 축) + 오픈소스·논문 레이더 4 또는 8(비뉴스 축 — 8건 이상이면 두 줄, 5~7건은 4건) = 최대 15건, 사이드바 지금 화제 5(화제 지수 > 0, 중복 허용)·'이 호의 지면'. 리드+서브는 분야 3개 이상(같은 분야 ≤ 2), 브리핑은 분야당 1건(남은 분야가 모자라면 상한을 풀어 채움)이고 리드·서브에 Physical AI가 없으면 1건 우선 배정, 레이더는 오픈소스·모델·논문 각 1위 우선. 부족하면 슬롯이 줄 뿐 다른 호 기사로 채우지 않는다. 그 아래 분야 섹션 밴드(**뉴스만**, 1면 게재분 제외, 분야당 ≤ 4 — 저장소·모델·논문은 레이더와 색인에만)와 누적 전체 기사 색인.
- **주간 레이더(일요일 호만, `buildWeeklyRadar` + `getWeekRadarCandidates`)** — 그 일요일로 끝나는 KST 월~일 7개 호의 비뉴스를 LLM 없이 집계한 상위 ≤10 순위표(1면 아래·섹션 밴드 위, 내비 "주간 레이더"). 같은 대상(owner/repo·org/model·arXiv ID·원제)은 한 번, 형식마다 2건 확보, 4건 미만이거나 한 호에서만 왔으면 숨긴다. 홈과 `/edition/<일요일>`이 같은 함수로 같은 밴드를 만든다.
- 마스트헤드 '귀'는 이번 호 통계(`issueStats`: "이번 호 N건 · 매체 M곳" + 형식 구성), 발행이 늦으면 `IssueDelayNotice`가 "발행 전/발행 지연" 줄을 띄운다.
- **세 줄 요약(`IssueBrief`, 마스트헤드 바로 아래 전폭 띠)** — 그 호 날짜 실행들의 `brief_json`(`getIssueBriefs`)에서 `selectIssueBrief`가 고른다: 이 호 공개 기사를 가리키는 줄만, 같은 날 재수집이면 1면 본문을 더 많이 덮는 후보(같으면 최신), 표시는 1면 위계 순(리드 줄이 첫 줄), 최대 3줄. 2줄 미만이면 띠를 숨긴다(이 기능 전 지난 호 전부). 홈·호 고정 링크 og:description(리드 줄 제외)과 `latest.json`의 `brief`도 같은 줄이다. 1면 슬롯 "오늘의 브리핑"(`Edition.briefs`)과는 다른 것.
- **보관 지면(영어판 Phase 4-3, `src/lib/archive.ts`)** — 호 날짜가 **DB 최신 호보다 90일 이상 앞**인 기사·호(나이 0~89일은 전체 페이지, 벽시계가 아니라 DB 기준이라 같은 app.db 면 산출물이 같다 — 호 썸네일 창과 같은 셈)는 같은 주소에 가벼운 정적 HTML 로 낸다: 기사 ≤ 8KB(폴리오 "보관 지면 · 날짜 · 제N호"·제목·원제·바이라인·요약·원문 버튼·다른 매체 5곳까지·글자 태그·"이 호의 다른 기사 N건", 원문 발췌 없음), 호 ≤ 40KB(마스트헤드 축소판·세 줄 요약·분야별 헤드라인 목록 + "1면" 표시·호 이동). RSC·`_next` 스크립트 없이 공유 CSS·테마 스크립트·GoatCounter 한 줄만. 상세·호 라우트의 `generateStaticParams`가 `getArchivePlan()`으로 보관 대상을 빼고, `npm run build`의 postbuild(`scripts/lib/archive.ts`)가 같은 계획으로 보관 지면을 쓴 뒤 둘이 맞는지 확인한다(어긋나면 빌드 실패). 보관 호로 가는 링크는 일반 `<a>`(`EditionPager`·`loadEdition`의 `archived`), 기사 링크는 원래 `ArticleLink`. 사이트맵·검색 색인은 모든 주소를 그대로 싣는다. 출시 전 대량 수집 호 3개(06-09·07-07·10-06, 약 67~76KB)는 예산 예외. 시안 `docs/design/mockups/archive-article.html`·`archive-edition.html`. 2026-11 기준 06-07·06-09·07-07 호와 그 317건이 이미 보관이고 나머지는 2027-01 부터 차례로 넘어간다.
- **지면 렌더와 페이로드(영어판 Phase 4-1)** — 지면 밴드를 서버 컴포넌트로 그리면 렌더 트리가 RSC 페이로드(`index.txt` + HTML 인라인 두 벌)에 통째로 실린다. 그래서 호 고정 링크는 1면·주간 레이더·섹션 밴드·이 호의 기사를 클라이언트 섬 `EditionBody` 하나로 그리고, 서버는 `buildEdition` 결과를 `packEdition`으로 넘긴다(매체 표 + 색인 조각과 같은 행 인코딩 + 슬롯별 id, 레이더만 URL·메트릭, 태그·원제·묶인 보도 목록 없음). 홈은 Suspense fallback(`FeedFallback`)도 클라이언트 컴포넌트라 FeedClient 와 같은 props 객체를 React Flight 가 한 번만 싣는다. 정적 HTML 은 같은 컴포넌트의 SSR 이라 그대로다 — 섬 안 컴포넌트(Edition·Story·StoryIndex)에 서버 전용 import(db·fs)를 넣지 않는다.

### 라우트 & 렌더링

| 경로                                                                | 페이지                          | 렌더링 / 접근                                                           | 배포 포함    |
| ------------------------------------------------------------------- | ------------------------------- | ----------------------------------------------------------------------- | ------------ |
| `/`                                                                 | 홈(최신 호 지면 + 색인)         | SSG(빌드타임) + 클라 필터 · 공개                                        | ✅           |
| `/article/[id]`                                                     | 상세                            | SSG(generateStaticParams) · 공개 — 90일 지난 기사는 postbuild 보관 지면 | ✅           |
| `/search`                                                           | 검색                            | 정적 셸 + 클라이언트 검색 · 공개                                        | ✅           |
| `/edition/[date]`                                                   | 호 고정 링크(지난 호)           | SSG(generateStaticParams) · 공개 — 90일 지난 호는 postbuild 보관 지면   | ✅           |
| `/en/`, `/en/search`                                                | 영어 홈 / 영어 검색             | SSG + 클라 필터·검색 · 공개(영어판 Phase 5, 2026-11-06 출시)            | ✅           |
| `/en/article/[id]`, `/en/edition/[date]`                            | 영어 상세 / 영어 호             | SSG — 영어 본문이 있는 기사·호만, 90일 지난 것은 영어 보관 지면         | ✅           |
| `/og/edition/[date].png`, `/og/article/[id].png`, `/og/default.png` | 공유 썸네일(og:image)           | 빌드타임 정적 PNG · 공개                                                | ✅           |
| `/sitemap.xml`, `/feed.xml`                                         | 사이트맵 / RSS                  | 빌드타임 정적 XML · 공개                                                | ✅           |
| `/sitemaps/*.xml`, `/en/feed.xml`, `/og/en/**.png`                  | 사이트맵 조각 / 영어 RSS·썸네일 | 빌드타임 정적 · 공개(영어판 Phase 6)                                    | ✅           |
| `/admin`                                                            | 운영 콘솔                       | 로컬 전용(`next dev`) · 인증                                            | ❌ 배포 제외 |
| `/api/admin/sources`, `/api/admin/collect`                          | 소스 커밋 / 재수집 트리거       | 로컬 전용                                                               | ❌ 배포 제외 |
| `/api/health`                                                       | 헬스체크                        | 로컬 전용                                                               | ❌ 배포 제외 |

URL 필터: `?category=<분야 키>`(예: `physical`, 구 값 `Language%20Models`도 받아 줌)·`?source=`·`?tag=`·`?sort=`. 필터가 있으면 지면을 생략하고 결과 목록만 보인다.

## 개발 워크플로우

### 환경 설정

```bash
npm install

cp .env.example .env.local
# .env.local 에 ANTHROPIC_API_KEY 입력 (collect --dry-run 은 키 불필요)
```

### 데이터 파이프라인

```bash
npm run db:init                     # data/app.db 에 7개 테이블 생성 + sources.json 동기화
npm run collect                     # 수집 → 전처리 → 선별 → 가공 → 재보도 검사 → SQLite 배치 1회 (LLM 비용 발생, app.db 변경)
npm run collect -- --dry-run        # 수집 → 선별 풀까지만: notes·풀 구성·오늘 할당·추정 비용 출력 (LLM·API 키·DB 쓰기 없음)
npm run collect -- --no-save        # LLM 단계까지 실제로 돌리되 DB 에 쓰지 않음 → data/eval/run-<시각>.json 스냅숏
npm run collect -- --dry-run --db <path>  # --db 는 dry-run·no-save 전용(예: 배포 브랜치 DB 사본)
npm run triage:compare -- <스냅숏>  # 같은 풀로 개편 전후 선별 비교
npm run db:reclassify               # 구 분야값 재분류(기본 dry-run, --apply 로 백업 후 적용, --only-legacy)
npm run db:backfill-en              # 지난 기사 영어 백필(기본 dry-run — LLM 없음, --apply 로 백업 후 적용, --ids 재시도, --fixes <목록>)
npm run db:backfill-en -- --fixes-only --fixes configs/backfill/<목록>.json  # 텍스트 수정 목록만 미리보기(LLM 없음, --apply 로 백업 후 적용 — 영어 수정은 이 경로만, Actions 는 backfill-en.yml 입력 fixes·fixes_only)
npm run db:fix-published-at         # 한국 매체 published_at +9h 오차 보정(기본 dry-run — 기사 페이지 표본 확인, --apply 로 백업 후 적용, 멱등)
npm run db:reindex                  # FTS5 재색인
npm run kpi                         # 최근 N일 KPI (기본 30) / npm run kpi -- baseline: 콘텐츠 개편 지표 / -- health: 소스 헬스 / -- traffic [days] [--since 날짜]: 방문
npm run social:weekly -- --week <일요일>  # 주간 SNS 키트(data/social/<일요일>/ — 초안·카드, 게시는 사람이)
npm run regress:html -- build <ref|WORKTREE> <dest>  # 같은 app.db 로 Docker 정적 빌드 → out/ 추출 (회귀 비교용)
npm run regress:html -- compare data/regress/baseline <dest> --allow 404.html  # 한국어 대표 12페이지 정규화 비교(--text: 클래스 제외)
```

> 커밋된 `data/app.db`를 바꾸면 배포 브랜치의 일일 수집 커밋과 충돌한다 — 소스·풀·프롬프트 검증은 `--dry-run`/`--no-save`로 한다.

### 개발 서버

```bash
npm run dev       # http://localhost:3000 (export·basePath 미적용, admin/api 동작)
```

### 빌드

```bash
npm run build     # prebuild(initDb --existing·검색 인덱스·latest.json) → 정적 export out/ → postbuild(기사 RSC .txt 삭제·보관 지면)
npm run size:report -- [out] [--base <기준 out>]  # 산출물 크기 표(분류별·페이지 평균 대 예산 기사 40KB·호 150KB), --base 로 경량화 전후 비교, --json
npm run en:hangul-check -- [out] [--ci] [--json]  # 영어 페이지·영어 색인 한글 누출 검사(허용 lang="ko" 요소, 위반이면 종료 코드 1)
npm run seo:check -- [out] [--ci] [--json]        # canonical·hreflang 상호 참조·og·JSON-LD·사이트맵·RSS 정합성(오류면 종료 코드 1)
npm run indexnow -- [out] --dry-run               # IndexNow 로 보낼 URL·본문 확인(--dry-run 없이 돌리면 실제로 보낸다)
```

`output:'export'`라 `npm run start`(`next start`)는 쓰지 않는다. 산출물은 `out/`을 `/global-ai-news` 서브경로로 서빙해 확인한다([WORK-PLAN-github-pages.md](docs/WORK-PLAN-github-pages.md) "전체 검증 방법").

### 테스트

```bash
npm test           # 1회 실행
npm run test:watch # watch 모드
```

### 린트 / 포맷 / 타입체크

```bash
npm run lint
npm run format
npm run typecheck
```

### Docker

```bash
docker compose up --build   # http://localhost:8080/global-ai-news/ (/ 는 여기로 302)
```

`Dockerfile`은 2단계다: `node:22-bookworm-slim`에서 `npm ci` → `npm run build`(deploy.yml과 같은 정적 export, `better-sqlite3`는 이미지 안에서 설치·필요하면 소스 빌드) → `nginxinc/nginx-unprivileged`(비루트, 8080)가 `out/`을 `/global-ai-news/` 아래에서 서빙한다(`docker/nginx.conf`: 슬래시 없는 디렉터리 경로 301, 없는 경로 404 + `404.html`, `_next/static` 1년 immutable·나머지 600초 — GitHub Pages와 같은 동작). 콘텐츠는 빌드 시점 `data/app.db`로 굳으므로 런타임 볼륨·환경변수가 없고, 새 수집분은 `--build`로 다시 굽는다. admin/api는 들어가지 않는다(로컬 `next dev` 전용). og:url·og:image는 배포 주소(`sguys99.github.io`) 절대 URL 그대로다.

## 환경변수

`.env.local`에 설정하며 git에 커밋하지 않습니다 (`.env.example` 참조).

| 변수                                           | 용도                                                                                                                                              | 필수 여부              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `ANTHROPIC_API_KEY`                            | LLM 선별·가공·재보도 검사 (수집 `collect.yml`·`db:reclassify`·`triage:compare`)                                                                   | 필수                   |
| `LLM_MODEL`                                    | 모델 전환 (기본 `claude-haiku-4-5`)                                                                                                               | 선택                   |
| `MAX_PICKS_PER_RUN` / `TRIAGE_POOL_SIZE`       | 1회 게재(가공) 상한 35 / 선별 후보 상한 180 (Actions `vars`로 조정, 비면 코드 기본값)                                                             | 선택                   |
| `MAX_COST_USD_PER_RUN`                         | 1회 LLM 비용 상한 (기본 0.1)                                                                                                                      | 선택                   |
| `LLM_USE_BATCH` / `BATCH_TIMEOUT_MIN`          | Batches API 사용(기본 1) / 배치 대기 상한(기본 25분)                                                                                              | 선택                   |
| `SEMANTIC_SCHOLAR_API_KEY` / `OPENALEX_MAILTO` | arXiv "유명 논문" 게이트의 인용·소속 조회 보강                                                                                                    | 선택                   |
| `REDDIT_CLIENT_ID` / `REDDIT_CLIENT_SECRET`    | Reddit OAuth2 `client_credentials` (현재 Reddit 소스 없음)                                                                                        | 선택                   |
| `GITHUB_PAT`                                   | 수집: GitHub API 인증(레이트리밋 완화, CI는 `GH_SEARCH_PAT` 또는 `GITHUB_TOKEN`) / 로컬 admin: `sources.json` 커밋 + `workflow_dispatch`          | 선택                   |
| `GITHUB_REPO` / `GITHUB_BRANCH`                | admin GitHub 연동 대상 `owner/repo` / 브랜치 — **로컬 admin 전용**                                                                                | 선택 (GitHub 연동 시)  |
| `ADMIN_PASSWORD`                               | 운영자 인증 — **로컬 admin 전용**                                                                                                                 | 필수 (로컬 Admin 사용) |
| `RECLASSIFY_MAX_COST_USD`                      | `db:reclassify` 예상 비용 상한 (기본 0.5)                                                                                                         | 선택                   |
| `BACKFILL_MAX_COST_USD`                        | `db:backfill-en` 예상 비용 상한 (기본 1). Actions `backfill-en.yml` 은 같은 이름 `vars`, 배치 대기는 `vars.BACKFILL_BATCH_TIMEOUT_MIN`(기본 60분) | 선택                   |
| `GOATCOUNTER_API_TOKEN`                        | GoatCounter 읽기 전용 API 토큰(`npm run kpi -- traffic` 국가·유입 경로, Actions `traffic.yml` 은 같은 이름 시크릿). 비우면 공개 카운터 모드       | 선택                   |
| `INDEXNOW_ENABLED`                             | Actions 저장소 변수(`vars`) 전용 — `1` 이면 `deploy.yml` 이 배포 뒤 IndexNow 알림(2026-11-06부터 `1`, 비우면 건너뜀). `.env` 에는 두지 않는다     | 선택                   |

## 데이터 모델

SQLite 7개 테이블 (DDL: `scripts/lib/schema.sql`, 상세: PRD §5):

- `sources` — 소스 메타 (`configs/sources.json`과 `syncSources`로 동기화). **`format`**(`news|oss|model|paper`, 기본 `news`) 컬럼이 기사 형식의 단일 저장처 — 기사는 JOIN으로 읽어 지난 기사에도 소급된다. sources.json에서 빠진 소스는 기사가 없으면 삭제, 있으면 `enabled=0`.
- `articles` — 선별된 기사: 수집 원본 + LLM 가공 결과 + `related_json`(같은 사건의 다른 매체 보도) + `engagement_json`(수집 시점 메트릭: stars·stars_today·language·likes·downloads·params·ups 등) + `follow_up_of`(이전 보도 `articles.id` — 재보도 검사의 후속 판정 중 코드 확인을 통과한 짝, FK 없음·역방향 인덱스 `articles_follow_up_of`, 2026-10-31 이전 기사는 없음). `category`는 분야 키 6개 중 하나.
- `seen_items` — 선별에서 떨어지거나 재보도로 빠지거나 같은 사건으로 합쳐진 후보의 dedup 키(본문 미저장, 30일 보존)
- `tags`, `article_tags` — 태그 다대다 매핑
- `articles_fts` — FTS5 가상 테이블 (트리거로 동기화·`db:reindex`. 공개 검색은 빌드 시 만든 FlexSearch 인덱스를 쓴다)
- `collection_runs` — 배치 실행 이력 (토큰·비용·상태·notes) + `brief_json`(세 줄 요약 `[{id: articles.id, text}]`, 없으면 NULL — `ensureSchema` 마이그레이션)

**분야(category, LLM 분류)** — 저장값은 안정 키, 표시명·코드·순서는 `src/lib/labels.ts`(`CATEGORIES`·`CATEGORY_LABELS`·`CATEGORY_CODES`), 정의·경계 규칙은 `configs/prompts/categories.md`가 단일 출처:

| 키         | 표시명        | 코드 | 범위 (경계 규칙: 번호가 앞선 쪽 우선 — physical > agent > llm·oss > research > industry) |
| ---------- | ------------- | ---- | ---------------------------------------------------------------------------------------- |
| `llm`      | LLM           | LLM  | 파운데이션·멀티모달·생성 모델 자체                                                       |
| `agent`    | 에이전트      | AGT  | 에이전트 자체·프레임워크·MCP·코딩 에이전트(에이전트가 쓰는 도구는 `oss`)                 |
| `physical` | Physical AI   | PHY  | 로보틱스·휴머노이드·VLA·자율주행 — 로봇이 주제면 투자·논문·저장소여도 최우선             |
| `oss`      | 오픈소스·도구 | OSS  | 오픈소스·개발 도구·SDK·학습/서빙 인프라(구 Dev Tools·MLOps)                              |
| `research` | 연구·논문     | RES  | 논문·벤치마크·기술 리포트                                                                |
| `industry` | 산업·정책     | BIZ  | 투자·인수·규제·시장·칩·데이터센터 등 나머지 비즈니스                                     |

구 값(`Language Models`·`Agents`·`Dev Tools`·`MLOps`·`연구·논문`·`산업·정책`)은 `LEGACY_CATEGORY_MAP`으로 읽을 때 변환한다.

**형식(format, 소스 속성 — LLM 비용 없음)** — `FORMATS`·`FORMAT_LABELS`·`FORMAT_BADGES`: `news`(뉴스, 배지 없음) · `oss`(오픈소스, `REPO` — GitHub) · `model`(모델, `MODEL` — HF 모델) · `paper`(논문, `PAPER` — arXiv·HF Papers·Takara TLDR). 소스 설정의 `topic: "physical"`은 선별 풀 할당용 힌트일 뿐 DB에 저장하지 않는다.

핵심 타입: `RawItem`(수집 원본)·`ArticleCard`(렌더 DTO, `format` 포함) → `src/lib/types.ts`, `triageSchema`·`enrichBatchSchema`·`repeatCheckSchema`(LLM 출력 zod/v4) → `scripts/lib/schema.ts`.

## LLM 가공

LLM 호출은 채팅 엔드포인트가 아니라 **배치 파이프라인** 안에서만 일어나며, 3단계(+ 선별 출력에 얹은 세 줄 요약)로 나뉩니다(4번 같은 사건 합치기·6번 영어 품질 검사는 호출 없이 코드만 돈다).

1. **선별**(`scripts/lib/triage.ts`) — 후보 풀(최대 180건)을 `번호 | 형식 | 매체 | 날짜 | 화제 | 제목 | 발췌` 한 줄씩 1회 호출로 보내, 최대 35건 선정·같은 사건 묶기(`duplicates`, 모델 파생본·논문 보도 포함)·중요도(같은 형식 후보끼리 상대 평가)·`already_reported`를 받는다. 유저 메시지는 "오늘 후보 구성·오늘 할당 → 이미 보도함 → 오늘 후보" 순이다. 할당 숫자의 단일 출처는 `PICK_QUOTAS`(비뉴스 8·형식별 1·Physical AI 3, 상한 `ceil(35/4)`=9)이며 `pickTargets`가 풀 구성에 맞춰 줄여 넣는다. "이미 보도함"은 최근 3개 호 게재 제목(`loadReportedHeadlines`). 할당 미달·초과·논문 분야 쏠림은 최종 게재분 기준으로 notes에 경고만 남긴다. 파싱(`triageParseSchema`)은 형태만 보고(모델에 보내는 스키마는 그대로), `resolvePicks`가 중요도를 반올림해 1~5로 보정하고 정수가 아니거나 풀 범위 밖인 번호는 그 값만 버린다(notes `선별 값 보정 N건(…)`).
2. **가공**(`scripts/lib/enrich.ts`) — 선정 기사만 10건씩 묶어 한국어 제목·요약·분야·태그와 영어 `title_en`·`summary_en`을 받는다. 입력에 `[형식]` 줄과 분리된 `[토픽]` 줄(분류용, 기능 근거 아님)을 넣고, 형식별 요약 가이드(뉴스·리포·모델·논문)를 따른다. 영어는 한국어 번역이 아니라 원문에서 쓰며, 규칙은 `english.md`(`{{ENGLISH}}`), 용어집 `glossary.en.md`는 묶음 입력에 키가 나온 항목만 유저 메시지 `[용어집]` 블록으로 붙인다(`glossary.ts`). 출력은 `id`·`source_title`(원문 제목 사본)을 본문보다 먼저 쓰고, `resolveEnrichments`가 그 제목으로 기사 짝을 확인해 번호가 밀린 결과를 제 기사로 돌린다(notes `기사 번호 어긋남 N건(…)`) — `id`가 맨 뒤였을 때 요약이 다른 기사에 저장된 일이 있다(2026-12-08·12-16 호 8건). 스키마에는 영어 길이·한글 제한을 두지 않는다(파싱 실패는 묶음 10건을 통째로 버린다 — 기사 단위 검사는 6). 한국어 쪽 제약(제목 60자·태그 1~5개·분야 6키)도 모델에 보내는 스키마 설명에만 보이고 파싱(`enrichBatchParseSchema`)은 형태만 본다 — `guardEnrichment`가 기사별로 제목 61~80자는 게재(notes `한국어 제목 60자 초과 N건`), 80자 초과·분야 키 밖은 그 기사만 미가공(7일 재심사, notes `…(재시도)`), 태그 6개 이상은 앞 5개로 줄인다.
3. **재보도 검사**(`scripts/lib/repeatCheck.ts`) — 가공된 `title_ko`+요약 첫 문장을 최근 3개 호 게재분과 1회 호출로 대조해, 새 전개 없는 재보도(`repeats`)를 게재에서 뺀다(묶음 포함 → `seen_items`, 재심사 행은 삭제). 후속 보도(`followups`)는 유지하고, 짝지은 이전 보도에 `follow_up_of`로 잇는다(추가 호출 없음 — 상세 페이지 사건 타임라인이 양방향으로 읽는다). 모델의 재보도 판정은 코드로 다시 확인한다(`confirmRepeats`) — 두 기사가 내용어(`textTokens.ts`, 일반어·분야어 제외, 회사는 몇 개가 겹쳐도 1개 — 제휴·인수·투자처럼 상대가 있는 사건만 2개)를 2개 이상 함께 쓰지 않으면 판정을 기각하고 싣는다(notes `재보도 판정 기각 N건`). 후속 판정도 같은 확인(`confirmFollowups`, 기준 2 + 회사·숫자가 아닌 공유 낱말 1개 이상 — 회사·버전 번호만 겹치는 같은 제품군의 다른 출시를 잇지 않게)을 통과해야 잇고(기각은 링크 없이 게재, notes `후속 판정 기각 N건`), 저장은 자기 자신·비공개 이전 보도를 거른다(notes `후속 보도 연결 N건`). 호출·검증·연결 실패 시 전부 게재(fail-open). 번호는 파싱(`repeatCheckParseSchema`)에서 number로만 받고 `resolveRepeats`가 짝마다 거른다 — 잘못된 번호 하나가 판정 전체를 버리지 않는다.
4. **같은 사건 합치기**(`scripts/lib/sameEvent.ts`, 코드만 — LLM 호출 없음) — 선별이 같은 사건의 두 보도를 묶지 못해 리드와 같은 사건이 브리핑에 실리는 일을 막는다. 재보도 검사 뒤 오늘 게재분 중 **뉴스끼리** 같은 입력(제목+요약 첫 문장)의 내용어를 대조하되 재보도 확인(2)보다 훨씬 엄격하다: 그날 게재분 4건 이상이 쓰는 주제어(행사명·장소·회사)는 빼고, 남은 증거 ≥ 4·짧은 쪽 내용어의 50% 이상·제목끼리 증거 ≥ 2·회사/숫자 아닌 낱말과 숫자·로마자 표지(금액·모델명) 각 1개 이상. 대표는 1면 편집 순(중요도 → 화제 → 최신)의 첫 기사이고, 다른 기사는 대표와 직접 같아야 합친다(사슬 없음). 합쳐진 기사(와 그 묶음)는 대표의 `related_json`·`seen_items`로 가고, 후속 보도 연결은 대표에 없을 때 대표가 받는다. 합친 뒤의 게재분으로 할당 경고를 센다. notes `같은 사건 합침 N건`(실패 시 `같은 사건 합침 실패(그대로 게재): …`). `collect.ts`의 `mergedInto`(합쳐진 풀 번호 → 대표)로 선정 id를 참조하는 다른 출력(세 줄 요약)을 대표로 옮긴다.
5. **세 줄 요약**(`scripts/lib/brief.ts`) — 선별 출력의 `brief`(picks 뒤 필드, 핵심 5줄 `{id, text}`)를 같은 사건 합치기 뒤 코드로 거른다: 게재되는 선정(묶음 번호는 대표로, 합쳐진 선정은 `representativeOf` = `mergedInto`로 대표로)만, 줄의 내용어가 그 기사 가공 제목·요약과 겹치고 다른 게재 기사가 더 겹치지 않을 것(번호 착오 제거), 줄의 숫자가 모두 그 기사 한국어 텍스트에 있을 것(아니면 그 기사 `title_ko`로 교체 — 영문 금액 단위 환산 오류). 앞에서 3줄, 2줄 미만이면 생략. 저장은 실행 기록 INSERT 뒤 별도 UPDATE(실패해도 회차 무영향). notes `세 줄 요약 N줄(…)`/`세 줄 요약 생략: …`.
6. **영어 품질 검사**(`scripts/lib/englishCheck.ts`, 코드만 — `enrich.ts` `resolveEnglish`가 단일 자리) — 같은 사건 합치기 뒤 최종 게재분(재심사 행 포함, 재보도·합쳐진 기사 제외)만 검사한다. 한글 → 길이(제목 20~110자·요약 8~90단어) → 숫자 순으로 처음 걸린 사유로 기각하고, 기각된 기사는 `title_en`·`summary_en`을 NULL로 저장한다(영어만 fail-closed, 한국어 게재 무영향). 숫자 근거는 원문 제목 + 모델에 준 발췌뿐이다(한국어 요약은 같은 단위 오류를 공유해 뺀다) — 만·억·조/million·billion·K·M·B를 값으로 환산하고, 금액은 단위·통화까지 맞아야 한다. 같은 대조를 `title_ko`·`summary_ko`에도 돌려 경고만 남긴다. notes `영어 가공 N/M건`·`영어 기각 K건(한글 a·숫자 b·길이 c)`·`한국어 숫자 불일치 N건(예시)`(검사 예외 시 `영어 검사 실패(영어 비움): …` — 영어 전부 NULL, 회차 계속). `npm run kpi`·admin이 이 notes와 DB 영어 보유율을 읽는다(`src/lib/englishKpi.ts`). `--no-save` 스냅숏 `englishCheck`에 기사별 결과가 남는다.

- 호출 계층: `scripts/lib/llm.ts` — Message Batches API로 제출, `BATCH_TIMEOUT_MIN` 초과·개별 실패 시 일반 호출로 1회 재시도. 출력은 구조화 출력(`output_config.format`)으로 받고 zod 로 검증한다.
- 프롬프트: `configs/prompts/triage.system.md`(선별), `enrich.system.md` + `categories.md`(`{{CATEGORIES}}`) + `english.md`(`{{ENGLISH}}`) + `enrich.fewshot.json` + 걸러 낸 `glossary.en.md`(가공), `repeat.system.md`(재보도) + 가변 유저 메시지 (PRD §7)
- 비용 절감: 코드 선필터(신규·소스별 상한·키워드 필터) → LLM 선별(35건 이하) → 묶음 가공(지시문 반복 제거) → Batches 50% 할인 → 실행당 비용 상한. 프롬프트 캐싱은 아직 쓰지 않는다 — 영어 규칙이 들어가 가공 시스템 프롬프트가 약 6,984토큰으로 Haiku 4.5 캐시 하한(4,096)을 넘었으므로 영어판 Phase 9 후보다.
- 비용 기록: `scripts/lib/cost.ts`(Haiku 단가 $1/$5 per M, 배치 50%) → `collection_runs` 실행마다 1행 기록

## 주요 경로 별칭

`tsconfig.json`에 `@/*` → `./src/*` 별칭이 설정되어 있습니다.

- `@/lib/db` → `src/lib/db.ts`
- `@/lib/types` → `src/lib/types.ts`
- `@/lib/paths` → `src/lib/paths.ts`
- `@/components/Story` → `src/components/Story.tsx`

> `scripts/`는 별도 tsx 실행 영역으로 `@/*` 별칭 대상이 아니며 상대 경로를 사용합니다(`../src/lib/*` import 는 허용 — 예: labels·paths). `src/`는 `scripts/`를 import 하지 않습니다.

## shadcn/ui 컴포넌트 추가

```bash
npx shadcn@latest add card dialog input
```

설정(`components.json`):

- style: `new-york`
- baseColor: `zinc`
- Tailwind v4 사용 → `tailwind.config`는 빈 문자열

## 디자인 가이드 (DESIGN.md)

프로젝트 루트의 `DESIGN.md`(v2.1 "Edition", 2026-10-30 콘텐츠 개편 반영)는 매일 발행되는 한 호(號)처럼 읽히는 에디토리얼 뉴스 리더 UI 스타일 가이드입니다. 시안 원본은 `docs/design/mockups/`(1면 최신 시안 `front-v3.html`).

- **UI 마크업/스타일링 작업 전 반드시 `DESIGN.md`를 참조**합니다.
- 디자인 토큰은 `src/app/globals.css`에 CSS 변수로 매핑되어 있습니다(Tailwind v4 `@theme inline` — 단일 출처). 글자 크기 토큰(`--text-*`)을 바꾸면 `src/lib/utils.ts`의 `FONT_SIZE_TOKENS`도 함께 고친다(`utils.test.ts`가 검사).
- 핵심 원칙: **편집 위계**(마스트헤드·귀 → 1면 리드·서브·오늘의 브리핑 + 사이드바 지금 화제·이 호의 지면 → 오픈소스·논문 레이더 → 분야 섹션 밴드 → 전체 기사)와 **데이터 신호**(중요도 도트·화제 바·분야 키커·형식 배지)가 시각 언어. 뉴스프린트 종이 `#f4f4f1` + 잉크 `#141519`, **강조색은 코발트 `brand` 하나**(키커·순위·활성 밑줄·hover 제목 — 채움 버튼은 잉크). **형식 배지(`FormatBadge`, REPO·MODEL·PAPER)는 잉크 1px 아웃라인·코발트 금지**, 뉴스에는 붙이지 않는다. 굵은 잉크 괘선(`rule`)으로 구획하고 카드 박스·그림자·그라데이션은 쓰지 않음. 서체는 **Hahmlet**(세리프 헤드라인, `next/font/google` 자체 호스팅) + **Pretendard**(본문). 한글은 `word-break: keep-all`. 다크는 심야 잉크블루 `#0f1118` + 밝은 코발트 `#93a3ff`. 날짜는 `src/lib/labels.ts`로 KST 고정 표기(홈 1면·섹션은 상대 시각, 레이더는 날짜 생략). 모바일 앱 셸(상단 바 + 하단 탭 바 + 필터 바텀시트)·44px 터치 타깃·safe-area는 유지.

## Claude 에이전트 목록

`.claude/agents/` 에 프리셋 에이전트가 준비되어 있습니다.

### Dev 에이전트

| 에이전트               | 용도                                 |
| ---------------------- | ------------------------------------ |
| `development-planner`  | ROADMAP.md 작성 및 개발 계획 수립    |
| `nextjs-app-developer` | Next.js App Router 구조 설계 및 구현 |
| `starter-cleaner`      | 스타터킷 보일러플레이트 정리         |
| `ui-markup-specialist` | UI 컴포넌트 마크업 및 스타일링       |
| `code-reviewer`        | 코드 리뷰                            |

### Docs 에이전트

| 에이전트        | 용도                   |
| --------------- | ---------------------- |
| `prd-generator` | PRD 문서 생성          |
| `prd-validator` | PRD 기술적 타당성 검증 |

> 참고: `backend-developer` 에이전트는 FastAPI/LangGraph 전용이므로 본 프로젝트에서는 사용하지 않습니다.

## 코딩 컨벤션

- TypeScript strict 모드 준수
- Next.js App Router: 서버 컴포넌트 기본, 인터랙션이 필요한 경우에만 `"use client"`
- 스타일: TailwindCSS 유틸리티 + shadcn/ui 프리미티브, `cn()`으로 클래스 병합
- 공개 페이지에 반복되는 긴 클래스 묶음은 `globals.css` `@layer components`의 짧은 컴포넌트 클래스(`<영역 2글자>-<부분>`: `sg-` 신호·`st-` 스토리·`ed-` 지면·`ar-` 기사·`fb-` 필터·`sh-` 셸·`ui-` 버튼, 규칙은 그 파일 머리 주석)로 둔다 — 정적 페이지 무게(영어판 Phase 4-1). 덮어쓰기·조건부 클래스는 유틸리티로 남기고(`@utility` 금지 — utilities 층이 이겨야 한다), 공개 페이지 아이콘은 lucide 대신 `Icon`. 이름 오타·미사용은 `componentClasses.test.ts`가 잡는다
- UI 작업 시 `DESIGN.md`의 디자인 토큰과 원칙을 우선 적용
- 경로 별칭 `@/*` 사용 (상대 경로 지양). 단 `scripts/`는 상대 경로
- 소스 정의는 `configs/sources.json`으로 관리 (코드 하드코딩 금지 — GitHub 검색 쿼리도 `url`에)
- 분야·형식 키/표시명은 `src/lib/labels.ts`, 분야 정의는 `configs/prompts/categories.md`에서만 관리
- 화면 문구는 `src/lib/messages/<영역>.ts`(`defineMessages({ ko, en })`)에만 둔다 — 컴포넌트·뷰에 한글을 직접 쓰면 `noHardcodedHangul.test.ts`가 실패한다. 서버 컴포넌트는 `locale` prop, 클라이언트 컴포넌트는 `useLocale()`·`useMessages()`, 내부 링크는 `localePath(locale, …)`
- 공개 페이지 무게(Phase 4-1): 모든 페이지에 반복되는 클라이언트 조각은 섬 하나로 묶는다(셸 = `ShellChrome`) — 클라이언트 컴포넌트마다 RSC 에 모듈 참조 행(약 270B)이 붙고, 서버 컴포넌트의 렌더 트리는 RSC 에 통째로 실린다. 반복 목록을 서버에서 그릴지 섬에 값으로 넘길지는 RSC 크기로 고른다(`RelatedStories`)
- 기사 페이지 링크는 `ArticleLink`(일반 `<a>`, prefetch 없음 — `next/link`·`router` 로 기사에 가지 않는다) — 기사 `.txt` 는 빌드 후 지운다(`scripts/postbuild.ts`). `ArticleLink.test.tsx`가 `/article/` 내부 경로를 직접 만드는 코드를 막는다. 호 링크를 새로 그릴 때는 보관 호(`isArchivedIssueDate`)면 일반 `<a>`(`BASE_PATH` + 경로)로 — 보관 지면에는 `.txt` 가 없다
- 영어판 페이로드(RSC·색인)에는 한글을 싣지 않는다 — 매체는 `englishSource`(labels.ts: name = 영문명, nameEn 키 없음, 칩 묶음·표시 그대로), 한국어 가공 텍스트·한글 태그·묶인 보도 한글 제목은 뗀다. 영어 페이지의 한국어는 `lang="ko"` 요소(원제 줄·`한국어` 전환 링크)뿐이고 `en:hangul-check`(deploy.yml)가 검사한다. 영어 JSON-LD(Phase 6)도 같은 규칙이고 `seo:check`가 필수 필드를 검사한다
- 보관 지면(`src/lib/archivePage.ts`)은 Tailwind 유틸리티를 쓰지 않고 `@layer components` 클래스만 쓴다(globals.css 끝 "보관 지면" 블록) — `archivePage.test.ts`가 검사
- 런타임 경로 상수는 `src/lib/paths.ts`, 설정 파일은 `configs/`에서 관리
- DB 조회는 `src/lib/db.ts`를 통해 readonly로 접근
- 환경 변수는 `.env.local` 사용 (git에 커밋하지 않음)
- 커밋 전 `npm run lint && npm run typecheck && npm test` 실행 권장 (DB 테스트는 `better-sqlite3` 빌드와 같은 Node 버전에서)
