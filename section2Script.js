const canvasWidth = 1100;
const canvasHeight = 600;
const centerX = canvasWidth / 2;
const centerY = canvasHeight / 2;

const imgWidth = 522;
const imgHeight = 314;

const g = 9.8;
const shoeMass = 0.34;
const defaultLineLength = 0.08;

let totalFX, totalFY;
let totalAX, totalAY;
let totalVX, totalVY;
let positionX, positionY;
const firstPositionX = centerX - imgWidth / 2;
const firstPositionY = centerY - imgHeight / 2;
positionX = firstPositionX;
positionY = firstPositionY;

function forceCalculate() {

}

window.onload = function() {
    const box1 = document.getElementById("box1");
    const box2 = document.getElementById("box2");
    const box3 = document.getElementById("box3");
    const box4 = document.getElementById("box4");

    const observer1 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove("left-9999");
            } else {
                entry.target.classList.add("left-9999");
            }
        });
    }, {rootMargin: '-100px 0px -100px 0px'});

    const observer2 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove("left-9999");
            } else {
                entry.target.classList.add("left-9999");
            }
        });
    }, {rootMargin: '-100px 0px -250px 0px'});

    const observer3 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove("left-9999");
            } else {
                entry.target.classList.add("left-9999");
            }
        });
    }, {rootMargin: '-100px 0px -400px 0px'});

    const observer4 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove("left-9999");
            } else {
                entry.target.classList.add("left-9999");
            }
        });
    }, {rootMargin: '-100px 0px -550px 0px'});

    observer1.observe(box1);
    observer2.observe(box2);
    observer3.observe(box3);
    observer4.observe(box4);

    const canvas = document.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const BB = canvas.getBoundingClientRect();
    const offsetX = BB.left;
    const offsetY = BB.top;
    const img = new Image();
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    img.src = "assets/images/item2_1740_1048_r.png"

    let isDragging = false;
    let startX;
    let startY;

    canvas.onmousedown = mouseDown;
    canvas.onmouseup = mouseUp;
    canvas.onmousemove = mouseMove;

    function clear() {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    }

    function draw() {
        clear();
        ctx.drawImage(img, positionX, positionY, imgWidth, imgHeight);
    }

    img.onload = function() {
        draw();
    }

    function mouseDown(e) {
        e.preventDefault();
        e.stopPropagation();

        let mx = parseInt(e.clientX - offsetX);
        let my = parseInt(e.clientY - offsetY);

        isDragging = false;

        if (positionX && mx < positionX + imgWidth && positionY && my < positionY + imgHeight) {
            isDragging = true;
        }

        startX = mx;
        startY = my;
    }

    function mouseUp(e) {
        e.preventDefault();
        e.stopPropagation();
        isDragging = false;
    }

    function mouseMove(e) {
        if (isDragging) {
            e.preventDefault();
            e.stopPropagation();

            let mx = parseInt(e.clientX - offsetX);
            let my = parseInt(e.clientY - offsetY);
            let dx = mx - startX;
            let dy = my - startY;

            positionX += dx;
            positionY += dy;

            draw();

            startX = mx;
            startY = my;
        }
    }
}