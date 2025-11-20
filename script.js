// ============================================
// API 키 설정
// ============================================
let API_CONFIG = {
    // 카카오 API 키 (필수)
    KAKAO_REST_API_KEY: 'YOUR_KAKAO_REST_API_KEY',
    KAKAO_JAVASCRIPT_KEY: 'YOUR_KAKAO_JAVASCRIPT_KEY',
    
    // 공공데이터 포털 API 키 (필수)
    CULTURE_PORTAL_API_KEY: 'YOUR_CULTURE_PORTAL_API_KEY',  // 문화포털
    TOUR_API_KEY: 'YOUR_TOUR_API_KEY',  // 한국관광공사
    
    // 기상청 API 키 (선택)
    WEATHER_API_KEY: 'YOUR_WEATHER_API_KEY'
};

// apikey.js가 로드되었다면 설정 덮어쓰기
if (typeof API_KEY_CONFIG !== 'undefined') {
    API_CONFIG = { ...API_CONFIG, ...API_KEY_CONFIG };
}

// 이벤트 데이터 (API 연동 후 제거)
const sampleEvents = [];

// 현재 필터 상태
let currentFilters = {
    region: '',
    date: '',
    genre: '',
    search: ''
};

// 지도 객체
let map;
let currentLocationMarker;

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// 앱 초기화
function initializeApp() {
    displayEvents();
    setupEventListeners();
    setupQuickFilters();
    loadKakaoSDK();
}

// 카카오맵 SDK 동적 로드
function loadKakaoSDK() {
    // API 키가 설정되지 않았으면 로드하지 않음
    if (API_CONFIG.KAKAO_JAVASCRIPT_KEY === 'YOUR_KAKAO_JAVASCRIPT_KEY') {
        console.warn('Kakao Maps API Key is missing.');
        return;
    }

    const script = document.createElement('script');
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${API_CONFIG.KAKAO_JAVASCRIPT_KEY}&libraries=services&autoload=false`;
    script.async = true;
    
    script.onload = () => {
        kakao.maps.load(() => {
            initMap();
        });
    };
    
    script.onerror = () => {
        console.error('Failed to load Kakao Maps SDK.');
    };
    
    document.head.appendChild(script);
}

// 지도 초기화
function initMap() {
    const mapContainer = document.getElementById('mapView');
    
    // 카카오맵 API가 로드되었는지 확인
    if (typeof kakao === 'undefined' || !kakao.maps) {
        console.error('Kakao Maps API is not loaded.');
        return;
    }

    // 플레이스홀더 제거
    mapContainer.innerHTML = '';

    const mapOption = { 
        center: new kakao.maps.LatLng(37.566826, 126.9786567), // 서울시청 중심
        level: 3 // 지도의 확대 레벨
    };

    map = new kakao.maps.Map(mapContainer, mapOption); 
    
    // 지도 컨트롤 추가 (줌 컨트롤, 스카이뷰 등)
    const zoomControl = new kakao.maps.ZoomControl();
    map.addControl(zoomControl, kakao.maps.ControlPosition.RIGHT);
    
    const mapTypeControl = new kakao.maps.MapTypeControl();
    map.addControl(mapTypeControl, kakao.maps.ControlPosition.TOPRIGHT);
}

// 현재 위치 가져오기
function getCurrentLocation() {
    if (navigator.geolocation) {
        // 로딩 표시 등을 추가할 수 있음
        
        navigator.geolocation.getCurrentPosition(function(position) {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            const locPosition = new kakao.maps.LatLng(lat, lon);
            
            // 마커가 있다면 제거
            if (currentLocationMarker) {
                currentLocationMarker.setMap(null);
            }
            
            // 마커 이미지 설정 (선택사항, 기본 마커 사용)
            
            // 마커 생성
            currentLocationMarker = new kakao.maps.Marker({  
                map: map, 
                position: locPosition
            }); 
            
            // 지도 중심 이동
            map.setCenter(locPosition);
            
        }, function(error) {
            console.error(error);
            let msg = '위치 정보를 가져올 수 없습니다.';
            if (error.code === 1) msg = '위치 정보 제공을 허용해주세요.';
            alert(msg);
        });
    } else {
        alert('이 브라우저에서는 위치 서비스를 지원하지 않습니다.');
    }
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 검색 입력 엔터키 이벤트
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchEvents();
            }
        });
    }

    // 필터 변경 이벤트
    const filters = ['regionFilter', 'dateFilter', 'genreFilter'];
    filters.forEach(filterId => {
        const element = document.getElementById(filterId);
        if (element) {
            element.addEventListener('change', applyFilters);
        }
    });
}

// 빠른 필터 설정
function setupQuickFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 활성 상태 토글
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            applyQuickFilter(filter);
        });
    });
}

// 빠른 필터 적용
function applyQuickFilter(filter) {
    switch(filter) {
        case '전체':
            currentFilters = { region: '', date: '', genre: '', search: '' };
            break;
        case '전시':
        case '공연':
        case '축제':
            currentFilters.genre = filter;
            document.getElementById('genreFilter').value = filter;
            break;
        case '이번주말':
            currentFilters.date = 'thisweek';
            document.getElementById('dateFilter').value = 'thisweek';
            break;
    }
    displayEvents();
}

// 검색 실행
function searchEvents() {
    const searchInput = document.getElementById('searchInput');
    currentFilters.search = searchInput.value.toLowerCase();
    displayEvents();
    
    // 결과 섹션으로 스크롤
    document.querySelector('.popular-events').scrollIntoView({ behavior: 'smooth' });
}

// 필터 적용
function applyFilters() {
    currentFilters.region = document.getElementById('regionFilter').value;
    currentFilters.date = document.getElementById('dateFilter').value;
    currentFilters.genre = document.getElementById('genreFilter').value;
    
    displayEvents();
}

// 이벤트 필터링
function filterEvents(events) {
    return events.filter(event => {
        // 지역 필터
        if (currentFilters.region && event.region !== currentFilters.region) {
            return false;
        }
        
        // 장르 필터
        if (currentFilters.genre && event.category !== currentFilters.genre) {
            return false;
        }
        
        // 검색어 필터
        if (currentFilters.search) {
            const searchLower = currentFilters.search;
            return event.title.toLowerCase().includes(searchLower) ||
                   event.location.toLowerCase().includes(searchLower) ||
                   event.description.toLowerCase().includes(searchLower);
        }
        
        // 날짜 필터 (간단한 구현)
        if (currentFilters.date) {
            const today = new Date();
            const eventStart = new Date(event.startDate);
            
            switch(currentFilters.date) {
                case 'today':
                    return eventStart.toDateString() === today.toDateString();
                case 'thisweek':
                    const weekEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                    return eventStart >= today && eventStart <= weekEnd;
                case 'thismonth':
                    return eventStart.getMonth() === today.getMonth();
                case 'nextmonth':
                    return eventStart.getMonth() === (today.getMonth() + 1) % 12;
            }
        }
        
        return true;
    });
}

// 이벤트 표시
function displayEvents() {
    const filteredEvents = filterEvents(sampleEvents);
    
    // 인기 행사 (전체 중 상위 4개)
    displayEventGrid('popularEvents', filteredEvents.slice(0, 4));
    
    // 카테고리별 이벤트
    const exhibitions = filteredEvents.filter(e => e.category === '전시');
    const performances = filteredEvents.filter(e => e.category === '공연');
    const festivals = filteredEvents.filter(e => e.category === '축제');
    
    displayEventGrid('exhibitionEvents', exhibitions.slice(0, 3));
    displayEventGrid('performanceEvents', performances.slice(0, 3));
    displayEventGrid('festivalEvents', festivals.slice(0, 3));
}

// 이벤트 그리드에 카드 표시
function displayEventGrid(gridId, events) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    
    if (events.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #94a3b8;">해당하는 행사가 없습니다.</p>';
        return;
    }
    
    grid.innerHTML = events.map(event => createEventCard(event)).join('');
    
    // 카드 클릭 이벤트 추가
    grid.querySelectorAll('.event-card').forEach(card => {
        card.addEventListener('click', function() {
            const eventId = parseInt(this.getAttribute('data-id'));
            showEventDetail(eventId);
        });
    });
}

// 이벤트 카드 생성
function createEventCard(event) {
    const categoryIcons = {
        '전시': 'fa-palette',
        '공연': 'fa-theater-masks',
        '축제': 'fa-flag'
    };
    
    const icon = categoryIcons[event.category] || 'fa-calendar';
    
    return `
        <div class="event-card" data-id="${event.id}">
            <div class="event-image" style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); display: flex; align-items: center; justify-content: center;">
                <i class="fas ${icon}" style="font-size: 4rem; color: white; opacity: 0.3;"></i>
            </div>
            <div class="event-content">
                <span class="event-category">${event.category}</span>
                <h3 class="event-title">${event.title}</h3>
                <div class="event-info">
                    <div class="event-info-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${event.location}</span>
                    </div>
                    <div class="event-info-item">
                        <i class="fas fa-calendar"></i>
                        <span>${formatDate(event.startDate)} ~ ${formatDate(event.endDate)}</span>
                    </div>
                    <div class="event-info-item">
                        <i class="fas fa-clock"></i>
                        <span>${event.time}</span>
                    </div>
                </div>
                <div class="event-price">
                    <i class="fas fa-ticket-alt"></i> ${event.price}
                </div>
            </div>
        </div>
    `;
}

// 날짜 포맷 함수
function formatDate(dateString) {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}`;
}

// 이벤트 상세 정보 표시
function showEventDetail(eventId) {
    const event = sampleEvents.find(e => e.id === eventId);
    if (!event) return;
    
    const modal = document.getElementById('eventModal');
    const modalBody = document.getElementById('modalBody');
    
    const categoryIcons = {
        '전시': 'fa-palette',
        '공연': 'fa-theater-masks',
        '축제': 'fa-flag'
    };
    
    const icon = categoryIcons[event.category] || 'fa-calendar';
    
    modalBody.innerHTML = `
        <div class="modal-header">
            <span class="badge badge-primary"><i class="fas ${icon}"></i> ${event.category}</span>
            <h2 class="modal-title">${event.title}</h2>
        </div>
        <div class="modal-image" style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); display: flex; align-items: center; justify-content: center; min-height: 300px;">
            <i class="fas ${icon}" style="font-size: 6rem; color: white; opacity: 0.3;"></i>
        </div>
        <div class="modal-details">
            <div class="modal-detail-item">
                <i class="fas fa-align-left"></i>
                <div class="modal-detail-content">
                    <div class="modal-detail-label">행사 소개</div>
                    <div class="modal-detail-text">${event.description}</div>
                </div>
            </div>
            <div class="modal-detail-item">
                <i class="fas fa-map-marker-alt"></i>
                <div class="modal-detail-content">
                    <div class="modal-detail-label">장소</div>
                    <div class="modal-detail-text">${event.location} (${event.region})</div>
                </div>
            </div>
            <div class="modal-detail-item">
                <i class="fas fa-calendar-alt"></i>
                <div class="modal-detail-content">
                    <div class="modal-detail-label">행사 기간</div>
                    <div class="modal-detail-text">${event.startDate} ~ ${event.endDate}</div>
                </div>
            </div>
            <div class="modal-detail-item">
                <i class="fas fa-clock"></i>
                <div class="modal-detail-content">
                    <div class="modal-detail-label">운영 시간</div>
                    <div class="modal-detail-text">${event.time}</div>
                </div>
            </div>
            <div class="modal-detail-item">
                <i class="fas fa-ticket-alt"></i>
                <div class="modal-detail-content">
                    <div class="modal-detail-label">관람료</div>
                    <div class="modal-detail-text" style="color: #ec4899; font-weight: 700; font-size: 1.1rem;">${event.price}</div>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// 모달 닫기
function closeModal() {
    const modal = document.getElementById('eventModal');
    modal.style.display = 'none';
}

// 모달 외부 클릭 시 닫기
window.onclick = function(event) {
    const modal = document.getElementById('eventModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

// 네비게이션 링크 활성화
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        
        const target = this.getAttribute('href');
        if (target !== '#home') {
            const section = document.querySelector(target);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
});
