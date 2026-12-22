// 첫 페인트 이전에 테마를 적용해 라이트 → 다크 플래시(FOUC)를 방지합니다.
// useTheme()의 STORAGE_KEY('rdf_theme') 및 판정 로직과 동일하게 유지해야 합니다.
(function () {
  try {
    var saved = window.localStorage.getItem('rdf_theme');
    var preference = saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    var theme =
      preference === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : preference;
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  } catch {
    // localStorage 접근 불가(시크릿 모드 등) 시 useTheme()가 기본값으로 처리합니다.
  }
})();
