const canvasWidth = 1100;
const canvasHeight = 1000;
const centerX = canvasWidth / 2;
const centerY = canvasHeight / 2;

const imgWidth = 522;
const imgHeight = 314;

const g = 3;
const shoeMass = 0.1;
const G = shoeMass * g;
const k = 0.005;
const c = 0.002;
const defaultLineLength = centerY / 2;
const dt = 1;

let positionX = centerX - imgWidth / 2;
let positionY = centerY - imgHeight / 2;
let velocityX = 0;
let velocityY = 0;

function forceCalculate(PX, PY, VX, VY) {
    const shoeX = PX + imgWidth / 2;
    const shoeY = PY + imgHeight / 2;
    const dx = shoeX - centerX;
    const dy = shoeY - 0;
    const lineLength = Math.sqrt(dx * dx + dy * dy);
    let tensionFX = 0;
    let tensionFY = 0;
    
    if (lineLength > defaultLineLength) {
        const tensionMagnitude = k * (lineLength - defaultLineLength);
        tensionFX = -tensionMagnitude * (dx / lineLength);
        tensionFY = -tensionMagnitude * (dy / lineLength);
    }
    
    const dampingFX = -c * VX;
    const dampingFY = -c * VY;
    const totalFX = tensionFX + dampingFX;
    const totalFY = tensionFY + dampingFY + G;
    
    return { x: totalFX, y: totalFY };
}

document.addEventListener("DOMContentLoaded", () => {
    const trigger1 = document.getElementById("trigger1");
    const trigger2 = document.getElementById("trigger2");
    const trigger3 = document.getElementById("trigger3");
    const trigger4 = document.getElementById("trigger4");

    const observer1 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const targetId = entry.target.getAttribute("data-target");
            const targrtElement = document.getElementById(targetId);
            if (entry.isIntersecting) {
                targrtElement.classList.remove("left-9999");
            } else {
                targrtElement.classList.add("left-9999");
            }
        });
    }, {rootMargin: '600px 0px 500px 0px'});

    const observer2 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const targetId = entry.target.getAttribute("data-target");
            const targrtElement = document.getElementById(targetId);
            if (entry.isIntersecting) {
                targrtElement.classList.remove("left-9999");
            } else {
                targrtElement.classList.add("left-9999");
            }
        });
    }, {rootMargin: '550px 0px 500px 0px'});

    const observer3 = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const targetId = entry.target.getAttribute("data-target");
            const targrtElement = document.getElementById(targetId);
            if (entry.isIntersecting) {
                targrtElement.classList.remove("left-9999");
            } else {
                targrtElement.classList.add("left-9999");
            }
        });
    }, {rootMargin: '500px 0px 600px 0px'});

    observer1.observe(trigger1);
    observer2.observe(trigger2);
    observer2.observe(trigger3);
    observer2.observe(trigger4);

    const canvas = document.querySelector("canvas.shoe-animation-canvas");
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
        if (!isDragging) {
            const force = forceCalculate(positionX, positionY, velocityX, velocityY);
            const accelerationX = force.x / shoeMass;
            const accelerationY = force.y / shoeMass;
            
            velocityX += accelerationX * dt;
            velocityY += accelerationY * dt;
            positionX += velocityX * dt;
            positionY += velocityY * dt;
        }
        clear();
        
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(positionX + imgWidth / 2, positionY + imgHeight / 2);
        ctx.stroke();
        ctx.drawImage(img, positionX, positionY, imgWidth, imgHeight);
        
        requestAnimationFrame(draw);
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
            velocityX = 0;
            velocityY = 0;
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

            startX = mx;
            startY = my;
        }
    }
});