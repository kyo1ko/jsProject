const FSScreen = document.getElementById('first-screen');
const FSTextBox1Dot1 = document.getElementById('FS-text-box-1-dot-1');
const FSTextBox1Dot2 = document.getElementById('FS-text-box-1-dot-2');
const FSTextBox1Dot3 = document.getElementById('FS-text-box-1-dot-3');
const FSTextBox1Dot4 = document.getElementById('FS-text-box-1-dot-4');
const FSTextBox2 = document.getElementById('FS-text-box-2');
const FSText1 = document.getElementById('FS-text-1');
const FSText2 = document.getElementById('FS-text-2');
const FSText3 = document.getElementById('FS-text-3');
const textAnimation1 = document.getElementById('text-animation-1');
const textAnimation2 = document.getElementById('text-animation-2');
const textAnimation3 = document.getElementById('text-animation-3');

window.addEventListener('load', () => {
    setTimeout(() => {
        FSTextBox1Dot1.classList.remove('hidden');
        setTimeout(() => {
            FSTextBox1Dot2.classList.remove('hidden');
            setTimeout(() => {
                FSTextBox1Dot3.classList.remove('hidden');
                setTimeout(() => {
                    FSTextBox1Dot4.classList.remove('hidden');
                    setTimeout(() => {
                        FSTextBox2.classList.remove('hidden');
                        setTimeout(() => {
                            FSText1.classList.add('text-animation-1');
                            FSText1.addEventListener('animationend', () => {
                                FSText1.style.width = 'fit-content';
                                FSText2.classList.add('text-animation-2');
                                FSText2.addEventListener('animationend', () => {
                                    FSText2.style.width = 'fit-content';
                                    FSText3.classList.add('text-animation-3');
                                    FSText3.addEventListener('animationend', () => {
                                        FSText3.style.width = 'fit-content';
                                        FSTextBox1Dot1.classList.add('hidden');
                                        FSTextBox1Dot2.classList.add('hidden');
                                        FSTextBox1Dot3.classList.add('hidden');
                                        FSTextBox1Dot4.classList.add('hidden');
                                        FSTextBox2.classList.add('display-none');
                                        FSScreen.classList.add('screen-up');
                                        setTimeout(() => {
                                            FSScreen.classList.add('display-none');
                                        }, 500);
                                    }, { once: true });
                                }, { once: true });
                            }, { once: true });
                        }, 200);
                    }, 300);
                }, 200);
            }, 200);
        }, 200);
    }, 1000);
});

const header = document.querySelector('header');
const section1 = document.getElementById('section-1');
const enterScreenTriggerBox = document.getElementById('enter-screen-trigger-box');
const enterScreenTrigger = document.getElementById('enter-screen-trigger');
const ESTline = document.querySelectorAll('.EST-line');
const ESTedge = document.querySelectorAll('.EST-edge');
const ESTimg = document.getElementById('EST-item1-img');
let currentWidth = 0;
let currentHeight = 0;
let isSection1End = false;
let targetWidth = 0;
let targetHeight = 0;
let animationFrameId = null;
let isThrottled = false;

function updateAnimation() {
    const deltaWidth = targetWidth - currentWidth;
    const deltaHeight = targetHeight - currentHeight;

    if (Math.abs(deltaWidth) < 0.1 && Math.abs(deltaHeight) < 0.1) {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        return;
    }
    currentWidth += deltaWidth * 0.1;
    currentHeight += deltaHeight * 0.1;
    enterScreenTrigger.style.width = currentWidth + 'px';
    enterScreenTrigger.style.height = currentHeight +'px';
    ESTimg.style.backgroundSize = `${1500 - currentWidth * 0.5}px`;
    if (currentWidth > 1) {
        ESTline.forEach(line => line.classList.remove('hidden'));
        ESTedge.forEach(edge => edge.classList.remove('hidden'));
    } else {
        ESTline.forEach(line => line.classList.add('hidden'));
        ESTedge.forEach(edge => edge.classList.add('hidden'));
    }
    if (currentWidth >= 999 && currentHeight >= 499) {
        setTimeout(() => {
            isSection1End = true;
            document.body.style.overflow = 'auto';
            window.removeEventListener('wheel', section1WheelHandler, {capture: false});
            window.addEventListener('scroll', checkScrollSection1Handler);
        }, 1);
    }
    animationFrameId = requestAnimationFrame(updateAnimation)
}

const section1WheelHandler = (e) => {
    if (isSection1End || isThrottled) return;
    e.preventDefault();
    targetWidth += e.deltaY / 1;
    targetHeight += e.deltaY / 2;
    if (targetWidth < 0) targetWidth = 0;
    if (targetHeight < 0) targetHeight = 0;
    if (targetWidth > 1000) targetWidth = 1000;
    if (targetHeight > 500) targetHeight = 500;
    if (!animationFrameId) animationFrameId = requestAnimationFrame(updateAnimation);
}

const checkScrollSection1Handler = () => {
    if (window.scrollY === 0 && isSection1End) {
        isSection1End = false;
        isThrottled = true;
        header.classList.add('hidden');
        currentWidth = 999;
        currentHeight = 499;
        targetWidth = 999;
        targetHeight = 499;
        enterScreenTrigger.style.width = '999px';
        enterScreenTrigger.style.height = '499px';
        document.body.style.overflow = 'hidden';
        window.removeEventListener('scroll', checkScrollSection1Handler);
        window.addEventListener('wheel', section1WheelHandler, {passive: false});
        setTimeout(() => {
            isThrottled = false;
        }, 1);
    }
}
document.body.style.overflow = 'hidden';
window.addEventListener('wheel', section1WheelHandler, {passive:false});