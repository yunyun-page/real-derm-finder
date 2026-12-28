// 첫 페인트 이전에 테마를 적용해 라이트 → 다크 플래시(FOUC)를 방지합니다.
// useTheme()의 STORAGE_KEY('rdf_theme') 및 판정 로직과 동일하게 유지해야 합니다.
(function () {
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    var themeColor = theme === 'dark' ? '#141610' : '#f6f6ee';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].setAttribute('content', themeColor);
      metas[i].removeAttribute('media');
    }
  }

  try {
    var saved = window.localStorage.getItem('rdf_theme');
    var preference = saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    var theme =
      preference === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : preference;
    applyTheme(theme);
  } catch {
    // localStorage 접근 불가(시크릿 모드 등) 시에도 OS 테마를 즉시 반영합니다.
    var fallbackTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(fallbackTheme);
  }
})();
