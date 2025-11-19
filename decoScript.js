document.addEventListener("DOMContentLoaded", () => {
    // 1. 애니메이션을 적용할 요소 선택
    const decoTextLines = document.querySelectorAll(".section-deco-2, .section-deco-4");

    // 2. 화면 너비를 채울 문자열 길이 설정 (넉넉하게 설정)
    const textLength = 400; 

    // 3. 랜덤 이진수 문자열 생성 함수
    function generateBinaryString(length) {
        let result = "";
        for (let i = 0; i < length; i++) {
            result += Math.floor(Math.random() * 2);
        }
        return result;
    }

    // 4. 애니메이션 실행 (0.1초마다 텍스트 갱신)
    setInterval(() => {
        decoTextLines.forEach(line => {
            line.innerText = generateBinaryString(textLength);
        });
    }, 80); // 숫자(ms)를 조절하여 속도를 변경할 수 있습니다. (낮을수록 빠름)
});
