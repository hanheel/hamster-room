---
title: "OOM과 다운로드 최적화 (2) - 스트리밍 방식 + File System API 적용"
date: 2025-09-23
category: "최적화"
tags: ["성능최적화","우테코","우테코7기","프론트엔드"]
summary: "이 문서에서는 1.  스트리밍 다운로드 방식을 사용하여 메모리 점유율 최소화시키기 2.  File System API를 활용하여 메모리 피크 삭제하기 이렇게 2가지를 실제로 어떻게 구현했는지 코드 흐름을 따라가며 정…"
source: "https://hanheel.tistory.com/entry/%EB%8B%A4%EC%9A%B4%EB%A1%9C%EB%93%9C-%EC%B5%9C%EC%A0%81%ED%99%94-2-service-worker-%EC%8A%A4%ED%8A%B8%EB%A6%AC%EB%B0%8D-%EB%B0%A9%EC%8B%9D-%EA%B5%AC%ED%98%84"
thumbnailTitle: "OOM과 다운로드 최적화 (2) 스트리밍 방식"
highlight: "OOM"
---

이 문서에서는

1.  **스트리밍 다운로드 방식을 사용하여 메모리 점유율 최소화시키기**
2.  **File System API를 활용하여 메모리 피크 삭제하기**  
    이렇게 2가지를 실제로 어떻게 구현했는지 코드 흐름을 따라가며 정리해 보았다.

우선, 로직을 분석하기에 앞서 기존 다운로드 방식과 스트리밍 다운로드 방식의 차이점에 대해 명확히 짚고 넘어가려고 한다.

## **문제 되짚어 보기**

### **기존 방식**

![](/posts/다운로드-최적화-2-service-worker-스트리밍-방식-구현/02.png)

기존 방식은 위 도식과 같다.

**1\. S3(저장소)에서 다운받고자 하는 사진을 가져온 후, 해당 이미지를 메모리에 Blob 형태로 차곡차곡 올린다.**

```typescript
        // S3에서 사진을 가져온 뒤
        const response = await fetch(downloadInfo.url);
        if (!response.ok) {
          throw new Error(`다운로드 실패: ${downloadInfo.originalName}`);
        }
        // blob 형태로 메모리에 차곡차곡 올린다
        const blob = await response.blob();
```

**2. 요청한 모든 이미지를 가져왔다면, 메모리에 전체 이미지를 올려 zip으로 묶는다.**

아래처럼 .blob()을 호출하는 시점에 zipBuffer(ArrayBuffer)가 생성되고, 이 zipBuffer를 참조하는 Blob이 생성된다

\*참조 Blob은 메모리에 큰 영향을 주진 않는다

```typescript
    const zipBlob = await downloadZip(validFiles).blob();
```

**3\. 가상의 a 태그를 생성하고 download 이벤트를 트리거하여 2번의 zip파일을 사용자 기기에 다운로드 한다.**

\*이 때, a 태그에 href 속성으로 다운로드 할 대상을 전달해야 하므로

createObjectURL을 사용해서 Blob을 URL 형태로 변환해 주어야 한다. 

```typescript
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = `${spaceName}.zip`;
    link.click();

    URL.revokeObjectURL(link.href);
```

### **문제점**

이 방식은 2차례에 걸쳐 크게 메모리를 점유한다. (빨간색 글씨 참조)

그 이유는 다음과 같다.

![](/posts/다운로드-최적화-2-service-worker-스트리밍-방식-구현/03.png)

**1\. 이미지 개수만큼 Blob이 메모리에 누적된다**

-   다량의 이미지를 다운로드하면 각 파일이 Blob 형태로 메모리에 쌓인다.
-   그리고 zip 생성이 시작되기 전까지 해제되지 않는다  
    ex. 100장의 고해상도 이미지라면, 100개의 Blob이 메모리에 그대로 머무른다

**2\. ZIP 생성 과정에서 전체 데이터가 한 번 더 메모리에 복사된다**

-   zip을 만들기 위해선 각 Blob 데이터를 모두 다시 읽어 새로운 버퍼에 재구성해야 한다. (zipBuffer)
-   이 때 전체 데이터가 다시 메모리에 할당되므로 메모리 사용량이 순간적으로 2배로 증가한다

해결책을 적용한 아키텍처와 함께 비교하면, 기존 방식의 문제점을 더 명확히 알 수 있다.

## **해결책**

위같은 문제를 해결하기 위해 스트리밍 다운로드와 File System API를 도입했다

### **1\. 스트리밍 다운로드 도입**

> 스트리밍 방식 : 청크를 메모리에 올리지 않고 zip 생성 함수로 바로 흘려보내 메모리 점유를 최소화 하는 방식

스트리밍 방식을 도입하면 다음과 같이 S3에서 파일을 가져왔을 때 생기는 메모리 점유율을 줄일 수 있다.

![](/posts/다운로드-최적화-2-service-worker-스트리밍-방식-구현/04.png)

S3에서 다운받고자 하는 사진을 가져올 때 청크 단위로 쪼개서 가져오게 되는데,

이를 합치지 않고 zip을 만드는 함수에 곧바로 전달한다.

**메모리에서 원본 이미지를 점유하는 구간이 사라지니 당연히 메모리 점유율도 낮아진다.**

S3에서 원본 이미지를 가져와 메모리에 적재하지 않는 구간만 다르고, 나머지는 기존 방식과 동일하다.

똑같이 zipBuffer가 생성되며, a 태그를 통해 사용자 기기에 다운로드 된다.

### **2\. 스트리밍 다운로드 + File System API 도입**

File System API를 도입하면 남아있던 메모리 점유율도 함께 정리할 수 있다.

![](/posts/다운로드-최적화-2-service-worker-스트리밍-방식-구현/05.png)

스트리밍 다운로드가 S3에서 가져온 파일이 메모리를 점유하는 것을 줄여줬다면,

File System API는 zip파일을 생성할 때 생기는 메모리를 줄여준다.

File System API를 사용하면 zip청크 (zip을 만드는 함수에서 반환한다) 를 곧바로 사용자의 디스크에 쓸 수 있다.

즉, zipBuffer를 만들 필요가 없다.

그만큼 메모리 점유율도 줄게 된다.

**단, File System API는 사파리에서 지원하지 않는다.**

따라서 사파리를 제외한 다른 브라우저에서 사용하도록 설정했다.

> **💡 왜 굳이 복잡하게 직접 구현했어요? Stream saver같은 걸 써볼 생각은요?**  
>   
> Stream saver는 사파리에서 지원하지 않는다.  
> iOS 사파리에서 안정적으로 메모리를 확보하는 것을 목표로 하는 만큼, 보다 넓은 범위를 지원할 수 있도록 직접 스트리밍 다운로드를 구현하는 편이 낫다고 판단했다.

* * *

## **스트리밍 다운로드 구현**

**downloadFilesGenerator**

이 함수는 S3에서 파일을 가져와 청크를 반환하는 역할을 한다.

```typescript
async function* downloadFilesGenerator(downloadInfos) {
  let completedFetches = 0;
  for (const info of downloadInfos) {
    if (reloadFlag) {
      throw new Error('다운로드 중 새로고침 발생');
    }
    const response = await fetch(info.url);
    if (!response.ok || !response.body) {
      throw new Error(`다운로드 실패 : ${info.url}`);
    }
    completedFetches++;
    await sendDownloadProgress(completedFetches, downloadInfos.length);
    yield {
      name: info.originalName,
      input: response.clone().body,
      lastModified: new Date(),
    };
  }
}
```

결국 files라는 배열 안에 받아온 파일 청크를 차곡차곡 쌓는 과정이 추가돼야 했고, 이는 스트리밍 다운로드를 도입한 의도에 반하는 로직이었다. 따라서 한 번 반복문을 돌면서 S3에서 파일을 가져왔다면 이를 downloadZip함수에 곧바로 넣어주고자 제너레이터 문법을 사용했다.

****💡 왜 제너레이터를 사용했나요?**  
**1\. S3에서 청크를 가져오는 로직과, zip을 만드는 책임을 분리하고자**  
**S3에서  청크를 가져오는 건 데이터의 생산자 포지션이었고, 아래에서 설명하는 downloadZip은 데이터의 소비자 포지션이었기 때문에 분리하는 것이 책임 측면에서 적절하다고 판단했다.**  
**2\. 메모리 점유율을 최소화 하기 위해서**  
**이렇게 함수를 분리하는 과정에서 제너레이터를 쓰지 않으면 모든 청크를 다시 다 쌓는 과정이 필요하고 (아래 함수 참조),

결국 또 메모리 점유율이 발생하여 스트리밍 다운로드를 구현한 의미가 사라지기 때문이다.  
처음엔 제너레이터를 사용하지 않고 다음과 같이 구현했다.

```
async function downloadFilesWithoutGenerator(downloadInfos) {

  const files = [];

  for (const info of downloadInfos) {
    const response = await fetch(info.url);

    if (!response.ok || !response.body) {
      throw new Error(`다운로드 실패 : ${info.url}`);
    }

    // 문제 포인트: 모든 파일을 배열에 쌓아두고 있음
    files.push({
      name: info.originalName,
      input: response.clone().body,
      lastModified: new Date(),
    });
  }

  // 모든 파일을 메모리에 쌓은 후 ZIP 생성 시도
  return downloadZip(files);
}
```

**handleZipStream**  

이 함수는 파일 청크를 받아 zipBuffer를 생성하는 부분을 맡는다.

```typescript
let isDownloading = false;

const handleZipStream = async (downloadInfos, zipName) => {
  if (isDownloading) {
    throw new Error('이미 다운로드 중입니다.');
  }

  try {
    isDownloading = true;

    // S3에서 chunk를 가져오고, 이를 곧바로 zip 스트림으로 전달
    const files = downloadFilesGenerator(downloadInfos);
    const zipStream = downloadZip(files); // ReadableStream 형태

    // zipName 인코딩
    const encodedZipName = encodeURIComponent(zipName);

    return {
      stream: zipStream.body,   // ReadableStream
      fileName: encodedZipName, // 인코딩된 파일명
    };

  } catch (error) {
    throw new Error(`개별 fetch 중 다운로드 실패: ${error.message}`);
  } finally {
    isDownloading = false;
  }
};
```

코드 흐름은 다음과 같다.

1.  **함수에 스트리밍 다운로드 요청이 들어온다.**  
     - downloadInfo는 다운로드가 필요한 객체의 S3 주소가 담겨져있다  
     - zipName은 추후에 완성된 zip파일에 설정할 이름이 담겨져 있다
2.  **downloadFilesGenerator 라는 함수를 통해서 실제 S3에서 파일을 순차적으로 가져온다** (추후 설명)
3.  **받은 파일은 client-zip 라이브러리의 downloadZip 함수에 직접적으로 전달되고, client-zip은 청크를 모아 하나의 zip을 생성한다.**
4.  **encodeURIComponent 함수를 통해 브라우저가 서버 파일 이름을 제대로 해석하도록 인코딩해준다.** (가끔 url에서 보이는 %E3%83%86처럼 구성된 문자열이 이런 것)
5.  **zipStream과 파일명을 리턴한다.** (사용자 기기에 다운로드하는 함수에 넘겨진다)

## **File System API의 도입**

위와 같은 스트리밍 방식의 도입으로, S3에서 파일을 가져올 때 메모리에 차곡차곡 쌓여 생기는 메모리 점유율을 낮출 수 있었다.  
이제 두 번째 문제, 메모리 피크를 해결해 보려고 한다.

앞서 말했 듯, File System API를 도입하면 zipBuffer를 생성하지 않고 zip 청크를 사용자 기기에 직접 쓰게 된다.

우리가 다운로드 시 자주 보는 다음과 같은 화면이 File System API를 도입한 화면이다.

![사용자가 직접 디렉토리를 지정하면, 그 디렉토리에 곧바로 zip 파일이 쓰여진다.](/posts/다운로드-최적화-2-service-worker-스트리밍-방식-구현/06.png)

로직은 제공되는 showSaveFilePicker 함수만으로도 간단하게 구현할 수 있었다.

```
const saveZipByFilePicker = async (body: ReadableStream<Uint8Array>) => {
  try {
    // biome-ignore lint/suspicious/noExplicitAny: any 사용 필요
    const handle = await (window as any).showSaveFilePicker({
      suggestedName: `${spaceName}.zip`,
      types: [
        {
          description: 'Zip file',
          accept: { 'application/zip': ['.zip'] },
        },
      ],
    });

    const writable = await handle.createWritable();
    await body.pipeTo(writable);
  } catch (error) {
    if (!(error instanceof Error)) return;

    throw error;
  }
};
```

> **AbortError에 대한 처리**  
> File System API를 사용하면 아래와 같은 디렉토리 선택 모달이 뜬다.  
> 
> ![다운받는 디렉토리를 설정하는 ㅁ달창](/posts/다운로드-최적화-2-service-worker-스트리밍-방식-구현/07.png)
> 
>   
> 이 화면에서 "취소"를 누른다면 AbortError가 발생한다.  
> 로직 상으로는 에러지만, 엄밀히 말하면 다운로드를 직접 취소한 것이기 때문에 예상하지 못한 에러 동작이 아니다.  
> 즉, 에러가 다운로드가 취소되었다는 정보를 전달하는 방식으로 처리할 필요가 있었다.  
> 따라서 catch 문에 다음과 같은 코드를 추가했다

```
if (error.name === 'AbortError') {
  showToast({
    text: '다운로드가 취소되었습니다.',
    type: 'info',
  });
}
```

## 안정성과 분기처리

File System API도 사파리 등의 브라우저에서 지원되지 않는다.  
따라서 아래와 같은 분기처리를 도입했다

1.  File System API를 지원한다면 만들어진 zip 파일을 곧바로 사용자의 디스크에 쓰는 로직을 연결한다
2.  File System API를 지원하지 않는다면 a태그를 생성하여 다운로드를 트리거하는 방식을 사용한다

앞에서 제작한 함수들을 분기처리를 통해 적절하게 사용할 수 있도록 연결해줬다. (if문과 함수 연결 뿐이라 코드 생략)

## 결론

스트리밍 방식과 File System API를 조합하여 메모리 사용량을 안정적으로 관리하는 방식을 설계했다.  
해당 구조를 도입하기까지 다양한 제약과 오류를 해결하는 과정이 있었으며, 그 과정에서 가장 실효성 있는 접근을 도출하는 데 집중해 볼 수 있었다.

👇 구체적인 개선 효과와 수치는 다음 문서에서 상세히 정리했다.  
[최적화 결과 문서](https://hanheel.tistory.com/entry/OOM%EA%B3%BC-%EB%8B%A4%EC%9A%B4%EB%A1%9C%EB%93%9C-%EC%B5%9C%EC%A0%81%ED%99%94-3-%EC%B5%9C%EC%A0%81%ED%99%94-%EA%B2%B0%EA%B3%BC)
