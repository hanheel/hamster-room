---
title: "Claude Code에게 UI를 맡겨보자"
date: 2026-01-19
category: "AI"
tags: ["SKILL","클로드코드","프론트엔드"]
summary: "초기 설정은 항상 너무 귀찮다. 디자인 토큰을 정의하고, 공통 컴포넌트를 만드는 일은 거의 모든 프로젝트에서 반복되는 똑같은 작업이다. (Input, Button 컴포넌트는 지금까지 10개는 만든 것 같다…..) A…"
source: "https://hanheel.tistory.com/entry/Claude-Code%EC%97%90%EA%B2%8C-UI%EB%A5%BC-%EB%A7%A1%EA%B2%A8%EB%B3%B4%EC%9E%90"
highlight: "Claude Code"
---

초기 설정은 항상 너무 귀찮다.

디자인 토큰을 정의하고, 공통 컴포넌트를 만드는 일은 거의 모든 프로젝트에서 반복되는 똑같은 작업이다.

(Input, Button 컴포넌트는 지금까지 10개는 만든 것 같다…..)

AI 프롬프트 하나를 만들어두면 공통 컴포넌트부터 도메인 컴포넌트까지 UI를 찍어내는 작업이 가능하지 않을까?

쫌쫌따리 진행하고 있는 개인 프로젝트에서 Claude Code를 도입하는 실험을 해보았다.

1.  Claude Code에게 프로젝트 규칙을 전달하고
2.  Claude Code와 피그마 MCP를 연동하여 디자인 시안을 전달하고
3.  최종적으로 /component 라는 skill을 만들어서 컴포넌트를 만드는 과정을 자동화하는 과정을 기술해보았다.

## 📋 프로젝트 전체 지침 전달

Claude Code는 실행 시 CLAUDE.md 파일을 읽고 프로젝트의 전체 구조를 파악한다.

[\[요즘IT\] CLAUDE.md는 이렇게 쓰면 정말 편합니다](<https://yozm.wishket.com/magazine/detail/3339/%20 보통은 다음과 같은 내용들이 들어간다>)

보통은 다음과 같은 내용들이 들어간다.

```bash
1. 기술 스택과 버전
2. 개발 규칙
3. 개발 워크플로우
    - TDD
    - 인터페이스 우선 정의
    - sub agent
4. 특별 주의사항
    - 타입 설정 시 any를 쓰지 말 것
    - 직접적인 DOM 조작 금지
    - console.log 프로덕션에 남기지 말기
    - Mock 데이터, 가짜 구현 사용 금지
    - 접근성을 고려할 것
```

지금 작업하는 프로젝트는 기존에 내가 작업한 내용이 존재한다.

그렇다는 건 컨벤션 등을 일일이 입력해 주는 것보다, 전체 프로젝트를 분석해서 CLAUDE.md 를 만드는 것이 더 효율적이지 않을까 싶었다.

(+ Claude Code에게 요청하면 토큰을 최소화하면서 가장 이해하기 편한 형식으로 작성 해준다.)

![](/posts/Claude-Code에게-UI를-맡겨보자/01.png)

실제로 읽었던 아티클에서도 언급된 방식이기도 해서 곧바로 적용해 보았다.

![실제 클로드 코드가 작성해준 CLAUDE.md](/posts/Claude-Code에게-UI를-맡겨보자/02.gif)

위처럼 CLAUDE.md 파일이 완성됐다.

의도와 달라진 내용이 있지는 않은지 직접 읽어가며 점검했는데, 전체적인 내용은 내가 의도한 바를 잘 반영했다 (👍🏻)

애매하거나 명확하지 않은 문제를 해결할 때는 공식문서 가이드를 따를 수 있도록 다음의 설정만 추가해줬다.

```bash
## Source of Truth

프로젝트의 기술적 결정은 다음 공식 문서를 기준으로 합니다:

- **React**: [공식 문서](https://react.dev)를 따르며, 최신 패턴(hooks, composition)을 우선합니다
- **TypeScript**: 편의성보다 타입 안정성을 우선하며, `any` 사용을 지양합니다
- **Emotion**: [권장 패턴](https://emotion.sh/docs/introduction)에 따라 스타일을 작성합니다
- **Framer Motion**: [베스트 프랙티스](https://www.framer.com/motion/)를 따라 애니메이션을 구현합니다
- **Biome**: 프로젝트의 `.biome.json` 설정을 준수합니다
- **Storybook**: [컴포넌트 스토리 포맷(CSF)](https://storybook.js.org/docs/react/api/csf)을 따릅니다

### 우선순위
기술적 의사결정 시 다음 순서로 참고합니다:
1. 이 문서의 명시적 가이드라인
2. 위에 명시된 공식 문서
3. 팀의 기존 코드 패턴
4. 커뮤니티 베스트 프랙티스
```

## 🎨 Figma MCP와의 연동

이 프로젝트는 피그마로 제작된 디자인 시안이 존재한다.

따라서 Figma MCP와 연동한다면 피그마 내 컴포넌트 링크를 제공하는 것만으로도 **스타일에 대한 정보를 클로드 코드에게 전달할 수 있다.**

![/mcp 명령어로 현재 연결된 mcp를 확인할 수 있다](/posts/Claude-Code에게-UI를-맡겨보자/03.png)

Figma MCP에는 두 종류가 있다.

Desktop 버전을 사용한다면 더 편리하겠지만, Professional 이상 요금제에서만 지원되는 것 같아 아쉬운 대로 브라우저 버전만 연동했다.

### 컴포넌트 링크 전달

브라우저 버전에서는 컴포넌트의 링크를 전달함으로써 해당 컴포넌트의 디자인 시안을 전달할 수 있다.

![컴포넌트 링크는 위와 같은 방식으로 복사할 수 있다](/posts/Claude-Code에게-UI를-맡겨보자/04.png)

```bash
https://www.figma.com/design/...?node-id=0-369&t=GyDGa1C24rw8ruqt-4
```

실제 컴포넌트 링크를 복사해보면, 각 컴포넌트 마다 할당된 node-id 가 다른 것을 확인할 수 있다.

Claude Code에선 이 주소를 따라 접속한 뒤, 레이아웃 정보에 접근하여 직접 스타일링 속성을 확인한다.

### 개발 워크 플로우에 Figma 시안 확인 추가

아래와 같이 프롬프트를 입력해서 CLAUDE.md의 "워크 플로우" 섹션에 피그마 시안을 확인하는 지침에 대해 추가하도록 했다.

```bash
Figma URL이 제공되면 해당 페이지로 이동하여 디자인을 분석하고, 레이아웃/컴포넌트/스타일을 파악한 후 코드로 구현하는 것을 워크플로우에 추가해줘.
```

![](/posts/Claude-Code에게-UI를-맡겨보자/05.png)

이 md 파일을 통해서 Claude Code가 MCP 도구를 통해 디자인 정보에 접근하고 코드를 생성한다는 사실을 깨달았다. 

## 🛠️ skills로 컴포넌트 만들기 자동화

Claude.md에 컴포넌트 생성 규칙을 추가해서 “00 컴포넌트 만들어줘” 한 줄로도 컴포넌트를 제작할 수 있다.

하지만 Claude.md는 “실행 계약”이 아니라 “지침”이다. 즉, 참고용 자료로 활용되는 것이기에 이 과정에서 누락되는 과정이 있을 수 있다 (스토리북을 제작하지 않는다든가)

**그에 반해, skill을 사용할 경우 명확한 워크 플로우를 지정**할 수 있다. AI가 별다른 생각 없이 “이 과정을 통해 진행하라” 라고 명확하게 명령하는 것과 같다. 컴포넌트를 만들 때 아래와 같은 명확한 워크플로우를 주는 것이 가능한 것이다.

```bash
입력 파싱 (컴포넌트 이름, 피그마 링크) → Figma 시안 확인 → 컴포넌트 유형 판단 (ui/domain) → 생성할 파일 구조 파악 … → 스토리북 테스트
```

컴포넌트 제작은 반복 작업이다. 따라서 아래와 같이 사용자에게 인자를 받아 컴포넌트를 제작하는 skill을 생성하려고 한다.

```
/component [컴포넌트명] [피그마링크]
```

skill은 .claude/commands 하위에 있는 md 파일을 통해 실행된다.

따라서 해당 skill 실행 시 수행할 워크 플로우를 md 파일에 정의해주어야 한다.

```bash
.claude/commands/
├── component.md      # /component 명령어
├── test.md          # /test 명령어
└── figma.md         # /figma 명령어
```

### component.md 파일 만들기

컴포넌트 제작  프로세스를 고안하고 아래와 같이 요청했다.

```bash
컴포넌트를 만들 때마다 공통으로 쓸 수 있는 skills를 만들거야.
첫 번째 인자로컴포넌트 이름을 받을거고, 두 번째 인자는 피그마 링크를 받을 거야.
두 번째 인자는 선택적으로 입력돼.

프로세스는 다음과 같아.
1. 사용자가 입력한 인자 파싱
2. 피그마 시안이 제공됐다면 디자인 시안 확인
3. 컴포넌트 파일 생성
4. 스타일 파일 생성
5. 스토리북 파일 생성

- CLAUDe.md 파일을 참고해서 주의사항을 추가해줘.
- CLUADE.md 파일을 참고해서 component.md 초안을 작성해줘.
```

그러면 다음과 같은 파일을 생성해준다.

```bash
---
description: CLAUDE.md 규칙에 따라 새 컴포넌트 생성
argument-hint: ComponentName
allowed-tools: Read, Write, Edit, Glob, Grep
---

컴포넌트 이름: $ARGUMENTS

## 0. 입력 파싱
- 첫 번째 인자: 컴포넌트 이름
- 두 번째 인자 (선택): Figma URL (`https://figma.com/design/:fileKey/:fileName?node-id=:nodeId`)

## 1. Figma 시안이 제공된 경우
Figma URL이 포함되어 있다면:
1. URL에서 `fileKey`와 `nodeId` 추출
2. `mcp__plugin_figma_figma__get_design_context`로 디자인 정보 조회
3. 필요시 `mcp__plugin_figma_figma__get_screenshot`으로 시각적 참조 확인
4. 디자인 변수가 필요하면 `mcp__plugin_figma_figma__get_variable_defs` 사용
5. 추출된 스타일, 레이아웃, 색상을 컴포넌트에 반영

## 2. 생성할 파일 구조
```
src/components/{ui 또는 domain}/$ARGUMENTS/
├── $ARGUMENTS.tsx
├── $ARGUMENTS.styles.ts

src/stories/components/
└── $ARGUMENTS.stories.tsx
```

## 3. 컴포넌트 파일 템플릿 ($ARGUMENTS.tsx)
// 생략

## 4. 스타일 파일 템플릿 ($ARGUMENTS.styles.ts)
// 생략

## 5. Storybook 파일 템플릿 ($ARGUMENTS.stories.tsx)
// 생략

## 6. 필수 준수 사항
- CLAUDE.md 파일을 읽고 코딩 컨벤션을 따른다
- Props는 반드시 interface로 정의하고 JSDoc 주석을 추가한다
- 스타일은 `* as S` 형태로 import한다
- 컴포넌트는 default export를 사용한다
- 접근성(a11y)을 고려하여 적절한 ARIA 속성을 추가한다
```

최상단, --- 안의 섹션은 다음과 같은 정보를 포함한다.

**1\.** **description**

-   이 스킬/도구가 무엇을 하는지 간단히 설명
-   Claude가 언제 이 스킬을 사용해야 하는지 판단하는 데 사용됩니다
-   예: "[CLAUDE.md](http://CLAUDE.md) 규칙에 따라 새 컴포넌트 생성"

**2\. argument-hint**

-   사용자가 제공해야 할 인자(argument)의 힌트
-   사용자에게 어떤 형식의 입력이 필요한지 안내
-   예: "ComponentName" → 컴포넌트 이름을 입력받아야 함

**3\. allowed-tools**

-   이 스킬이 사용할 수 있는 도구들의 목록
-   파일 시스템 작업 권한을 정의한다. 컴포넌트 제작에는 다음과 같은 권한이 필요했다.
    -   Read: 파일 읽기
    -   Write: 파일 쓰기 (생성)
    -   Edit: 파일 수정
    -   Glob: 파일 패턴 검색
    -   Grep: 파일 내용 검색

**4\. $ARGUMENTS**

-   사용자로부터 받은 인자

### md 파일 리팩토링

위 파일에서, ui 컴포넌트과 domain 컴포넌트는 네이밍을 통해 예측할 수 있는 부분이라고 생각했다.

따라서 중간에 다음과 같은 지침을 추가해달라 요청했다.

```
컴포넌트 이름을 보고 ui / domain을 판단한다.
- **ui**: 범용 UI 컴포넌트 (Button, Input, Modal, Carousel, Layout 등)
- **domain**: 비즈니스 도메인 관련 컴포넌트 (Song, Playlist, User 등 도메인 용어 포함)
```

## Input 컴포넌트를 만들어보자

이제 다음과 같이 간단한 명령어 만으로도 컴포넌트 제작이 가능하다.

```
/component input <https://피그마주소/Fill-it-%ED%94%BC%EA%B7%B8%EB%A7%88?node-id=0-567&t=ABydS5CirVgspC2i-4>   
```

![원래 시안](/posts/Claude-Code에게-UI를-맡겨보자/06.png)

![스토리북으로 확인한 완성 시안](/posts/Claude-Code에게-UI를-맡겨보자/07.gif)

눈으로 확인할 수 있는 UI는 의도대로 제작된 것 같다. (👍🏻)

focus 시, diasbled 시의 UI는 정해지지 않았었는데, 알아서 잘(?) 제작해준 것 같아 그대로 활용하려고 한다.

### 코드 검수

**1\. 불안정한 ID**

접근성 준수 규칙이 있어서 그런가, 다음처럼 id를 생성해서 Label과 연결했다.

![](/posts/Claude-Code에게-UI를-맡겨보자/08.png)

단, 리렌더링 시 Math.random()에 의해 ID가 계속 바뀌면 label의 htmlFor나 aria-describedby 연결이 끊기고, 사용자는 맥락을 잃을 가능성이 높다.

Math.random() 대신 useId를 사용할 수 있도록 변경했다.

```bash
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperTextId = helperText ? `${inputId}-helper` : undefined;
```

**2\. 스토리북 자동 실행**

컴포넌트 제작이 끝났다면 자동으로 스토리북을 띄워서 내가 확인할 수 있도록 하면 좋겠다.

component.md 파일에 워크 프로세스로 추가했다.

## ✅ 결론

1\. MD 파일을 작성하고, 리팩토링 하면서 자연어로 단순히 서술하는 방식보다, 구체적인 예시를 함께 포함했을 때 input 토큰도 줄고 이해도 역시 더 높아진다는 판단을 하게 되었다.

2\. UI 개발을 일정 수준 단순화할 수 있을 것 같다. 최근 UI부터 구현에 들어가야 하는 프로젝트가 두 개 생겼는데, 이 단계를 자동화하고 도메인 로직에 더 집중한다면 스프린트를 보다 빠르게 운영할 수 있지 않을까 생각하고 있다.

앞으로 공부해보고 싶은 과제는 다음과 같다.

-   토큰을 어떻게 최적화하여 사용할 것인가
-   요구사항을 명확하게 전달하는 방법

더 나아가서 커뮤니티에 있는 유용한 skill 들을 찾아보고 접목시켜보고 싶다!
