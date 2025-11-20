# 🔑 CultureMap API 키 발급 가이드

## 필수 API 키

### 1. 카카오 API (필수) - 지도 및 위치 서비스

**발급 방법:**
1. [카카오 개발자 센터](https://developers.kakao.com/) 접속
2. 로그인 후 "내 애플리케이션" 클릭
3. "애플리케이션 추가하기" 클릭
4. 앱 이름 입력 (예: CultureMap) 후 저장
5. 생성된 앱 선택 → "앱 키" 확인

**필요한 키:**
- **JavaScript 키**: 웹 페이지에서 카카오맵 표시용
- **REST API 키**: 서버에서 카카오 API 호출용

**설정 방법:**
```javascript
// script.js 파일의 API_CONFIG에 입력
KAKAO_JAVASCRIPT_KEY: 'bc093adb260764a6b24b453357c8e820',
KAKAO_REST_API_KEY: '8c680b3768966df7d4aa1861a4c9ea49',
```

**플랫폼 등록 (중요):**
- 앱 선택 → "플랫폼" → "Web 플랫폼 등록"
- 사이트 도메인 입력 (개발 시: `http://localhost` 또는 `http://127.0.0.1`)

---

### 2. 문화포털 API (필수) - 전시/공연 정보

**발급 방법:**
1. [공공데이터포털](https://www.data.go.kr/) 접속
2. 회원가입 및 로그인
3. 검색창에 "문화포털" 검색
4. "문화포털 문화예술 공연/전시 정보 조회 서비스" 선택
5. "활용신청" 클릭 → 상세정보 입력
6. 승인 후 "마이페이지" → "인증키 발급현황"에서 확인

**API 명:**
- 문화예술 공연행사 정보
- 전시정보 조회 서비스

**승인 시간:** 약 1~2시간 (즉시 또는 익일)

**설정 방법:**
```javascript
CULTURE_PORTAL_API_KEY: '6c4b8eb6-e709-441b-b2d9-11021b41d147',
```

**API 문서:**
- [문화포털 API 문서](https://www.culture.go.kr/open_api/open_api.do)

---

### 3. 한국관광공사 API (필수) - 축제 정보

**발급 방법:**
1. [공공데이터포털](https://www.data.go.kr/) 접속
2. 검색창에 "한국관광공사" 검색
3. "한국관광공사_국문 관광정보 서비스" 선택
4. "활용신청" 클릭
5. 승인 후 인증키 확인

**API 명:**
- 행사정보조회
- 지역기반 관광정보조회
- 축제정보조회

**승인 시간:** 즉시 또는 약 1~2시간

**설정 방법:**
```javascript
TOUR_API_KEY: 'a840a5ad65e360f78621fc44725022e66f951d3659cea20e297a7a1b21e2929a',
```

**API 문서:**
- [Tour API 가이드](https://apis.data.go.kr/B551011/KorService1/areaBasedList1)

---

## 선택 API 키

### 4. 기상청 단기예보 API (선택) - 날씨 정보

**발급 방법:**
1. [공공데이터포털](https://www.data.go.kr/) 접속
2. 검색창에 "기상청 단기예보" 검색
3. "기상청_단기예보 ((구)_동네예보) 조회서비스" 선택
4. "활용신청" 클릭
5. 승인 후 인증키 확인

**API 명:**
- 단기예보조회

**승인 시간:** 약 1~2시간

**설정 방법:**
```javascript
WEATHER_API_KEY: 'a840a5ad65e360f78621fc44725022e66f951d3659cea20e297a7a1b21e2929a',
```

---

## API 키 설정 완료 후

### script.js 파일 수정
```javascript
const API_CONFIG = {
    KAKAO_REST_API_KEY: '발급받은_카카오_REST_키',
    KAKAO_JAVASCRIPT_KEY: '발급받은_카카오_JS_키',
    CULTURE_PORTAL_API_KEY: '발급받은_문화포털_키',
    TOUR_API_KEY: '발급받은_관광공사_키',
    WEATHER_API_KEY: '발급받은_기상청_키'  // 선택사항
};
```

### 카카오맵 스크립트 추가 (index.html)
HTML 파일의 `</body>` 태그 바로 위에 추가:
```html
<script type="text/javascript" 
    src="//dapi.kakao.com/v2/maps/sdk.js?appkey=YOUR_KAKAO_JAVASCRIPT_KEY">
</script>
<script src="script.js"></script>
```

---

## 보안 권장사항

### 프론트엔드에서 API 키 노출 방지
현재는 클라이언트 사이드 구현이지만, 실제 배포 시에는:

1. **백엔드 서버 구축** (Node.js + Express 권장)
   ```
   frontend (React) → backend (Node.js) → API 서버들
   ```

2. **환경변수 사용** (.env 파일)
   ```
   CULTURE_PORTAL_API_KEY=your_key_here
   TOUR_API_KEY=your_key_here
   ```

3. **.gitignore에 API 키 파일 추가**
   ```
   .env
   config.js
   ```

---

## API 사용량 제한

| API | 일일 트래픽 제한 | 초당 요청 제한 |
|-----|----------------|---------------|
| 카카오 맵 | 300,000회 | 제한 없음 |
| 문화포털 | 10,000회 | 제한 없음 |
| 한국관광공사 | 10,000회 | 제한 없음 |
| 기상청 | 10,000회 | 제한 없음 |

**참고:** 일반적인 사용에는 충분하지만, 실제 서비스 시 트래픽 모니터링 필요

---

## API 연동 예제 코드

### 문화포털 API 호출 예제
```javascript
async function fetchCultureEvents() {
    const url = 'http://www.culture.go.kr/openapi/rest/publicperformancedisplays/d/';
    const params = {
        serviceKey: API_CONFIG.CULTURE_PORTAL_API_KEY,
        rows: 10,
        sortStdr: '1'
    };
    
    try {
        const response = await fetch(`${url}?${new URLSearchParams(params)}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API 호출 오류:', error);
    }
}
```

### 한국관광공사 API 호출 예제
```javascript
async function fetchFestivals() {
    const url = 'http://apis.data.go.kr/B551011/KorService1/searchFestival1';
    const params = {
        serviceKey: API_CONFIG.TOUR_API_KEY,
        numOfRows: 10,
        pageNo: 1,
        MobileOS: 'ETC',
        MobileApp: 'CultureMap',
        _type: 'json',
        listYN: 'Y',
        arrange: 'A'
    };
    
    try {
        const response = await fetch(`${url}?${new URLSearchParams(params)}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API 호출 오류:', error);
    }
}
```

---

## 문제 해결

### CORS 오류 발생 시
공공데이터 API는 CORS 제한이 있을 수 있습니다. 해결 방법:

1. **백엔드 프록시 서버 사용** (권장)
2. **Chrome CORS 확장 프로그램** (개발 시)
3. **CORS Proxy 서비스** (테스트용)

### API 키가 작동하지 않을 때
1. 키 재발급 확인
2. 승인 상태 확인 (마이페이지)
3. URL 인코딩 확인
4. 트래픽 제한 확인

---

## 참고 링크

- [카카오 개발자 센터](https://developers.kakao.com/)
- [공공데이터포털](https://www.data.go.kr/)
- [문화포털 오픈API](https://www.culture.go.kr/open_api/open_api.do)
- [한국관광공사 Tour API](https://api.visitkorea.or.kr/)

---

## 다음 단계

1. ✅ API 키 발급 완료
2. ⬜ script.js에 API 키 입력
3. ⬜ API 연동 코드 작성
4. ⬜ 백엔드 서버 구축 (선택)
5. ⬜ 실제 데이터로 테스트
