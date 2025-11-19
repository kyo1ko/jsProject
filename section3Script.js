document.addEventListener("DOMContentLoaded", () => {
    const box = document.querySelectorAll(".statistics-content");

    const observer5 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove("left-9999");
            } else {
                entry.target.classList.add("left-9999");
            }
        });
    }, {rootMargin: '-200px 0px -200px 0px'});

    box.forEach(item => {
        observer5.observe(item);
    });

    const bar = document.querySelectorAll(".section-graph-bar");
    const canvas2 = document.querySelector("canvas.graph-line");
    const ctx2 = canvas2.getContext("2d");
    const width = 550;
    const height = 500;
    canvas2.width = width;
    canvas2.height = height;

    const targetBarSelector = ".graph-bar-wrapper-3"; 

    const lockScroll = () => document.body.style.overflow = "hidden";
    const unlockScroll = () => document.body.style.overflow = "";

    function animateCount(element, target, duration) {
        let startTime = null;
        const startValue = 0;

        function step(currentTime) {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);

            const currentValue = Math.floor(progress * (target - startValue) + startValue);
            element.textContent = currentValue + "%";

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }
        requestAnimationFrame(step);
    }

    const observer6 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const barBody = entry.target.querySelector(".graph-bar-wrapper");        
            const percent = entry.target.querySelector(".section-graph-bar-2");
            const isTargetBar = entry.target.querySelector(targetBarSelector);

            if (entry.isIntersecting) {
                ctx2.clearRect(0, 0, width, height);
                percent.classList.remove("bottom-0");
                barBody.classList.remove("bottom-9999");
                animateCount(percent, parseInt(percent.dataset.per), 1000);
                if (isTargetBar) {
                    if (document.body.style.overflow !== "hidden") {
                        entry.target.scrollIntoView({ behavior: "smooth", block: "center" });
                        lockScroll();
                    }
                    isTargetBar.addEventListener("transitionend", drawCanvasCircle, { once: true });
                }

            } else {
                ctx2.clearRect(0, 0, width, height);
                percent.classList.add("bottom-0");
                barBody.classList.add("bottom-9999");
                if (isTargetBar) {
                    isTargetBar.removeEventListener("transitionend", drawCanvasCircle);
                    unlockScroll();
                }
            }
        });
    }, {rootMargin: '-200px 0px -250px 0px'});

    function animationLine(sX, sY, eX, eY, duration) {
        let sTime = null;

        function animationLoop(cTime) {
            sTime = sTime ? sTime : cTime;
            const eTime = cTime - sTime;
            let progress = eTime / duration;
            const cX = sX + (eX - sX) * progress;
            const cY = sY + (eY - sY) * progress;

            ctx2.beginPath();
            ctx2.moveTo(sX, sY);
            ctx2.lineTo(cX, cY);
            ctx2.strokeStyle = "#141313";
            ctx2.lineWidth = 3;
            ctx2.stroke();

            if (progress < 1) {
                requestAnimationFrame(animationLoop);
            }
        }
        requestAnimationFrame(animationLoop);
    }

    bar.forEach(item => {
        observer6.observe(item);
    });

    function drawCanvasCircle() {
        ctx2.beginPath();
        ctx2.arc(85, 276, 6, 0, Math.PI * 2);
        ctx2.fillStyle = "#141313";
        ctx2.fill();
        animationLine(85, 276, 275, 214, 500);
        setTimeout(() => {
            ctx2.beginPath();
            ctx2.arc(275, 214, 6, 0, Math.PI * 2);
            ctx2.fillStyle = "#141313";
            ctx2.fill();
            animationLine(275, 216, 465, 93, 500);
            setTimeout(() => {
                ctx2.beginPath();
                ctx2.arc(465, 93, 6, 0, Math.PI * 2);
                ctx2.fillStyle = "#141313";
                ctx2.fill();
                unlockScroll();
            }, 500);
        }, 500);
    }
});