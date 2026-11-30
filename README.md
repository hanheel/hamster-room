# hamster-room

Three.js로 만든 아이소메트릭 방 블로그 랜딩

- 방은 흑백, 캐릭터 주변 원 안쪽만 컬러 (render target + full-screen shader)
- WASD 이동, Space 점프 (침대·의자·소파·테이블 위로 올라감), ↑↓ 링크 선택, Enter로 해당 오브젝트까지 이동

## 실행

```bash
pnpm install
pnpm dev
```

## 글 쓰기·지우기

- 쓰기: `src/content/posts/<slug>.md` 파일 추가. 파일 이름이 주소(`#/blog/<slug>`)가 됨
- 지우기: 해당 md 파일과 `public/posts/<slug>/` 이미지 폴더 삭제
- 이미지: `public/posts/<slug>/`에 넣고 본문에서 `![설명](/posts/<slug>/파일명)`으로 참조

```md
---
title: "글 제목"
date: 2026-12-01
category: "공부/네트워크"
tags: ["CORS", "브라우저"]
summary: "목록에 보이는 한두 줄 요약"
---

본문 (마크다운)
```

티스토리 글은 `node scripts/import-tistory.mjs`로 다시 가져올 수 있음 (이미 있는 파일은 건너뜀, `--force`면 덮어씀)

## 구조

```
src/
├─ main.ts                  # 모듈 조립, 렌더 루프
├─ blog/                    # posts(md 읽기), router(#/blog), blogView(목록·본문)
├─ content/posts/*.md       # 글
├─ config/links.ts          # 링크 주소, 태그 위치, 도착 지점
├─ scene/
│  ├─ setup.ts              # renderer, camera, light
│  ├─ primitives.ts         # box·cylinder 빌더, material 캐시
│  └─ room/                 # shell, bed, desk, bookshelf, lounge, plant
├─ character/
│  ├─ hamster.ts            # 모델
│  ├─ walkAnimation.ts      # 방향 전환, 발 내딛기, 뒤뚱임
│  └─ controller.ts         # 키보드 조작, 자동 배회, 목적지 이동
├─ physics/
│  ├─ colliders.ts          # 충돌 영역 + 윗면 높이
│  └─ characterBody.ts      # 이동 충돌, 점프, 중력
├─ effects/
│  ├─ colorReveal.ts        # 흑백 + 원형 컬러 후처리
│  └─ shaders/
├─ ui/                      # pills, tags, toast
├─ input/keyboard.ts
└─ styles/main.css
```

가구 좌표는 `[x, depth, up]` 순서의 방 좌표를 쓴다 (`scene/primitives.ts` 참고)
