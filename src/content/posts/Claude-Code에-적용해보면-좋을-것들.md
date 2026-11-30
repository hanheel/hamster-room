---
title: "Claude Code에 적용해보면 좋을 것들"
date: 2026-01-26
category: "AI"
tags: []
summary: "Claude Code를 사용하면서 도입했을 때 좋았던 것들과, 공부하면서 흥미로웠던 것들을 정리해보았다. (특별한 주제나 목적 없이, 그냥 해본 것들을 기록 차원에서 단순히 나열한 문서다.) 📋 문서링크 Vercel…"
source: "https://hanheel.tistory.com/entry/Claude-Code%EC%97%90-%EC%A0%81%EC%9A%A9%ED%95%B4%EB%B3%B4%EB%A9%B4-%EC%A2%8B%EC%9D%84-%EA%B2%83%EB%93%A4"
highlight: "Claude Code"
---

Claude Code를 사용하면서 도입했을 때 좋았던 것들과, 공부하면서 흥미로웠던 것들을 정리해보았다.

(특별한 주제나 목적 없이, 그냥 해본 것들을 기록 차원에서 단순히 나열한 문서다.)

## 1\. 코드 품질 : Vercel Agent Skills

[📋 문서링크](https://skills.sh/)

Vercel에서 Next.js, React를 개발하며 얻은 다년간의 경험을 스킬 패키지로 공개했다.

한 마디로, 시니어 개발자의 경험이 집합되어 있는 md 파일을 푼 것이다.

혼자서 작업할 때, 시니어 개발자의 **리뷰 관점을 md 형태로 주입하는 효과**를 얻을 수 있다.

아래 github에서 직접 md 파일도 볼 수 있다. 직접 학습하는 차원에서 읽어보는 것도 좋을 것 같다.

[🔗 Github](https://github.com/vercel-labs/agent-skills/tree/react-best-practices/skills%2Freact-best-practices%2Freferences%2Frules)

## 사용해보기

위 skills 중 react-best-practices와 web-design-guidelines 를 도입해서 코드리뷰를 받아보기로 했다.

[**1\. react-best-practices**](https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices)

```
npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-best-practices
```

![](/posts/Claude-Code에-적용해보면-좋을-것들/01.png)

![](/posts/Claude-Code에-적용해보면-좋을-것들/02.png)

잘된점부터, 개선 제안과 잠재적 이슈까지 정리해준 것을 볼 수 있다.

이전에 코드리뷰를 받을 때는, 현재 동작에 있어서 치명적인 논리 오류만 짚어주었다.

예를 들면, 기능 요구사항을 읽고 원하는대로 동작하지 않을 가능성이 높은 코드만 알려주는 방식이었다.

하지만 이번에는 **코드의 일관성부터 추후 고려사항까지 포괄하여 리뷰**하는 것을 확인해볼 수 있었다.

[**2\. web-design-guidelines**](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines)

컴포넌트에 대해 리뷰를 받고자 하기 때문에, 웹 인터페이스 모범 사례를 준수하면 더 좋을 것 같아 도입해보았다.

위 skill은 “접근성을 확인해줘”, “UI를 확인해줘” 같은 프롬프트에 자동으로 사용된다.

![](/posts/Claude-Code에-적용해보면-좋을-것들/03.png)

실제로 사용했을 때, 아래와 같이 접근성과 UX를 고려한 UI인지 점검해주는 것을 볼 수 있다.

빠른 개발 프로세스에서 접근성까지 고려하고 싶다면 위 skill을 적극적으로 활용해보면 좋을 것 같다.

**+추가로, 현재 Claude.md의 워크 플로우에서 react-best-practices 를 기반으로 코드 리뷰할 것을 명시하여 코드 리뷰의 지침으로 삼을 수 있도록 설정했다.**

![](/posts/Claude-Code에-적용해보면-좋을-것들/04.png)

## 2\. 오픈소스 활용 : Skillsmp.com

vercel agent skills외에도 다른 개발자들이 만든 오픈소스 스킬들이 존재한다.

[Agent skills 마켓플레이스](https://skillsmp.com/ko)에서 손쉽게 검색해볼 수 있다.

## 사용해 보기

마켓플레이스를 둘러보다, 도입해보면 유용한 skill 들을 정리해보았다.

[**1\. frontend-design**](https://skillsmp.com/ko/skills/anthropics-claude-code-plugins-frontend-design-skills-frontend-design-skill-md)

위 스킬은 고품질의 UI를 생성해준다.

사전에 쌩(?) Claude Code로 제작했던 Toolbar 컴포넌트를 이 스킬을 사용하여 리팩터링 해보았다.

위에가 전, 아래가 리팩터링 후 UI다.

![](/posts/Claude-Code에-적용해보면-좋을-것들/05.png)

![](/posts/Claude-Code에-적용해보면-좋을-것들/06.png)

디자이너가 없을 때 요구사항만으로 UI를 만들고 싶다면 도입해봐도 좋을 것 같다.

* * *

여기서부터 토큰 이슈로 사용해보진 못했다. 추후에 하나씩 도입해 보기로..

[**2\. test-driven-development**](https://skillsmp.com/ko/skills/obra-superpowers-skills-test-driven-development-skill-md)

말그래도 TDD를 엄격하게 도입할 수 있도록 해주는 skill이다.

항상 테스트를 먼저 작성하고, 실제로 실패하는 것을 눈으로 확인한 후에만 구현 코드를 작성한다.

[**3\. webapp-testing**](https://skillsmp.com/ko/skills/anthropics-skills-skills-webapp-testing-skill-md)

기본적으로 브라우저를 띄우고 UI를 직접 조작하는 도구이다. 이를 이용해서 e2e 테스트를 자동화 할 수 있다.

사실 e2e는 Claude for Chrome으로도 테스팅이 가능하다.

하지만 webapp-testing 스킬은 Playwright 파이썬 스크립트를 직접 돌리는 형태라, 코드로 정의된 시나리오를 반복 실행하고 CI에 넣기 쉽고, 브라우저를 항상 headless로 띄워 재현성 있는 실행이 가능하다.

[공식 테스팅](https://youtu.be/oQ7qDJupw9Q?si=mvG6nHgcfC5MlxB8) 영상이다.

[**4\. subagent-driven-development**](https://skillsmp.com/ko/skills/obra-superpowers-skills-subagent-driven-development-skill-md)

최근 AI 개발 활용 패러다임은 agent 기반으로 발전해나가고 있다.

각 agent에게 작업을 시키고, 그 agent끼리 협업하며 작업을 완성하게 하는 방식이다.

위 skill은 그런 agent 방식의 작업을 손쉽게 만들어준다.

구현 에이전트 + 스펙 리뷰 에이전트 + 코드 품질 리뷰 에이전트 + 최종 코드 리뷰 에이전트 단위로 쪼갠 패턴을 반복하여 작업을 수행한다.

직접 skill을 만드는 것도 좋지만, 오픈소스로 나와있는 skill을 활용해보는 것으로도 생산성을 높일 수 있다.

## 3\. 멀티 에이전트 팀 모드 : Swarm

오늘 (1/26) 기준을 공개된 [Swarms](https://news.hada.io/topic?id=26100) 라는 기능이 있다. (원래 존재했지만, 오늘 기준으로 정식으로 공개된 기능이다.)

 Swarm은 다음의 기능을 제공한다.

-   사용자는 더 이상 단일 AI 코더와 대화하지 않고 **팀 리드 역할의 AI와 상호작용**
-   팀 리드는 직접 코드를 작성하지 않고 **계획 수립과 작업 분배, 결과를 종합**하여, 하위 에이전트에게 역할을 분배
-   승인된 계획 이후 **전문화된 작업자 에이전트**들이 병렬로 실행되어 실제 구현을 담당
-   Claude Code가 단일 도구를 넘어 **팀 단위 개발 프로세스**로 확장되는 흐름을 보여줌

하지만, 여러 agent가 병렬적으로 실행되는 것이라 토큰 소모가 심할 가능성이 높다는 것을 함께 고려해야 한다.

또한, 작은 단위의 작업에서는 [단일 agent가 맥락에 대한 캐시 재사용 측면에서 효율적](https://arxiv.org/abs/2601.12307?utm_source=chatgpt.com)일 수도 있다는 것을 고려해야 한다.

경험적으로 agent를 나눴을 때 효율이 상승하는지 파악 후 도입하는 것이 필요해 보인다.

## 4\. 자잘한 생산성 : Claude-hud

[🔗 Github](https://github.com/jarrodwatts/claude-hud)

Claude Code를 사용할 때는 토큰 관리가 필수다. 아래처럼 usage 명령어를 사용해서 확인할 수 있는데, 이게 생각보다 번거롭고 귀찮다.

![](/posts/Claude-Code에-적용해보면-좋을-것들/07.png)

이 도구는 Claude Code 프롬프트 입력 칸에 아래와 같은 창을 띄워준다.

![](/posts/Claude-Code에-적용해보면-좋을-것들/08.png)

단기 기준 토큰 사용량 (5시간 단위), 장기 기준 토큰 사용량 (한 달 단위), 토큰 리셋까지 남은 시간, plan mode인지, 브랜치는 어디인지… 등등 현 작업 상황 맥락이 한 눈에 들어와서 토큰 관리가 매우 간편하다.

## 📚 배운 점

**1\. md 파일은 최대한 정형화된 표현으로**

이전 문서에서도 느꼈지만, 클로드 코드의 프롬프팅 md 파일에는 **구체적인 코드 예시**를 적는 것이 좋다.

Vercel에서 제공한 md 파일들도 실제로 읽어보면 아래 이미지처럼 코드 예시 등과 같이 정형화된 표현을 사용하는 것을 볼 수 있다.

![](/posts/Claude-Code에-적용해보면-좋을-것들/09.png)

자연어로 적은 md 파일을 클로드에게 리팩터링을 부탁해도, 구체적인 예시를 기반으로 한 문서로 변환시켜준다.

비정형적인 자연어 서술을 상대적으로 정형화된 표현(예시, 규칙, 코드)에 가깝게 서술할 수록 LLM의 오해 가능성이 감소한다는 것을 깨달았다.

**2\. Skills 오픈소스를 잘 활용할 것**

직접 만드는 것도 좋지만, 만들어진 skill을 활용할 경우 skill 설정에 들이는 비용까지 줄일 수 있다.

* * *

최근 들어서 AI 생태계가 정말 빠르게 성장하고 있는 것을 느낀다 🫢

그만큼 머릿속으로 구상만 해온 기획들을 빠르게 구현할 수 있는 것 같다.

앞으로 무엇을 더 할 수 있을지 기대가 된다.
