import { useRef } from 'react';
import type { ViewMode } from '@real-derm-finder/shared';
import {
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
  system: '시스템(자동)',
  light: '화이트',
  dark: '다크',
};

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
              src={isDark ? 'https://yunyun.page/logo-mark.svg' : 'https://yunyun.page/favicon.svg'}
              alt=""
              width={32}
              height={32}
              className="hub-logo-img"
              draggable={false}
            />
          </a>
          <span className="hub-logo-separator" aria-hidden="true" />
          <h1 className="brand-heading">
            <a href="/" className="brand-link" draggable={false}>
              <img
                src={isDark ? '/app-icon-dark.png' : '/app-icon-light.png'}
                alt=""
                width={32}
                height={32}
                className="brand-mark-img"
                draggable={false}
              />
              <span className="brand-title">진짜 피부과 찾기</span>
            </a>
          </h1>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            aria-label={themeControlLabel}
            title={themeControlLabel}
            onClick={() => onThemePreferenceChange(nextThemePreference)}
          >
            <ThemeIcon size={20} />
          </button>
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

        <div className="search-glass-box">
          <span className="search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            type="text"
            maxLength={50}
            className="search-glass-input"
            placeholder="병원명, 지역명(강남, 분당, 파주) 또는 도로명 검색"
            aria-label="피부과 전문의 병원 또는 지역 검색"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="검색어 지우기"
            >
              <CloseIcon size={16} />
            </button>
          )}
        </div>
      </div>

      {!searchQuery.trim() && (recentSearches.length > 0 || recommendedRegions.length > 0) && (
        <div className="search-suggestions" aria-label="추천 검색어">
          {recentSearches.length > 0 && (
            <>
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
            </>
          )}
          {recommendedRegions.length > 0 && (
            <>
              <span className="search-suggestions-label">지역 추천</span>
              {recommendedRegions.map((region) => (
                <button
                  key={`region-${region}`}
                  type="button"
                  className="glass-btn suggestion-chip"
                  onClick={() => onSearchChange(region)}
                >
                  {region}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </header>
  );
}
