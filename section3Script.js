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

    const observer6 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const barBody = entry.target.querySelector(".graph-bar-wrapper");        
            const percent = entry.target.querySelector(".section-graph-bar-2");
            const isTargetBar = entry.target.querySelector(targetBarSelector);

            if (entry.isIntersecting) {
                percent.classList.remove("bottom-0");
                barBody.classList.remove("bottom-9999");
                if (isTargetBar) {
                    ctx2.clearRect(0, 0, width, height);
                    isTargetBar.addEventListener("transitionend", drawCanvasCircle, { once: true });
                }

            } else {
                percent.classList.add("bottom-0");
                barBody.classList.add("bottom-9999");
                if (isTargetBar) {
                    ctx2.clearRect(0, 0, width, height);
                    isTargetBar.removeEventListener("transitionend", drawCanvasCircle);
                }
            }
        });
    }, {rootMargin: '-200px 0px -250px 0px'});

    bar.forEach(item => {
        observer6.observe(item);
    });
    function drawCanvasCircle() {
        ctx2.beginPath();
        ctx2.arc(85, 275, 10, 0, Math.PI * 2);
        ctx2.fillStyle = "#0b0604ff";
        ctx2.fill();
        console.log("원 그리기 완료!");
    }
});