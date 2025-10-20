const path = document.getElementById("background-line-1");
const length = path.getTotalLength();
const cursor = document.getElementById("cursor");

document.addEventListener('mousemove', e => {
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

gsap.set(path, {
    strokeDasharray: length,
    strokeDashoffset: length
});

setTimeout(() => {
    gsap.to(path, {
        strokeDashoffset: 0,
        duration: 3,
        ease: "power1.inOut"
    })
}, 0);