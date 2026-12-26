// Google Fonts 비동기 적용 — CSP script-src 'self' 환경에서는 인라인 onload 핸들러를
// 사용할 수 없으므로 외부 스크립트로 이관합니다(theme-init.js와 동일한 패턴).
// preload가 완료되면 rel을 stylesheet로 승격해 폰트 CSS를 적용합니다.
(function () {
  try {
    var link = document.getElementById('google-fonts-preload');
    if (!link) {
      return;
    }
    link.addEventListener('load', function () {
      link.rel = 'stylesheet';
    });
  } catch {
    // 폰트 적용 실패 시 시스템 폰트 폴백(base.css font-family stack)으로 처리합니다.
  }
})();
