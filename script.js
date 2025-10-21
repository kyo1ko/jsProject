const cursor = document.getElementById("cursor");
const path = document.getElementById("background-line-1");
const length = path.getTotalLength();
const bannerTitleText = document.getElementById("banner-title-text");
const bannerPathReact = path.getBoundingClientRect();
const [bannerPathCenterX, bannerPathCenterY] = [bannerPathReact.left + (bannerPathReact.width / 2), bannerPathReact.top + (bannerPathReact.height / 2)];
let bannerTitleEvent = false;
let bannerPathEvent = false;

document.addEventListener('mousemove', e => {
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    cursor.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    
    const daltaXOfBannerPath = mouseX - bannerPathCenterX;
    const daltaYOfBannerPath = mouseY - bannerPathCenterY;
    const distanceOfBannerPath = Math.hypot(daltaXOfBannerPath, daltaYOfBannerPath);

    if (distanceOfBannerPath < 200 && !(bannerTitleEvent || bannerPathEvent)) {
        bannerTitleEvent = true;
        bannerPathEvent = true;
        bannerTitleText.classList.add('bannerTitleAnimation-class');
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
            bannerPathEvent = false;
        }, 0);
        bannerTitleText.addEventListener('animationend', () => {
            setTimeout(() => {
                bannerTitleText.classList.remove('bannerTitleAnimation-class');
                bannerTitleEvent = false;
            }, 100);
        });
    }
});

const caracter = document.getElementById("caracter");

document.addEventListener('keydown', e => {
    const xOfCaracter = caracter.style.left;
    const currentX = parseInt(xOfCaracter || "0px");
    if (e.key == "d") {
        setTimeout(() => {
            caracter.style.left = (currentX + 10) +"px";
        }, 100);
    } else if (e.key == "a") {
        setTimeout(() => {
            caracter.style.left = (currentX - 10) +"px";
        }, 100);
    } else if (e.key == "w") {
        caracter.style.animation = "jump 1s ease"
    } else if (e.key == "q") {
        caracter.style.backgroundImage = 'url(assets/images/gameCaracter2.png)';
        setTimeout(() => {
            caracter.style.left = (currentX + 100) +"px";
            setTimeout(() => {
                caracter.style.backgroundImage = 'url(assets/images/gameCaracter1.png)';
            }, 500);
        }, 500);

    }
    caracter.addEventListener('animationend', () => {
        caracter.style.animation = "";
    })
});