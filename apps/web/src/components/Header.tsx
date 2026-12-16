import { useRef } from 'react';
import type { ViewMode } from '@real-derm-finder/shared';
import {
  ArrowRightIcon,
  CloseIcon,
  ListIcon,
  MapIcon,
  MapPinIcon,
  MonitorIcon,
  MoonIcon,
  RefreshIcon,
  SearchIcon,
  SunIcon,
} from './icons';
import type { ThemePreference } from '../hooks/useTheme';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  recentSearches?: string[];
  recommendedRegions?: string[];
  onClearRecentSearches?: () => void;
  locationName: string;
  isLocating: boolean;
  onRefreshLocation: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  themePreference: ThemePreference;
  onThemePreferenceChange: (preference: ThemePreference) => void;
  isDark: boolean;
}

const THEME_LABELS: Record<ThemePreference, string> = {
  system: '시스템',
  light: '화이트',
  dark: '다크',
};

const THEME_OPTIONS: { id: ThemePreference; label: string; Icon: typeof MonitorIcon }[] = [
  { id: 'system', label: THEME_LABELS.system, Icon: MonitorIcon },
  { id: 'light', label: THEME_LABELS.light, Icon: SunIcon },
  { id: 'dark', label: THEME_LABELS.dark, Icon: MoonIcon },
];

const NEXT_THEME_PREFERENCE: Record<ThemePreference, ThemePreference> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

export function Header({
  searchQuery,
  onSearchChange,
  recentSearches = [],
  recommendedRegions = [],
  onClearRecentSearches,
  locationName,
  isLocating,
  onRefreshLocation,
  viewMode,
  onViewModeChange,
  themePreference,
  onThemePreferenceChange,
  isDark,
}: HeaderProps) {
  const ThemeIcon =
    themePreference === 'system' ? MonitorIcon : themePreference === 'light' ? SunIcon : MoonIcon;
  const nextThemePreference = NEXT_THEME_PREFERENCE[themePreference];
  const themeControlLabel = `현재 테마: ${THEME_LABELS[themePreference]}. 다음 테마: ${THEME_LABELS[nextThemePreference]}`;
  const listTabRef = useRef<HTMLButtonElement>(null);
  const mapTabRef = useRef<HTMLButtonElement>(null);

  // 탭 패턴: 선택된 탭만 Tab 순서에 포함하고, 화살표 키로 탭을 전환합니다.
  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    const modes: ViewMode[] = ['list', 'map'];
    const currentIndex = modes.indexOf(viewMode);
    let nextMode: ViewMode | null = null;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextMode = modes[(currentIndex + 1) % modes.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextMode = modes[(currentIndex - 1 + modes.length) % modes.length];
    } else if (e.key === 'Home') nextMode = 'list';
    else if (e.key === 'End') nextMode = 'map';

    if (!nextMode) return;
    e.preventDefault();
    onViewModeChange(nextMode);
    window.requestAnimationFrame(() => {
      (nextMode === 'list' ? listTabRef.current : mapTabRef.current)?.focus();
    });
  };

  return (
    <header className="glass-header glass-panel">
      <div className="header-top-row">
        <div className="brand-group">
          <a
            href="https://yunyun.page"
            aria-label="윤윤 서비스 허브로 이동"
            className="hub-logo-link"
            draggable={false}
          >
            <img
              src="https://yunyun.page/logo-mark.svg"
              alt=""
              width={32}
              height={32}
              className="hub-logo-img"
              draggable={false}
            />
          </a>
          <span className="hub-logo-separator" aria-hidden="true" />
          <img
            src={isDark ? '/favicon-dark.svg' : '/favicon-light.svg'}
            alt=""
            width={32}
            height={32}
            className="brand-logo-img"
            draggable={false}
          />
          <div className="brand-text-group">
            <h1 className="brand-heading">
              <a href="/" className="brand-link" draggable={false}>
                <span className="brand-title">진짜 피부과 찾기</span>
                <span className="brand-cert-badge">심평원 인증 데이터</span>
              </a>
            </h1>
            <p className="brand-subtitle">
              <span className="brand-subtitle-desktop">
                건강보험심사평가원 등록 피부과 전문의 의원만 안내합니다
              </span>
              <span className="brand-subtitle-mobile">심평원 인증 전문의 의원</span>
            </p>
          </div>
        </div>

        <div className="header-actions">
          {/* 모바일: 단일 아이콘 토글(순환), 데스크톱: 시스템/화이트/다크 세그먼트 */}
          <button
            type="button"
            className="theme-toggle-btn theme-toggle-mobile"
            aria-label={themeControlLabel}
            title={themeControlLabel}
            onClick={() => onThemePreferenceChange(nextThemePreference)}
          >
            <ThemeIcon size={18} />
          </button>
          <div className="theme-segment" role="radiogroup" aria-label="테마 선택">
            {THEME_OPTIONS.map(({ id, label, Icon }) => {
              const isActive = themePreference === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-segment-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onThemePreferenceChange(id)}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className="view-segment mobile-only-toggle"
        role="tablist"
        aria-label="보기 전환"
        onKeyDown={handleTabKeyDown}
      >
        <button
          ref={listTabRef}
          id="tab-list"
          type="button"
          role="tab"
          aria-selected={viewMode === 'list'}
          aria-controls="panel-list"
          tabIndex={viewMode === 'list' ? 0 : -1}
          className={`view-segment-btn ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange('list')}
        >
          <ListIcon size={16} />
          <span>목록 보기</span>
        </button>
        <button
          ref={mapTabRef}
          id="tab-map"
          type="button"
          role="tab"
          aria-selected={viewMode === 'map'}
          aria-controls="panel-map"
          tabIndex={viewMode === 'map' ? 0 : -1}
          className={`view-segment-btn ${viewMode === 'map' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange('map')}
        >
          <MapIcon size={16} />
          <span>지도 보기</span>
        </button>
      </div>

      <div className="header-controls-row">
        <div className="location-bar">
          <div className="location-info">
            <span className="location-icon">
              <MapPinIcon size={16} />
            </span>
            <span className="location-label">현재 위치</span>
            <span className={`location-value ${isLocating ? 'is-locating' : ''}`}>
              {isLocating ? '위치 측정 중...' : locationName}
            </span>
          </div>

          <button
            type="button"
            className="location-reset-btn"
            onClick={onRefreshLocation}
            disabled={isLocating}
            aria-busy={isLocating}
          >
            {isLocating ? (
              <span className="location-spinner" aria-hidden="true" />
            ) : (
              <RefreshIcon size={16} />
            )}
            <span>{isLocating ? '찾는 중...' : '위치 재설정'}</span>
          </button>
        </div>

        <form
          className="search-glass-box"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.blur();
          }}
        >
          <span className="search-icon">
            <SearchIcon size={18} />
          </span>
          <input
            type="text"
            maxLength={50}
            className="search-glass-input"
            placeholder="병원명·지역·도로명 검색"
            aria-label="피부과 전문의 병원 또는 지역 검색"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="검색어 지우기"
            >
              <CloseIcon size={16} />
            </button>
          ) : (
            <button type="submit" className="search-submit-btn" aria-label="검색">
              <ArrowRightIcon size={18} />
            </button>
          )}
        </form>
      </div>

      {!searchQuery.trim() && (recentSearches.length > 0 || recommendedRegions.length > 0) && (
        <div className="search-suggestions" aria-label="추천 검색어">
          {recentSearches.length > 0 && (
            <div className="search-suggestions-row">
              <span className="search-suggestions-label">최근 검색</span>
              {recentSearches.map((term) => (
                <button
                  key={`recent-${term}`}
                  type="button"
                  className="glass-btn suggestion-chip"
                  onClick={() => onSearchChange(term)}
                >
                  {term}
                </button>
              ))}
              {onClearRecentSearches && (
                <button
                  type="button"
                  className="glass-btn suggestion-chip suggestion-chip-clear"
                  onClick={onClearRecentSearches}
                >
                  최근 검색 지우기
                </button>
              )}
            </div>
          )}
          {recommendedRegions.length > 0 && (
            <div className="search-suggestions-row">
              <span className="search-suggestions-label">추천 지역</span>
              {recommendedRegions.map((region) => {
                const isCurrent = !isLocating && locationName.includes(region);
                return (
                  <button
                    key={`region-${region}`}
                    type="button"
                    className={`glass-btn suggestion-chip ${isCurrent ? 'is-current' : ''}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => onSearchChange(region)}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
