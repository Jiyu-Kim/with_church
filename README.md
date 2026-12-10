# 위드교회 (W1th Church) 홈페이지

경기 용인시 수지구 상현동에 위치한 **위드교회(W1th Church)** 공식 웹사이트입니다.
빌드 도구 없이 HTML/CSS/Vanilla JS만으로 구성되어 있어 Vercel(정적 호스팅)에 그대로 배포됩니다.

배포 URL: https://with-church.com/ (도메인: 카페24 구매, DNS → Vercel)
- `www.with-church.com`, `w1th-church.vercel.app` → `with-church.com` 으로 308 리다이렉트
- GitHub Pages(`jiyu-kim.github.io/with_church`)는 비활성화됨

---

## 1. 디렉토리 구조

```
/
├── index.html              # 메인(홈) 페이지
├── 404.html                # 존재하지 않는 경로에 응답하는 404 페이지
├── robots.txt, sitemap.xml # 검색엔진용
├── pages/
│   ├── about/              # 인사말, 섬기는 사람들, 예배 시간, 예배 장소, 찾아오시는 길
│   ├── worship/            # 주일 / 금요 / 새벽 묵상 영상
│   ├── school/             # children, teens, youth
│   └── events/             # 교회소식 (행사 사진)
├── assets/
│   ├── css/style.css       # 전체 스타일시트
│   └── js/
│       ├── main.js         # 공통 헤더(NAV)/푸터 + YouTube 헬퍼
│       ├── config.js       # API 키 (Naver Maps, YouTube)
│       └── directions.js   # 찾아오시는 길 — 네이버 지도
├── src/                    # 이미지 (로고, 인물/장소/교회학교 사진, OG 이미지)
└── README.md
```

---

## 2. API 키 (`assets/js/config.js`)

이 사이트는 **네이버 지도**와 **유튜브 Data API**를 사용합니다. 두 키 모두
도메인/리퍼러 제한이 가능하므로 `assets/js/config.js` 에 직접 두고 그대로 커밋하는 것이
업계 표준이고, 본 프로젝트도 그렇게 운영합니다.

키 발급/제한 (각 콘솔에서 *반드시* 도메인 제한 설정해야 함):
- **Naver Maps Client ID**: Naver Cloud Console → Maps Dynamic Map → "Web 서비스 URL" 에 `http://localhost:8000`, `https://with-church.com`, `https://w1th-church.vercel.app`, `https://jiyu-kim.github.io` 등록
- **YouTube Data API v3 Key**: Google Cloud Console → API 키 → HTTP 리퍼러 제한 `http://localhost:8000/*`, `https://with-church.com/*`, `https://w1th-church.vercel.app/*`, `https://jiyu-kim.github.io/*`

> ⚠️ **절대 커밋 금지**: Naver Maps 의 "Client Secret"(서버용). 본 사이트는 클라이언트 사이드만 사용하므로 Secret 자체가 필요 없습니다.

키가 없거나 placeholder 상태일 때 graceful fallback:
- 지도 페이지 → "지도를 불러올 수 없습니다" 안내 + 네이버/카카오 외부 링크 버튼은 정상
- 주일/금요/새벽 묵상 영상 → 갤러리 대신 단일 플레이리스트 임베드(폴백)

## 3. 로컬에서 미리보기

지도/YouTube API 키가 `http://localhost:8000` 에만 허용되어 있으므로 8000 포트로 정적 서버를 띄워 주세요.

```bash
cd with_church
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

---

## 4. 콘텐츠 편집 가이드

페이지 내용은 **각 HTML 파일에 직접** 작성되어 있습니다 (검색엔진이 내용을 읽을 수 있도록).

| 내용 | 수정할 파일 |
|---|---|
| 인사말 | `pages/about/intro.html` |
| 섬기는 사람들 | `pages/about/people.html` (`person-card` 블록 추가/수정) |
| 예배 시간 표 | `pages/about/service.html` (`<tbody>` 의 `<tr>`) |
| 교회학교 소개·시간·장소 | `pages/school/children.html`, `teens.html`, `youth.html` |
| 하단(푸터) 주소·전화·헌금 계좌 | `assets/js/main.js` 의 `FOOTER_TEXT` (모든 페이지 공통) |
| 상단 메뉴 | `assets/js/main.js` 의 `NAV` 배열 |

> 예배 시간·장소·주소는 여러 곳에 나옵니다. 바꿀 때는 예배 시간 표, 교회학교 페이지,
> 찾아오시는 길, 푸터, `index.html` 의 JSON-LD, 각 페이지 `<meta name="description">` 을 함께 확인하세요.

### 인물 사진 추가/교체
- 위치: `src/people/`, 파일명 규칙: **`<이름>_프로필_사진.jpeg`** (직분 제외, 이름만)
- `pages/about/people.html` 의 `<img src="../../src/people/<이름>_프로필_사진.jpeg">` 와 파일명을 정확히 일치시켜 주세요.

### 예배 영상 (YouTube 플레이리스트) 교체
- 주일: `pages/worship/sunday.html` 의 `W1TH.embedPlaylistGrid(...)`
- 금요: `pages/worship/friday.html`
- 새벽 묵상: `pages/worship/dawn.html`
- 홈의 "최근 주일 예배"는 `index.html` 의 `W1TH.embedLatestVideo(...)` — 주일 플레이리스트에서 가장 최근 추가된 영상을 자동 표시

---

## 5. 새 페이지 추가 방법
1. `pages/<영역>/<파일>.html` 생성 — 기존 페이지(예: `pages/about/intro.html`)를 복사해 구조 유지
2. `assets/js/main.js` 상단의 **`NAV` 배열**에 항목 추가
3. 모든 자산 경로는 페이지 깊이에 맞춘 **상대 경로**(`../../assets/...`) 사용
4. `sitemap.xml` 에 URL 추가, `<head>` 의 canonical/og 태그를 `https://with-church.com/...` 로 작성

---

## 6. 배포

리포지토리: `https://github.com/Jiyu-Kim/with_church.git`

- Vercel 프로젝트 `w1th-church` 가 GitHub 리포와 연결되어 있어 `main` 에 push 하면 자동으로 프로덕션 배포됩니다 (약 30초).
- 다른 브랜치/PR 을 push 하면 Preview URL 이 생성됩니다 (Vercel 로그인 필요).
- 빌드 스텝 없음 (Framework Preset: Other, 루트 디렉토리를 그대로 서빙).
- 도메인을 바꾸면 canonical/og 태그, `sitemap.xml`, `robots.txt`, 그리고 Naver/YouTube 키의 허용 도메인도 함께 바꿔야 합니다.
- 네이버 서치어드바이저 소유 확인 태그가 `index.html` `<head>` 에 있습니다 — 삭제하지 마세요.

---

## 7. 디자인 토큰

| CSS 변수 | HEX | 용도 |
|---|---|---|
| `--color-primary` | `#3252a7` | 메인 브랜드 (헤더 강조, CTA) |
| `--color-primary-soft` | `#5f72a7` | 보조 강조 (서브 헤딩) |
| `--color-primary-pale` | `#a9b6d7` | 라이트 강조 (구분선) |
| `--color-bg` | `#e8ebf0` | 섹션 배경 |
| `--color-surface` | `#ffffff` | 카드/콘텐츠 배경 |
| `--color-text` | `#171717` | 본문 |
| `--color-text-muted` | `#6d6d6d` | 보조 텍스트 |
| `--color-text-subtle` | `#404040` | 헤딩/푸터 |
| `--color-border` | `#acacac` | 경계선 |

- 한글 본문 폰트: **Pretendard** (CDN), 미사용 시 Apple SD Gothic Neo / Noto Sans KR 폴백
- 반응형 브레이크포인트: 모바일 ≤ 768px, 태블릿 ≤ 1024px, PC > 1024px

---

## 8. 라이선스 / 문의

위드교회 내부 자산입니다. 사이트 관련 문의는 푸터의 교회 전화 번호로 연락 주세요.
