<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Obsidian 글 표지

글을 발행해 달라는 요청을 받으면 먼저 `/Users/jayden/Obsidian-vault/05_Thoughts`의 원문 전체를 읽고, 그 글만의 결론을 한 문장으로 잡는다. 결론을 가장 또렷하게 보여 주는 상황이나 선택을 원문에서 찾고, 익숙한 사물과 눈에 보이는 동작이나 변화 한 가지로 표현한다. 글 속 상황을 직접 보여 주는 편이 더 잘 읽히면 그 장면을 사용한다.

- 흰색 `#FFFFFF` 배경에 검은 선만 사용한다. 색, 회색 면, 음영, 질감, 테두리, 글자, 로고는 쓰지 않는다.
- 인물보다 사물의 상태 변화, 대비, 배치를 활용한 비유를 우선한다. 비유는 장면만 보아도 무엇이 일어나는지 읽혀야 한다. 인물이 꼭 필요한 장면에서만 남성 인물을 사용한다.
- 제목과 본문을 가리고 그렸던 의도를 떠올리지 않은 채 검토한다. 어떤 사물이 보이고 무엇이 달라지는지 짧은 한 문장으로 설명할 수 있어야 한다. 핵심 동작이 모호하거나 비유를 풀어 설명해야 읽히면, 선이나 장식을 더하기 전에 글 속의 더 구체적인 상황으로 소재를 바꾼다.
- 가로 16:9, 기본 1280 × 720 PNG. 중앙에 주제 하나를 두고 바깥에는 흰 여백을 넉넉히 남긴다. 공유 카드 크기에서도 선과 형태를 읽을 수 있어야 한다.
- 표지 한 장을 원본 글의 제목·날짜 아래와 링크 공유 이미지에 함께 쓴다. 대체 텍스트에는 삽화의 장면을 간단히 적는다.

새 글을 쓸 때는 Obsidian에서 초안을 완성한 뒤 Codex에 글 발행을 요청한다. Codex가 표지를 생성하고 검토한 다음 이미지를 볼트의 `Assets/Images`에 저장하고, 노트 속성에 `cover`(이미지 파일명)와 `coverAlt`(대체 텍스트)를 넣는다. 신규 글은 표지 파일과 속성이 갖춰진 뒤 `published: true`로 설정한다. 기존 표지가 있으면 명시적으로 교체를 요청받았을 때 다시 생성한다.

기존 발행 작업은 `scripts/publish.ts`로 공개 글과 참조 이미지를 내보내고 Git에서 사이트 배포를 시작한다. 파일 감시 주기마다 이미지 생성을 실행할 필요는 없다. 발행 뒤 글 상단, `og:image`, `twitter:image`가 같은 이미지를 가리키고 공개 이미지 URL이 열리는지 확인한다.
