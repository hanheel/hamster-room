---
title: "multipart/form-data 요청에서 발생한 415 오류 트러블슈팅"
date: 2025-10-12
category: "트러블슈팅"
tags: ["415에러","프론트엔드"]
summary: "프론트엔드에서 서버로 방명록 수정 요청을 보낼 때 415 오류와 함께 위 메세지를 마주쳤다. 1.  전송해야 하는 데이터는 multipart/form 형식으로, 위 이미지처럼 JSON 객체와 file을 함께 전송해야…"
source: "https://hanheel.tistory.com/entry/multipartform-data-%EC%9A%94%EC%B2%AD%EC%97%90%EC%84%9C-%EB%B0%9C%EC%83%9D%ED%95%9C-415-%EC%98%A4%EB%A5%98-%ED%8A%B8%EB%9F%AC%EB%B8%94%EC%8A%88%ED%8C%85"
thumbnailTitle: "multipart 요청에서 발생한 415 오류"
highlight: "415 오류"
---

![415 오류와 함께 출력된 메세지](/posts/multipartform-data-요청에서-발생한-415-오류-트러블슈팅/02.png)

## 문제 상황 정리

프론트엔드에서 서버로 방명록 수정 요청을 보낼 때 **415 오류와** 함께 **위 메세지**를 마주쳤다.

![](/posts/multipartform-data-요청에서-발생한-415-오류-트러블슈팅/03.png)

1.  전송해야 하는 데이터는 multipart/form 형식으로, 위 이미지처럼 JSON 객체와 file을 함께 전송해야 했다.
2.  파일을 보내지 않는 요청에서도, application/octet-stream이 지원되지 않는다는 에러가 출력되고 있었다.
3.  하지만 같은 데이터에 대해 Swagger로 요청을 보냈을 땐 정상 작동했다.

## 시도해 본 방식

415 오류는 서버가 요청의 본문을 이해하지 못할 때 발생한다. 즉, 요청의 Content-type 헤더가 서버가 처리할 수 없는 형식일 때 서버측에서 거부하는 현상이다.

따라서 우선 기존 로직의 content-type을 확인했다.

1.  **multipart/form-data로 전송시에 기존 content-type 제거**
    
    ```
    const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    };
    ```
    
    기본적으로 header의 content-type이 application/json으로 설정되어 있었다. 이 위에 multipart/form-data 형식을 덮어씌우고 있는 형태였는데,이럴 경우 브라우저가 자동으로 boundary를 추가하지 못해 multipart 구조 자체가 깨지는 문제가 발생할 수 있었다. boundary는 아래 예시에서 "WebKitFormBoundary" 뒤에 붙는 토큰값을 의미한다.

```bash
Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryprdYa7ZQRTMrojFJ ←  해당 토큰값

------WebKitFormBoundaryprdYa7ZQRTMrojFJ
Content-Disposition: form-data; name="request"
Content-Type: text/plain

{"name":"졸업전시","description":"..."}
------WebKitFormBoundaryprdYa7ZQRTMrojFJ--
```

따라서 전송 content-type이 multipart/form-data 일 경우에는 기존의 content-type을 완전히 제거할 수 있도록 설정하였다.

```
if (body instanceof FormData) {
const newHeaders = { ...headers };
delete newHeaders['Content-Type'];
delete newHeaders['content-type'];
return newHeaders;
}
```

결과적으로 정상적인 multipart 전송 구조를 확보했다.  
application/octet-stream is not supported 라는 에러는 해결됐지만, 여전히 415 오류가 발생했다.

2.  **formData 내부 객체에 대한 content-type 설정**  
    HTTP 요청 본문을 살펴봤다. formdata내부에 request객체에 대한 content-type 부분이 눈에 들어왔다.

```bash
Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryprdYa7ZQRTMrojFJ

------WebKitFormBoundaryprdYa7ZQRTMrojFJ
Content-Disposition: form-data; name="request"
Content-Type: text/plain   ← 문제의 핵심

{"name":"졸업전시","description":"..."}
------WebKitFormBoundaryprdYa7ZQRTMrojFJ--
```

전체 요청은 multipart/form-data이지만, 그 내부 파트에 대한 content-type은 따로 주어지는 것이고, 그 content-type에서 문제가 생긴 게 아닌가 싶었다.

## 원인 파악

위 추론을 기반으로 원인을 파악했다.  
브라우저는 FormData 를 보낼 때 각 파트에 별도의 Content-type을 붙인다

즉, 전체 요청은 multipart/form-data, 하지만 내부 request파트는 text/plain으로 전송된다.  
하지만 spring은 기본적으로 application/json일 때만 JSON 파싱을 시도한다. 브라우저의 설정으로 text/plain으로 JSON 객체가 넘어가기 때문에 JSON 파싱을 시도조차하고 있지 않는 것이다.   
이 때문에 Spring은 해당 text/plain으로 오는  자체를 인식하지 못하고 415를 발생시킨다.

## 해결 방안

**1\. 클라이언트에서 Blob으로 감싸 JSON 타입을 명시한다**  
브라우저에서는 문자열을 받을 경우 무조건 text/plain으로 전송한다. 이는 수정할 수 없다.  
하지만 이를 Blob으로 바꾼다면 달라진다. Blob은 원하는 MIME 타입을 직접 지정할 수 있는 유일한 객체이다. 따라서, application/type으로 타입을 명시할 수 있다.위와 같이 설정한다면, 이 객체가 applicaion/json MIME 타입으로 인식된다. 이를 FormData에 append 할 경우 그 blob의 MIME 타입이 그대로 내부의 content-type에 반영되고, 문제는 해결된다.

```bash
formData.append( 'request', new Blob([JSON.stringify(updatedData)], { type: 'application/json', }), );
```

**2\. 서버가 표준 FormData (text/plain)도 파싱하도록 허용한다.**  
서버에서 text/plain 파싱도 허용할 경우, 정말로 단순 텍스트만 들어와야 하는 곳에서도 잘못된 JSON이 들어와 혼란이 생길 수 있다.

따라서 일반적으로 1번의 방식을 더 권장한다.

## Swagger는 왜 정상 작동했는가?

그럼 Swagger에서는 왜 정상 동작했을까?  
Swagger UI는 서버 코드 내부 @ReqeustPart의 타입 정보를 기반으로 각 필드에 맞는 Content-type을 자동으로 지정한다.  
간단하게 말하면, 서버가 제공하는 API 스펙을 읽어 그에 맞는 HTTP 요청을 자동으로 생성하는 것이다.

따라서 request 필드가 객체(object) 타입으로 정의되어 있으면, Swagger는 이 필드를 application/json으로 인식하고 해당 Content-Type을 설정하여 전송한다. 이 때문에 Swagger에서는 같은 오류가 발생하지 않았던 것이다.

## 결론

415 오류가 발생했다면, 요청의 Content-Type이 서버가 기대하는 형식과 일치하는지 반드시 확인해야 한다!  
multipart/form-data 요청이라면, 단순히 상위 헤더뿐 아니라 내부 각 파트의 Content-Type 또한 올바르게 지정되어 있는지 점검할 필요가 있다.
