---
title: "React 19.2  3가지만 살펴보기 - Activity, useEffectEvent, Performance track"
date: 2025-10-06
category: "공부/React"
tags: ["리액트","리액트19.2","우아한테크코스","우테코","프론트엔드"]
summary: "React 19.2가 정식 배포되었다 🎉 신문 읽듯 문서를 훑어보다, 시지프가 슬랙에 알려주신 \"Activity, useEffectEvent, Performance track\" 3가지에 대해 좀 더 제대로 공부하기…"
source: "https://hanheel.tistory.com/entry/React-192-3%EA%B0%80%EC%A7%80%EB%A7%8C-%EC%82%B4%ED%8E%B4%EB%B3%B4%EA%B8%B0-Activity-useEffectEvent-Performance-track"
thumbnailTitle: "React 19.2 3가지만 살펴보기"
highlight: "React 19.2"
---

![](/posts/React-192-3가지만-살펴보기-Activity-useEffectEvent-Performance-track/02.jpg)

React 19.2가 정식 배포되었다 🎉  
신문 읽듯 문서를 훑어보다, 시지프가 슬랙에 알려주신 "Activity, useEffectEvent, Performance track" 3가지에 대해 좀 더 제대로 공부하기 위해서 글을 쓰려고 한다.

[https://react.dev/blog/2025/10/01/react-19-2](https://react.dev/blog/2025/10/01/react-19-2?utm_source=chatgpt.com "공식문서링크")

* * *

## Activity

Activity는 화면에는 보이지 않지만, 내부 상태와 DOM을 유지한 채 일시적으로 렌더링을 멈출 수 있는 컴포넌트 단위이다.  
(CSR보다 SSR 관점에서 보는 것이 더 의미가 있을 듯 하다.)

**기존 방식**

```
{isShowingSidebar && <Sidebar /> }
```

isShowingSidebar이 false가 되면 Sidebar 컴포넌트 자체가 언마운트 된다.  
그 내부의 useEffect, 입력값, 스크롤 위치 등등 모든 것이 사라지게 된다.

**변경된 방식**

```
<Activity mode={isShowingSidebar ? "visible" : "hidden"}>
  <Sidebar />
</Activity>
```

-   visible : 자식요소가 화면에 보이고, useEffect 또한 작동한다
-   hidden: 화면에서는 숨김 (display: none) 처리되지만, React 내부 트리에서는 언마운트 되지 않고 렌더링을 멈춘 상태로 유지된다

**어디에 사용할 수 있을까?**  
뉴스레터 페이지가 있고, 다음과 같은 구조라고 가정해보자

```
<Route path="/newsletter" element={<Newsletter />} />
<Route path="/article/:id" element={<Article />} />
```

유저가 /newsletter 페이지에서 스크롤의 위치를 저장한다. /article로 갔다가 돌아오면, 해당 스크롤 위치가 복원되면서 읽었던 위치부터 다시 읽을 수 있다

**상태를 유지하는게 목적이라면, 스토리지도 쓸 수 있잖아?**  
스토리지나 context로도 충분히 구현 가능한 기능을 왜 Activity로 새로 넣었을까?

Activity는 단순히 상태를 보존하는 목적으로 만들어 진 것이 아닌, 리액트가 "렌더링 자체"를 멈춰둘 수 있게 하기 위해 생긴 기능이다. 데이터 뿐만 아니라 컴포넌트 자체를 메모리에 계속 유지하고 잠시 **일시정지** 해둔 뒤(렌더링 루프에서 제외한 뒤), 상태가 바뀌면 다시 그리는 것이다.

1.  **로컬 스토리지 방식**  
    유저가 /newsletter 페이지에서 스크롤 위치를 저장하고, /article로 갔다 돌아왔을 때 로컬 스토리지에서 그 값을 읽어와서 다시 스크롤을 복원한다.  
    즉, 페이지를 완전히 다시 그린다. 새로 마운트 되며, 성능 부담이 존재한다.
2.  **Activity 방식**  
    /newsletter 페이지 컴포넌트를 언마운트하지 않고 숨긴다. /article 페이지를 보여주는 동안, /newsletter는 메모리에 그대로 있다.

**SSR에서의 의미가 더 크다**  
위와 같은 관점에서는 SSR 환경에서 더 큰 의미를 갖는 것 같다.  
리액트 환경의 SSR은 필요한 부분부터 스트리밍의 형태로 HTML을 받을 수 있는데, Activity를 사용하면 현재 필요없는 부분(mode="hidden")은 서버에서 렌더링을 할 필요가 없다. 추후에 필요할 때 CSR처럼 클라이언트 쪽에서 그 부분만 따로 렌더링하게 된다. 결국 서버 부하는 줄어들고, 초기 응답 속도는 빨라진다.

반면, CSR 에서는 Activity가 “현재 상태를 유지한 채 일시적으로 숨기는 역할”에 가깝다.  
사용자가 페이지를 이동하거나 탭을 전환하더라도 기존 컴포넌트의 상태와 DOM이 그대로 보존되어, 다시 돌아왔을 때 빠르게 복원된다.

## useEffectEvent

1.  렌더링은 그대로 유지하면서
2.  오래된 값을 참조하는 문제를 방지하고,
3.  불필요한 의존성 관리를 줄이는  
    새로운 Hook 이다.

즉, 렌더링은 다시 일으키지 않으면서 값만 최신으로 안전하게 읽을 수 있도록 하는 도구이다.

**기존 방식 - stale closure 문제**

```
useEffect(() => {
  const id = setInterval(() => {
    console.log(count); //  항상 0만 출력됨
  }, 1000);
  return () => clearInterval(id);
}, []); // 의존성 배열 비어있음
```

  
위 코드는 count가 바뀌어도 콘솔에는 count값이 0으로만 찍힌다. 당연하다. 의존성 배열에 count가 포함되지 않기 때문에, 첫 렌더링 시점의 count만 계속 참조하기 때문이다.  
즉, state를 최신으로 읽기 위해선 의존성 배열을 반드시 수정해야했다. 결국 state만 최신으로 바꾸면 되는데, useEffect 내부에 사용했던 interval, 리스너들이 불필요하게 재등록되는 문제가 발생했다.

**변경된 방식**  
useEffectEvent를 사용하면 의존성 배열을 수정할 필요가 없다. React가 최신 state를 내부적으로 참조하기 때문이다.

```
import { useEffect, useEffectEvent } from 'react';

function Example() {
  const [count, setCount] = useState(0);
  const logCount = useEffectEvent(() => {
    console.log(count); // 항상 최신 count 값 출력
  });

  useEffect(() => {
    const id = setInterval(() => {
      logCount();
    }, 1000);
    return () => clearInterval(id);
  }, []); // 의존성 배열을 비워둬도 상관 없음
}
```

위 코드에서 logCount는 렌더링을 다시 일으키지 않으면서도 최신 상태를 읽는다.  
또한, 그 과정에서 interval이 불필요하게 재등록되지도 않는다.

**코드 추적이 어려워지진 않을까?**  
처음 딱 보자마자, "아 많이 쓰면 코드 추적이 어려워지겠다"는 감이 왔다.  
useEffect도 의존성 배열 관리가 까다로운 편인데, useEffectEvent까지 사용한다면 의존성 배열과 상태의 최신성을 함께 관리해야 하는 단점이 생기는 듯 하다. 남용할 경우 예상하지 못하는 곳에서 상태가 업데이트 되고, 이를 추적하는 과정이 복잡해지지 않을까.  
공식 문서에서도, 해당 훅은 stale closure의 해결용이지, 의존성 관리를 대체하는 도구가 되지는 못한다는 것을 명시하고 있다.

![](/posts/React-192-3가지만-살펴보기-Activity-useEffectEvent-Performance-track/03.png)

* * *

## Performance Track

chrome devtools의 performance 패널에 react 전용의 performance track이 추가됐다.  
리액트 어플리케이션의 렌더링과 스케줄링 성능을 더 깊이 분석할 수 있도록 해준다.

**기존 DevTools**  
리액트 내부에서 무슨 일이 일어나는지 정확하게 알기 어려웠다. 어떤 컴포넌튼가 늦게 렌더링 되는지, 어떤 단계에서 지연이 발생하는지 파악하기 어려웠다.  
브라우저 DevTools는 브라우저 엔진 시점에서 일어난 일만 기록하는데, 리액트는 그 위의 별도의 가상 DOM 및 스케줄러를 통해 관리했기 때문이다.

**Performance Track**

1.  **Scheduler 트랙**  
    리액트 내부 스케줄러가 어떤 우선순위로 작업을 수행하는지 보여준다

![대충 UI만 그려본 서비스로 테스트](/posts/React-192-3가지만-살펴보기-Activity-useEffectEvent-Performance-track/04.png)

-   Blocking: 동기 업데이트
-   Transition: 배경 작업, 즉각반응은 필요 없는 경우
-   Suspense: suspense fallback (Ex. 데이터 fetch 중 Fallback 표시)
-   Idle: 우선순위가 낮은 작업 (Ex. 로그 전송, 캐싱 등)  
      
    아직 UI만 그려진 포게더 2.0으로 가볍게 사용해보았다.  
    위 그래프에 따르면, 리액트가 즉시 처리해야 할 사용자 상호작용 업데이트를 렌더링하고 커밋 후 -> 그 뒤에 우선순위가 낮은 작업들 (비가시 컴포넌트 처리 등)이 수행됨을 알 수 있다.

2.  **Components 트랙**  
      
    해당 컴포넌트 / 하위 자식들의 렌더링 소요 시간을 표시한다.  
    어떤 컴포넌트가 오래 걸리는지 한 눈에 파악할 수 있다

![](/posts/React-192-3가지만-살펴보기-Activity-useEffectEvent-Performance-track/05.png)

(+Server 트랙)  
서버 렌더링 관련 작업을 시각화 한다. 사용해 볼 방법이 없어 생략.

**React DevTools Profiler랑은 다른건가?**  
아무래도 브라우저 이벤트와 다른 타임라인을 가진다. 따라서 리액트 렌더링 자체에 대한 부분만 프로파일링이 가능하다.  
React 19.2에서 추가된 Performance Track은 브라우저 성능과 함께 측정이 가능하다 (Paint, Network 등)

* * *

React는 단순 상태 관리에서 벗어나, 렌더링 제어와 추적의 영역을 더욱 깊게 열어가고 있는 듯 하다.
