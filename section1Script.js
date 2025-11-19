/**
 * Project: Kicks.js Brand Page
 * Script: Interactive Puzzle Animation (Section 1) - 12 Pieces Version
 * Author: LJS / JSY
 * Description: 
 * 12개의 이미지 조각(4x3)을 로드하여 스크롤 시 낙하 애니메이션과
 * 드래그 앤 드롭 퍼즐 기능을 제공함.
 */

document.addEventListener("DOMContentLoaded", () => {
    // --- 1. 초기 설정 및 DOM 요소 준비 ---
    const container = document.querySelector('.section-puzzle-box');

    if (!container) {
        console.error("에러: .section-puzzle-box 요소를 찾을 수 없습니다.");
        return;
    }

    // HTML에 정의된 12개의 이미지 태그 로드
    const domImages = Array.from(container.querySelectorAll('img'));
    const imageUrls = domImages.map(img => img.src);
    domImages.forEach(img => img.style.display = 'none');

    // 캔버스 설정
    const canvas = document.createElement('canvas');
    canvas.classList.add('puzzle-canvas'); 
    const ctx = canvas.getContext('2d');
    container.appendChild(canvas);

    // 캔버스 크기 (1100 x 436)
    const canvasWidth = 1100;
    const canvasHeight = 436;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    canvas.style.width = "100%";
    canvas.style.height = "100%";


    // --- 2. 퍼즐 설정 (Configuration) ---
    // 이미지 이름: section-1-puzzle-part-1 ~ 12
    const PIECE_SIZE = 120;  // 조각 크기 (120px)
    const COLS = 4;          // 4열
    const ROWS = 3;          // 3행
    const SNAP_DISTANCE = 40; // 자석 거리

    // 중앙 정렬 오프셋
    const startXOffset = Math.floor((canvasWidth - (COLS * PIECE_SIZE)) / 2);
    // 상단 여백 10px 고정
    const startYOffset = 10; 

    let pieces = [];
    let loadedImages = [];
    let selectedPiece = null;  
    let isDragging = false;    
    let startMouseX, startMouseY; 
    let isAnimationStarted = false; 


    // --- 3. 퍼즐 조각 클래스 정의 ---
    class PuzzlePiece {
        constructor(img, x, y, w, h) {
            this.img = img;
            this.width = w;
            this.height = h;
            
            // 정답 위치 (고정)
            this.targetX = x;
            this.targetY = y;

            // 초기 위치: 화면 위쪽 랜덤 위치에서 대기
            this.x = Math.random() * (canvasWidth - this.width);
            this.y = -200 - Math.random() * 600; 

            this.isSolved = false; // 맞췄는지 여부
            this.isLanded = false; // 바닥 착지 여부

            // 물리 엔진 변수
            this.vy = 0;          
            this.gravity = 0.5;   
            this.bounce = -0.4;   
            this.floorY = canvasHeight - this.height - (Math.random() * 30);
        }

        update() {
            if (this.isSolved || this === selectedPiece) return;
            if (!isAnimationStarted) return;

            if (!this.isLanded) {
                this.vy += this.gravity;
                this.y += this.vy;

                if (this.y > this.floorY) {
                    this.y = this.floorY;
                    this.vy *= this.bounce;
                    
                    if (Math.abs(this.vy) < 1) {
                        this.isLanded = true;
                        this.vy = 0;
                    }
                }
                
                if (this.x < 0) this.x = 0;
                if (this.x > canvasWidth - this.width) this.x = canvasWidth - this.width;
            }
        }

        draw() {
            ctx.save();

            // 그림자 효과 (미해결 조각만)
            if (!this.isSolved) {
                ctx.shadowColor = "rgba(0,0,0,0.3)";
                ctx.shadowBlur = 10;
                ctx.shadowOffsetX = 5;
                ctx.shadowOffsetY = 5;
            }

            if (this.img) {
                ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
            } else {
                // 로딩 실패 시 대체 박스
                ctx.fillStyle = "#ccc";
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.fillStyle = "#000"; 
                ctx.fillText("Err", this.x + 20, this.y + 20);
            }
            ctx.restore();
        }

        checkSnap() {
            const dx = Math.abs(this.x - this.targetX);
            const dy = Math.abs(this.y - this.targetY);

            if (dx < SNAP_DISTANCE && dy < SNAP_DISTANCE) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.isSolved = true;
                this.isLanded = true;
            }
        }
    }


    // --- 4. 이미지 로딩 및 조각 생성 ---
    function preloadImagesAndStart() {
        let loadedCount = 0;
        const totalRealImages = imageUrls.length; // 12개 예상

        if (totalRealImages === 0) return;

        loadedImages = new Array(totalRealImages).fill(null);

        imageUrls.forEach((src, i) => {
            const img = new Image();
            img.src = src;
            
            img.onload = () => {
                loadedImages[i] = img;
                loadedCount++;
                if (loadedCount === totalRealImages) {
                    createPieces();
                    animate();
                }
            };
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

    // 12개 이미지를 4x3 그리드에 순서대로 배치
    function createPieces() {
        // loadedImages[0] ~ [11] 까지 순차적으로 생성
        // 0, 1, 2, 3 -> Row 0
        // 4, 5, 6, 7 -> Row 1
        // 8, 9, 10, 11 -> Row 2
        
        loadedImages.forEach((img, index) => {
            if (img) {
                // 그리드 좌표 계산 (4열 기준)
                const col = index % COLS; 
                const row = Math.floor(index / COLS);

                // 실제 픽셀 좌표 계산
                const targetX = startXOffset + (col * PIECE_SIZE);
                const targetY = startYOffset + (row * PIECE_SIZE);

                // 조각 생성 및 배열 추가
                // 생성자: (이미지, x, y, w, h)
                pieces.push(new PuzzlePiece(img, targetX, targetY, PIECE_SIZE, PIECE_SIZE));
            }
        });
    }


    // --- 5. 애니메이션 루프 ---
    function animate() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // [Layer 1] 가이드라인 (흐릿한 밑그림)
        ctx.save();
        pieces.forEach(p => {
            if (p.img) {
                ctx.globalAlpha = 0.2; 
                ctx.drawImage(p.img, p.targetX, p.targetY, p.width, p.height);
            }
        });
        ctx.restore();

        // [Layer 2] 실제 퍼즐 조각
        pieces.forEach(p => p.update());
        
        const fixed = pieces.filter(p => p.isSolved);
        const floating = pieces.filter(p => !p.isSolved && p !== selectedPiece);
        
        fixed.forEach(p => p.draw());
        floating.forEach(p => p.draw());
        if (selectedPiece) selectedPiece.draw();

        requestAnimationFrame(animate);
    }


    // --- 6. 인터랙션 핸들러 ---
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
        
        // 역순 탐색 (가장 위에 있는 조각 선택)
        for (let i = pieces.length - 1; i >= 0; i--) {
            const p = pieces[i];
            if (p.isSolved) continue; // 이미 맞춘 조각은 이동 불가

            if (pos.x > p.x && pos.x < p.x + p.width &&
                pos.y > p.y && pos.y < p.y + p.height) {
                
                selectedPiece = p;
                isDragging = true;
                startMouseX = pos.x - p.x; 
                startMouseY = pos.y - p.y;
                
                if(e.type === 'touchstart') e.preventDefault();
                break;
            }
        }
    }

    function onMove(e) {
        if (isDragging && selectedPiece) {
            if(e.type === 'touchmove') e.preventDefault();
            const pos = getMousePos(e);
            selectedPiece.x = pos.x - startMouseX;
            selectedPiece.y = pos.y - startMouseY;
        }
    }

    function onUp() {
        if (isDragging && selectedPiece) {
            selectedPiece.checkSnap();
            selectedPiece = null;
            isDragging = false;
        }
    }

    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('touchstart', onDown, {passive: false});
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, {passive: false});
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);


    // --- 7. 스크롤 트리거 ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !isAnimationStarted) {
                isAnimationStarted = true;
                
                // 애니메이션 시작: 조각들을 위로 재배치하여 떨어트림
                pieces.forEach(p => {
                    p.y = -200 - Math.random() * 600; 
                    p.vy = 0;
                    p.isLanded = false;
                });
            }
        });
    }, { threshold: 0.2 });

    observer.observe(container);

    // --- 8. 실행 ---
    preloadImagesAndStart();
});
