// Google Fonts 비동기 적용 — CSP script-src 'self' 환경에서는 인라인 onload 핸들러를
// 사용할 수 없으므로 외부 스크립트로 이관합니다(theme-init.js와 동일한 패턴).
// preload가 완료되면 rel을 stylesheet로 승격해 폰트 CSS를 적용합니다.
//
// 엣지 케이스: 외부 스크립트 특성상 극단적 브라우저 캐시 적중 시 스크립트 실행 전에
// 리소스 load 이벤트가 이미 발송될 수 있어 listener만으로는 누락될 수 있습니다.
// ① link load listener(정상 경로) ② window load fallback(발송 누락 시 window 단계에서 승격)
// ③ readyState complete(스크립트가 window load 이후 실행된 경우 즉시 승격)로 3중 보완합니다.
(function () {
  try {
    var link = document.getElementById('google-fonts-preload');
    if (!link) {
      return;
    }
    function promote() {
      if (link.getAttribute('rel') !== 'stylesheet') {
        link.rel = 'stylesheet';
      }
    }
    link.addEventListener('load', promote);
    if (document.readyState === 'complete') {
      promote();
      return;
    }
    window.addEventListener('load', promote);
  } catch {
    // 폰트 적용 실패 시 시스템 폰트 폴백(base.css font-family stack)으로 처리합니다.
  }
})();
