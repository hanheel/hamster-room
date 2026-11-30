---
title: "useEffect가 부수효과를 제어하는 방법"
date: 2025-11-27
category: "공부/React"
tags: ["useEffect","리액트","프론트엔드"]
summary: "리액트의 공식 문서에서는 useEffect를 다음과 같이 설명한다. 이건 간단하게 얘기하면, 리액트가 관리하는 렌더링 시스템 바깥의 세계를 변경하거나 읽는 모든 행동을 제어하기 위해서 useEffect가 존재한다는…"
source: "https://hanheel.tistory.com/entry/React-%ED%8C%8C%EA%B3%A0%EB%93%A4%EA%B8%B0-1-useEffect%EB%8A%94-%EB%B6%80%EC%88%98%ED%9A%A8%EA%B3%BC%EB%A5%BC-%EC%96%B4%EB%96%BB%EA%B2%8C-%EC%A0%9C%EC%96%B4%ED%95%98%EB%8A%94-%EA%B2%83%EC%9D%BC%EA%B9%8C"
highlight: "useEffect"
---

## useEffect는 왜 필요한가?

리액트의 공식 문서에서는 useEffect를 다음과 같이 설명한다.

> useEffect는 React가 렌더링한 UI 외부에서 발생하는 부수효과(side effect) 를 처리하기 위한 Hook

이건 간단하게 얘기하면, 리액트가 관리하는 **렌더링 시스템** 바깥의 세계를 변경하거나 읽는 모든 행동을 제어하기 위해서 useEffect가 존재한다는 것이다.

결국 useEffect를 이해하기 위해선 리액트의 렌더링 시스템에 대한 이해가 필요하다.

#### 리액트의 렌더링 시스템

리액트의 렌더링 시스템은 크게 2 단계로 분류된다.

**1\. 렌더단계 - UI 계산 작업**

**2\. 커밋 단계 - 실제 DOM에 반영**

리액트는 "Render는 자유롭게, Commit은 신중하게"라는 렌더링 시스템을 갖고 있다.

즉, UI 계산 작업에선 우선순위에 따라 연산을 미루거나 멈추는 것도 가능하다.

예를 들어, 사용자가 input에 값을 입력한다고 하면 리액트는 현재까지의 계산 작업을 잠시 멈추고 사용자가 입력한 값을 곧바로 반영한다.

이 때문에 바닐라 자바스크립트로 웹을 만들었을 때보다 더 부드럽고 일관적인 사용자 경험을 제공할 수 있다.

(정확히 말하면 Fiber 아키텍처가 도입된 React 16이후긴 하다)

#### 부수효과

부수효과는 이런 렌더링 시스템으로 제어할 수 있는 영역을 벗어난다.

다시 말하자면, 리액트가 렌더 단계에서 마음대로 중단하거나 재시작하는 범위를 벗어나는 작업이라는 것과 같다.

렌더 단계에서 제어할 수 없다는 것은 그 작업들이 **브라우저나 외부 시스템의 상태를 변화시키기 때문**이다.

다음은 리액트가 절대 관여할 수 없는 세계에 대한 몇 가지의 예시이다.

-   브라우저 DOM 엔진
-   브라우저 이벤트 루프
-   네트워크 요청
-   타이머
-   웹 소켓

등등..

왜 리액트는 위같은 부수효과를 직접 제어할 수 없을까?

네트워크 요청을 예시로 들어보자.

리액트는 가상 DOM 엔진을 가진다. 그리고, 브라우저 렌더링 엔진에게 DOM을 바꿔달라고 요청할 수 있는 정도의 권한만 갖고 있다.

네트워크 요청을 담당하는 브라우저 Web API는 그보다도 더 하위 레벨에서 돌아간다.

리액트는 간단하게만 말하면 UI 계산기이기에 그 안에서 네트워크를 직접 다루지 않는다.

따라서 **그 밑단의 엔진을 조작할 권한도 당연히 없다.**

#### 그래서 useEffect를 왜 쓰는데?

useEffect를 사용하지 않고 네트워크 요청을 하면 어떻게 될까?

아래 코드는 App 컴포넌트 내부에서 useEffect 없이 네트워크 요청을 보낸 예시이다.

```typescript
function App() {
  fetch("/api/data");
  return <div>Hello</div>;
}
```

리액트는 UI를 계산하기 위해 App()을 호출한다.

그럼 그 순간, fetch가 즉시 실행된다.

아직 렌더 단계에서 UI가 커밋되기 전에 실행되기 때문에, 화면이 그려지기 전에 네트워크 요청이 먼저 나가게 된다.

또한, 렌더 단계는 여러 번 실행될 수 있다.

이 말은 곧 렌더 단계가 실행될 때마다 네트워크 요청이 중복으로 발생한다는 것과 동일하다.

결국 리액트는 이런 문제들을 막기 위해 **부수효과는 렌더에서 분리되어야 한다라는 규칙**을 만들었다.

네트워크 요청 뿐만이 아니라 어떤 부수효과든 렌더 단계와 함께 실행되면 중복 실행될 가능성이 100% 존재한다.

* * *

사실 useEffect를 쓴다고 해서 브라우저 API나 네트워크 같은 외부 시스템을 "직접 통제" 할 수는 없다.

위에서도 말했 듯 그건 근본적으로 불가능하다.

하지만 적어도 그 부수효과를 언제 실행하고, 언제 정리할지 정도는 리액트가 통제하도록 만들 수 있다.

다시 말하면 **부수효과의 시작과 끝 정도는 제어할 수 있다는 것이다.**

결국 useEffect는 시점 제어 장치 정도의 역할을 한다.

### 부수 효과 제어가 가능한 이유

useEffect는 어떻게 동작하기에 부수효과의 시작과 끝을 제어할 수 있는 것일까?

답은 그냥 리액트 UI를 그리고 useEffect 내부 로직을 실행하도록 설정돼있다는 것이다.

리액트는 생명주기 자체가 다음과 같이 설정돼 있다.

**렌더 → 커밋 → effect 실행 → cleanup**

그러니까 useEffect 내부에 로직을 쓰면 부수효과 자체를 커밋 이후에 실행되도록 옮길 수 있는 것이다.

## useEffect의 문법

useEffect는 부수효과 함수 (effectFunction) 와 이를 언제 실행할지를 결정하는 의존성 배열 (dependencyArray) 로 구성된다.

```typescript
useEffect(effectFunction, dependencyArray);
```

### effect 함수의 형태

#### 1) 부수효과 함수를 넣은 일반적인 형태

```typescript
useEffect(() => {
  // 네트워크 요청
  // DOM 조작
  // 이벤트 연결
});
```

#### 2) cleanup 반환

```typescript
useEffect(() => {
  // 부수효과 실행 로직

  return () => {
    // cleanup 로직
    // 이벤트 리스너 해제, 타이머 제거 등
  };
});
```

#### cleanup은 왜 해야 하는가?

아까도 말했다시피 리액트는 다음과 같은 생명주기를 갖는다.

렌더 → 커밋 → effect 실행 → cleanup

cleanup을 하지 않으면 다음 effect를 실행하는 주기가 돌아올 때 이전 부수효과가 남아있어 예상치 못한 동작을 초래할 수 있다.

예를 들어, 타이머를 해제하지 않으면 새로운 effect가 실행될 때마다 해당 타이머가 계속해서 쌓이게 된다.

즉, Web API (비동기 동작 참조) 쪽에 타이머 작업이 계속 쌓이고, 시간이 갈수록 브라우저에는 점점 과부하가 걸릴 수밖에 없다.

당연히 모든 부수효과에 사용하는 건 아니고, "구독"과 "연결"이 필요한 부수효과에 사용해야 한다.

예시) eventListener

useEffect가 리액트가 제어하지 못하는 부수효과를 위한 것인데

어떻게 부수효과가 잡는 메모리를 케어할까?

사실 cleanup 함수는 외부 환경과의 연결을 끊는것이다.

그리고 그 연결을 끊음으로써 외부 환경이 스스로 자기가 잡고 있는 메모리를 놓게 하는 것과 같다.

### 의존성 배열

#### 1) 의존성 배열이 없는 경우 (deps가 없는 경우)

```typescript
useEffect(() => {
  // effect
});
```

의존성 배열이 없으면 useEffect는 **매 커밋마다 실행된다.**

즉, 상태가 바뀌면 effect가 다시 실행된다.

부모가 렌더 되면 자식도 렌더되면서 effect가 실행되며, strict mode에선 두 번 렌더 되기 때문에 effect도 2회 실행된다.

#### 2) 의존성 배열이 비어있는 경우

```typescript
useEffect(() => {
  // effect
},[]);
```

의존성 배열이 비어있는 경우엔 **마운트 시점에만 실행된다.**

즉, 오직 첫 렌더에만 실행된다.

#### 3) 의존성 배열에 값이 있는 경우

```typescript
useEffect(() => {
  // effect
},[deps]);
```

의존성 배열에 값이 있는 경우 해당 값이 변경될 때마다 useEffect가 실행된다.

> **의존성 배열이 비어있는 상황에서의 cleanup**  
> 의존성 배열이 빈 배열이라면 사실상 새로운 effect는 실행되지 않는다.  
> cleanup도 오로지 언마운트 될 때만 실행된다.  
> **하지만 언마운트가 되더라도 브라우저 Web API에 넘겨둔 부수효과는 자동으로 정리되지 않는다.**  
> 따라서 반드시 cleanup 코드를 직접 작성해야 한다.

## 코드로 보는 useEffect의 실행 순서

```typescript
function App() {
  const [n, setN] = useState(0);

  useEffect(() => {
    console.log("effect");
    return () => {
      console.log("cleanup");
    };
  });

  console.log("render");

  return (
    <button onClick={() => setN(n + 1)}>
      click
    </button>
  );
}
```

위 useEffect는 의존성 배열이 없다.

즉, 매 커밋마다 실행된다.

**1\. 첫 렌더**

위의 코드를 예시로 useEffect가 어떤 순서로 동작하는지 알아보자.

우선, 앞에서도 말했 듯 useEffect는 렌더와 커밋이 실행된 이후에 동작한다.

따라서 **console.log("render")**가 먼저 찍힌다.

그 이후에 useEffect가 실행되면서 **console.log("effect")**가 찍힌다.

**2\. 버튼 클릭 시**

버튼을 클릭할 경우, set 함수가 호출되면서 n이라는 상태가 변경된다.

상태가 변경됐기 때문에, 다시 렌더링 된다.

따라서 **console.log("render")**가 먼저 찍힌다.

그리고 첫 렌더와 마찬가지로 useEffect가 실행되면서 **console.log("effect")**가 찍힌다.

그리고 클린업 함수에 대한 **console.log("cleanup")**이 찍힌다.

여기서 중요한 것은, 재렌더링이 되면서 **이전 effect 실행에 대해 cleanup이 실행**됐다는 것이다.

결국 렌더 → 커밋 → effect 실행 → cleanup 단계에서 "cleanup"은, 이 생명주기 이전에 등록된 effect에 대한 cleanup이다.

## 언제 useEffect를 쓰지 말아야 하는가?

useEffect는 반복적으로 말했듯 리액트가 제어할 수 없는 외부 세계와의 동기화를 위해 사용한다.

이는 반대로 말하면 내부에서 해결 가능한 작업은 useEffect 없이 처리하는 것이 원칙이다.

#### 왜 useEffect를 쓰면 안되는가?

굳이 필요하지 않는 상황에서 활용할 경우 리액트의 렌더 흐름을 깨뜨리기 때문이다.

useEffect는 부수효과로 인해 리액트의 렌더 흐름이 깨지지 않도록 돕는 역할을 한다.

하지만 아이러니하게 필요 없는 상황에서 사용할 경우 반대로 렌더 흐름을 깨뜨린다.

#### 예시1) UI 렌더링으로 충분히 표현할 수 있는 상황

아래 코드는 isOpen이 true가 될 경우 색상 상태를 변경하는 코드이다.

useEffect 없이도 충분히 표현될 수 있다.

```typescript
useEffect(() => {
  if (isOpen) setColor("red");
}, [isOpen]);
```

위 코드는 다음과 같은 흐름을 가진다

-   isOpen 렌더됨
-   **커밋**
-   effect 실행
-   setColor
-   다시 렌더
-   **커밋**

즉 UI가 한 번 바뀌는 데에 커밋이 2번 발생하는 비효율을 낳는다.

useEffect를 없애보자.

```typescript
const color = isOpen ? "red" : "blue";
```

이 경우 isOpen이 변경되면 새 렌더가 시작되고, 렌더 단계에서 color 계산까지 완료된다.

그리고 한 번의 커밋을 통해 DOM에 반영된다.

useEffect를 사용하지 않았을 때 더 효율적으로 DOM이 업데이트 됨을 알 수 있다.

#### 예시2) effect의 동작이 늦기 때문에 발생하는 미스매치

```typescript
useEffect(() => {
  if (isOpen) ref.current.focus();
  else ref.current.blur();
}, [isOpen]);
```

위 코드는 단일 업데이트 일 경우 문제가 없다.

1.  isOpen이 false → true로 바뀜
2.  렌더
3.  커밋
4.  effect 실행 → focus()

하지만 사용자가 창을 빠르게 열고 닫는다고 가정해보자.

isOpen이 true, false를 번갈아가며 빠르게 바뀔 것이다.

1.  isOpen = true → 렌더/커밋 → effect(focus)
2.  isOpen = false → 렌더/커밋 → effect(blur)
3.  isOpen = true → 렌더/커밋 → effect(focus)

문제는 이런 상황에서 DOM의 focus가 UI의 상태보다 늦게 따라오면서 튀는 순간이 발생할 수도 있다.

이런 상황에서 리액트 공식 가이드는 autoFocus 를 사용하는 것을 권장한다. 

결국 리액트 상태는 렌더를 커밋하는 과정에서 UI에 즉시 반영되지만,

effect는 커밋 후에 동작하기에 우리가 예상한 결과가 나오지 않을 가능성이 높다는 것이다.

## 번외) useLayoutEffect

커밋은 했지만 브라우저가 그리기 전에 끼워넣고 싶은 작업이 있다 = useLayoutEffect를 사용하면 된다.

useLayoutEffect는 DOM을 직접 조작해야 하고, 그 조작이 화면에 보이기 전에 적용돼야 한다면 의미가 있다.

브라우저가 페인트를 시작하기 전에 DOM 상태가 완성되기 때문이다.

```typescript
useLayoutEffect(() => {
  const { height } = ref.current.getBoundingClientRect();
  setHeight(height);
}, []);
```

위 코드는 useEffect를 사용한다면 이미 화면이 그려진 뒤 측정이 일어난다.

결국 사용자 눈에 보이는 순간 초기 상태에서 측정된 값으로 height 상태값이 바뀌면서 UI가 튀는 현상이 발생한다.

반면 useLayoutEffect를 사용하면 브라우저가 그리기 전에 도면을 보고 상태를 업데이트 시킨다.

브라우저는 업데이트 된 값을 기준으로 DOM을 수정하기 때문에 UI가 튀지 않는다.
