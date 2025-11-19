/**
 * 메인 섹션의 인터랙티브 퍼즐 애니메이션 구현
 * * [주요 기능]
 * 1. HTML 이미지 태그를 Canvas 기반의 퍼즐 조각으로 변환
 * 2. 스크롤이 해당 섹션에 도달하면 물리 효과(중력, 바운스)와 함께 조각 낙하
 * 3. 마우스/터치 드래그 앤 드롭으로 퍼즐 맞추기 (자석 스냅 효과)
 * 4. 비동기 이미지 로딩 처리 및 디자인에 맞춘 커스텀 그리드 배치

 * * 주석은 google gemini로 작성했습니다. (코드를 처음 읽는 사람도 이해하기 쉽도록 요청)
 */

document.addEventListener("DOMContentLoaded", () => {
    // --- 1. 초기 설정 및 DOM 요소 준비 ---
    
    // 퍼즐이 들어갈 컨테이너 선택
    const container = document.querySelector('.section-puzzle-box');

    // 예외 처리: 컨테이너가 없으면 스크립트 중단 (에러 방지)
    if (!container) {
        console.error("에러: .section-puzzle-box 요소를 찾을 수 없습니다.");
        return;
    }

    // HTML에 정의된 img 태그들로부터 이미지 소스(URL)만 추출
    // 실제 렌더링은 Canvas에서 처리하므로 기존 img 태그는 숨김 처리
    const domImages = Array.from(container.querySelectorAll('img'));
    const imageUrls = domImages.map(img => img.src);
    domImages.forEach(img => img.style.display = 'none');

    // 캔버스 생성 및 컨테이너에 추가
    const canvas = document.createElement('canvas');
    canvas.classList.add('puzzle-canvas'); // CSS 제어를 위한 클래스 추가
    const ctx = canvas.getContext('2d');
    container.appendChild(canvas);

    // 캔버스 해상도 설정 (CSS 스타일과 1:1 매칭)
    const canvasWidth = 1100;
    const canvasHeight = 436;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    // 반응형 대응을 위해 스타일 크기도 100%로 지정
    canvas.style.width = "100%";
    canvas.style.height = "100%";


    // --- 2. 퍼즐 설정 (Configuration) ---

    const PIECE_SIZE = 120; // 각 퍼즐 조각의 기본 크기 (px)
    const COLS = 4;         // 전체 그리드 열 개수
    const ROWS = 3;         // 전체 그리드 행 개수
    const SNAP_DISTANCE = 40; // 조각이 자석처럼 붙는 인식 거리

    // 퍼즐 전체를 화면 중앙에 배치하기 위한 오프셋 계산
    // Math.floor를 사용하여 소수점 좌표로 인한 렌더링 깨짐 방지
    const startXOffset = Math.floor((canvasWidth - (COLS * PIECE_SIZE)) / 2);
    
    // 상단 여백은 10px로 고정하여 신발이 너무 아래로 처지지 않게 조정
    const startYOffset = 10; 

    // 상태 관리 변수들
    let pieces = [];           // 생성된 퍼즐 조각 객체들을 담을 배열
    let loadedImages = [];     // 로딩 완료된 이미지 객체 배열
    let selectedPiece = null;  // 현재 드래그 중인 조각
    let isDragging = false;    // 드래그 상태 플래그
    let startMouseX, startMouseY; // 드래그 시작 좌표
    let isAnimationStarted = false; // 스크롤 트리거 감지 플래그


    // --- 3. 퍼즐 조각 클래스 정의 (OOP) ---
    /**
     * 개별 퍼즐 조각의 속성(위치, 이미지, 물리엔진)과 동작을 정의합니다.
     */
    class PuzzlePiece {
        constructor(img, x, y, w, h, isDummy = false) {
            this.img = img;         // 실제 이미지 객체
            this.isDummy = isDummy; // 더미(Kicks.js 박스) 여부
            this.width = w;         // 조각 너비
            this.height = h;        // 조각 높이
            
            // 정답 위치 (Grid Layout에 맞춘 목표 좌표)
            this.targetX = x;
            this.targetY = y;

            // 초기 상태 설정
            if (isDummy) {
                // 더미는 처음부터 제자리에 고정 (퍼즐 아님)
                this.x = this.targetX;
                this.y = this.targetY;
                this.isSolved = true; 
                this.isLanded = true; 
            } else {
                // 실제 퍼즐은 화면 위쪽(보이지 않는 곳)에서 랜덤하게 시작
                this.isSolved = false;
                this.isLanded = false;
                this.x = Math.random() * (canvasWidth - this.width);
                this.y = -200 - Math.random() * 600; // 시간차 낙하를 위한 랜덤 Y값
            }

            // 물리 엔진 변수 (낙하 애니메이션용)
            this.vy = 0;          // Y축 속도
            this.gravity = 0.5;   // 중력 가속도
            this.bounce = -0.4;   // 바닥 탄성 계수 (튀어오르는 정도)
            
            // 바닥 높이를 약간씩 다르게 주어 자연스럽게 쌓이는 느낌 연출
            this.floorY = canvasHeight - this.height - (Math.random() * 30);
        }

        // 매 프레임마다 상태 업데이트 (물리 연산)
        update() {
            // 이미 맞췄거나 드래그 중인 조각은 물리 효과 제외
            if (this.isSolved || this === selectedPiece) return;
            
            // 스크롤이 도달하지 않았으면 대기
            if (!isAnimationStarted) return;

            // 바닥에 닿지 않았다면 중력 적용
            if (!this.isLanded) {
                this.vy += this.gravity;
                this.y += this.vy;

                // 바닥 충돌 처리 (Bounce 효과)
                if (this.y > this.floorY) {
                    this.y = this.floorY;
                    this.vy *= this.bounce;
                    
                    // 속도가 줄어들면 멈춤 (착지 완료)
                    if (Math.abs(this.vy) < 1) {
                        this.isLanded = true;
                        this.vy = 0;
                    }
                }
                
                // 화면 좌우 벽 충돌 방지
                if (this.x < 0) this.x = 0;
                if (this.x > canvasWidth - this.width) this.x = canvasWidth - this.width;
            }
        }

        // 화면에 그리기 (Rendering)
        draw() {
            // 더미(빈칸)는 투명하게 처리하여 그리지 않음
            if (this.isDummy) return;

            ctx.save();

            // 아직 맞추지 못한 조각에만 그림자 효과 적용 (입체감)
            if (!this.isSolved) {
                ctx.shadowColor = "rgba(0,0,0,0.3)";
                ctx.shadowBlur = 10;
                ctx.shadowOffsetX = 5;
                ctx.shadowOffsetY = 5;
            }

            // 이미지 그리기
            if (this.img) {
                ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
            } else {
                // 예외 처리: 이미지 로딩 실패 시 회색 박스로 표시 (디버깅용)
                ctx.fillStyle = "#ccc";
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.fillStyle = "#000"; 
                ctx.fillText("Err", this.x + 20, this.y + 20);
            }
            ctx.restore();
        }

        // 자석 스냅 기능 (Snap logic)
        checkSnap() {
            if (this.isDummy) return; // 더미는 체크 제외

            // 현재 위치와 정답 위치 사이의 거리 계산
            const dx = Math.abs(this.x - this.targetX);
            const dy = Math.abs(this.y - this.targetY);

            // 설정한 거리(40px) 이내로 들어오면 정답 위치로 강제 이동
            if (dx < SNAP_DISTANCE && dy < SNAP_DISTANCE) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.isSolved = true;
                this.isLanded = true; // 물리 연산 종료
            }
        }
    }


    // --- 4. 이미지 로딩 및 조각 생성 시스템 ---

    function preloadImagesAndStart() {
        let loadedCount = 0;
        const totalRealImages = imageUrls.length;

        if (totalRealImages === 0) return;

        // 이미지 순서를 보장하기 위해 배열 미리 할당
        loadedImages = new Array(totalRealImages).fill(null);

        // 비동기 이미지 로딩
        imageUrls.forEach((src, i) => {
            const img = new Image();
            img.src = src;
            
            img.onload = () => {
                loadedImages[i] = img;
                loadedCount++;
                // 모든 이미지가 로드되면 조각 생성 및 애니메이션 시작
                if (loadedCount === totalRealImages) {
                    createPieces();
                    animate();
                }
            };
            
            // 에러 핸들링 (로딩 실패해도 멈추지 않도록 처리)
            img.onerror = () => {
                console.error(`이미지 로드 실패 (index ${i}):`, src);
                loadedImages[i] = null;
                loadedCount++;
                if (loadedCount === totalRealImages) {
                    createPieces();
                    animate();
                }
            }
        });
    }

    /**
     * 디자인 요구사항에 맞춰 퍼즐 조각을 배치합니다.
     * 신발 모양에 따라 계단식 레이아웃을 적용했습니다.
     */
    function createPieces() {
        // [1번째 줄 (Row 0)]
        // 배치: [더미(120)] [더미(180)] [사진0(120)]
        pieces.push(new PuzzlePiece(null, startXOffset, startYOffset, 120, 120, true));
        pieces.push(new PuzzlePiece(null, startXOffset + 120, startYOffset, 180, 120, true)); // 넓은 더미
        
        if (loadedImages[0]) {
            // 사진 0번 배치 (120+180 = 300px 위치)
            pieces.push(new PuzzlePiece(loadedImages[0], startXOffset + 300, startYOffset, 120, 120, false));
        }

        // [2번째 줄 (Row 1)] - Y값 120px 증가
        // 배치: [더미] [사진1] [사진2] [사진3]
        const row1Y = startYOffset + 120;
        pieces.push(new PuzzlePiece(null, startXOffset, row1Y, 120, 120, true)); 
        
        if (loadedImages[1]) pieces.push(new PuzzlePiece(loadedImages[1], startXOffset + 120, row1Y, 120, 120, false));
        if (loadedImages[2]) pieces.push(new PuzzlePiece(loadedImages[2], startXOffset + 240, row1Y, 120, 120, false));
        if (loadedImages[3]) pieces.push(new PuzzlePiece(loadedImages[3], startXOffset + 360, row1Y, 120, 120, false));

        // [3번째 줄 (Row 2)] - Y값 240px 증가
        // 배치: [사진4] [사진5] [사진6] [사진7]
        const row2Y = startYOffset + 240;
        if (loadedImages[4]) pieces.push(new PuzzlePiece(loadedImages[4], startXOffset, row2Y, 120, 120, false));
        if (loadedImages[5]) pieces.push(new PuzzlePiece(loadedImages[5], startXOffset + 120, row2Y, 120, 120, false));
        if (loadedImages[6]) pieces.push(new PuzzlePiece(loadedImages[6], startXOffset + 240, row2Y, 120, 120, false));
        if (loadedImages[7]) pieces.push(new PuzzlePiece(loadedImages[7], startXOffset + 360, row2Y, 120, 120, false));
    }


    // --- 5. 애니메이션 루프 (Rendering Loop) ---

    function animate() {
        // 매 프레임마다 캔버스를 지우고 다시 그림
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // 1. 가이드라인 그리기 (힌트)
        // 정답 위치에 흐릿하게(opacity 0.2) 이미지를 미리 보여줌
        ctx.save();
        pieces.forEach(p => {
            if (!p.isDummy && p.img) {
                ctx.globalAlpha = 0.2; 
                ctx.drawImage(p.img, p.targetX, p.targetY, p.width, p.height);
            }
        });
        ctx.restore();

        // 2. 실제 퍼즐 조각 업데이트 및 그리기
        pieces.forEach(p => p.update());
        
        // 3. 그리기 순서 제어 (Z-Index 효과)
        // 바닥에 붙은 것(fixed) -> 떠있는 것(floating) -> 드래그 중인 것(selected) 순으로 그림
        const fixed = pieces.filter(p => p.isSolved);
        const floating = pieces.filter(p => !p.isSolved && p !== selectedPiece);
        
        fixed.forEach(p => p.draw());
        floating.forEach(p => p.draw());
        if (selectedPiece) selectedPiece.draw();

        // 다음 프레임 요청 (60fps)
        requestAnimationFrame(animate);
    }


    // --- 6. 인터랙션 핸들러 (마우스 & 터치) ---

    // 캔버스 내부 좌표로 변환하는 헬퍼 함수
    function getMousePos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvasWidth / rect.width;
        const scaleY = canvasHeight / rect.height;
        
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);

        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function onDown(e) {
        const pos = getMousePos(e);
        
        // 겹쳐진 조각 중 가장 위에 있는 것을 선택하기 위해 역순 탐색
        for (let i = pieces.length - 1; i >= 0; i--) {
            const p = pieces[i];
            // 더미나 이미 맞춘 조각은 선택 불가
            if (p.isSolved || p.isDummy) continue;

            // 클릭 위치가 조각 영역 내부인지 확인
            if (pos.x > p.x && pos.x < p.x + p.width &&
                pos.y > p.y && pos.y < p.y + p.height) {
                
                selectedPiece = p;
                isDragging = true;
                startMouseX = pos.x - p.x; // 조각 내부에서의 클릭 오프셋 저장
                startMouseY = pos.y - p.y;
                
                // 모바일 터치 시 스크롤 방지
                if(e.type === 'touchstart') e.preventDefault();
                break;
            }
        }
    }

    function onMove(e) {
        if (isDragging && selectedPiece) {
            if(e.type === 'touchmove') e.preventDefault();
            const pos = getMousePos(e);
            
            // 마우스 위치에 따라 조각 이동
            selectedPiece.x = pos.x - startMouseX;
            selectedPiece.y = pos.y - startMouseY;
        }
    }

    function onUp() {
        if (isDragging && selectedPiece) {
            // 드래그 종료 시 정답 위치인지 확인
            selectedPiece.checkSnap();
            selectedPiece = null;
            isDragging = false;
        }
    }

    // 이벤트 리스너 등록 (PC 및 모바일 호환)
    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('touchstart', onDown, {passive: false});
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, {passive: false});
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);


    // --- 7. 스크롤 트리거 (Intersection Observer) ---
    
    // 유저가 퍼즐 섹션을 20% 이상 보았을 때 애니메이션 시작
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !isAnimationStarted) {
                isAnimationStarted = true;
                
                // 애니메이션 시작 시 조각들을 화면 위쪽으로 재배치하여 떨어트림
                pieces.forEach(p => {
                    if (!p.isDummy) {
                        p.y = -200 - Math.random() * 600; // 랜덤 높이 재설정
                        p.vy = 0;
                        p.isLanded = false;
                    }
                });
            }
        });
    }, { threshold: 0.2 });

    observer.observe(container);

    // --- 8. 실행 시작 ---
    preloadImagesAndStart();
});
