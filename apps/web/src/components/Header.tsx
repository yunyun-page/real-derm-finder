import { useRef, useState } from 'react';
import type { ViewMode } from '@real-derm-finder/shared';
import {
  ArrowRightIcon,
  ClockIcon,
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
  onClearRecentSearches?: () => void;
  locationName: string;
  isLocating: boolean;
  onRefreshLocation: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  themePreference: ThemePreference;
  onThemePreferenceChange: (preference: ThemePreference) => void;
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
  onClearRecentSearches,
  locationName,
  isLocating,
  onRefreshLocation,
  viewMode,
  onViewModeChange,
  themePreference,
  onThemePreferenceChange,
}: HeaderProps) {
  const ThemeIcon =
    themePreference === 'system' ? MonitorIcon : themePreference === 'light' ? SunIcon : MoonIcon;
  const nextThemePreference = NEXT_THEME_PREFERENCE[themePreference];
  const themeControlLabel = `현재 테마: ${THEME_LABELS[themePreference]}. 다음 테마: ${THEME_LABELS[nextThemePreference]}`;
  const listTabRef = useRef<HTMLButtonElement>(null);
  const mapTabRef = useRef<HTMLButtonElement>(null);
  const themeBtnRefs = useRef<Partial<Record<ThemePreference, HTMLButtonElement | null>>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const recentPanelRef = useRef<HTMLDivElement>(null);
  const skipNextFocusOpenRef = useRef(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const showRecentSearches = isSearchFocused && !searchQuery.trim() && recentSearches.length > 0;

  // 라디오 그룹 패턴: 선택된 테마만 Tab 순서에 포함하고, 화살표/Home/End 키로 테마를 전환합니다.
  const handleThemeKeyDown = (e: React.KeyboardEvent) => {
    const options = THEME_OPTIONS.map((option) => option.id);
    const currentIndex = options.indexOf(themePreference);
    let nextTheme: ThemePreference | null = null;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextTheme = options[(currentIndex + 1) % options.length];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextTheme = options[(currentIndex - 1 + options.length) % options.length];
    } else if (e.key === 'Home') {
      nextTheme = options[0];
    } else if (e.key === 'End') {
      nextTheme = options[options.length - 1];
    }

    if (!nextTheme) return;
    e.preventDefault();
    onThemePreferenceChange(nextTheme);
    themeBtnRefs.current[nextTheme]?.focus();
  };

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
            src="/logo.svg"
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
          <div
            className="theme-segment"
            role="radiogroup"
            aria-label="테마 선택"
            onKeyDown={handleThemeKeyDown}
          >
            {THEME_OPTIONS.map(({ id, label, Icon }) => {
              const isActive = themePreference === id;
              return (
                <button
                  key={id}
                  ref={(el) => {
                    themeBtnRefs.current[id] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  tabIndex={isActive ? 0 : -1}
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
          aria-controls={viewMode === 'map' ? 'panel-map' : undefined}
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

        <div
          className="search-box-wrap"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsSearchFocused(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && showRecentSearches) {
              e.preventDefault();
              const wasInRecentPanel = Boolean(
                recentPanelRef.current?.contains(document.activeElement),
              );
              setIsSearchFocused(false);
              if (wasInRecentPanel) {
                skipNextFocusOpenRef.current = true;
                searchInputRef.current?.focus();
              }
            }
          }}
        >
          <form
            className="search-glass-box"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setIsSearchFocused(false);
            }}
          >
            <span className="search-icon">
              <SearchIcon size={18} />
            </span>
            <input
              ref={searchInputRef}
              type="text"
              maxLength={50}
              className="search-glass-input"
              placeholder="병원명·지역·도로명 검색"
              aria-label="피부과 전문의 병원 또는 지역 검색"
              aria-expanded={showRecentSearches}
              aria-controls={showRecentSearches ? 'search-recent-panel' : undefined}
              autoComplete="off"
              value={searchQuery}
              onFocus={() => {
                if (skipNextFocusOpenRef.current) {
                  skipNextFocusOpenRef.current = false;
                  return;
                }
                setIsSearchFocused(true);
              }}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery ? (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => {
                  onSearchChange('');
                  searchInputRef.current?.focus();
                }}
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

          {showRecentSearches && (
            <div
              ref={recentPanelRef}
              id="search-recent-panel"
              className="search-recent-panel glass-panel-strong"
              aria-label="최근 검색어"
            >
              <div className="search-recent-header">
                <span className="search-recent-title">최근 검색</span>
                {onClearRecentSearches && (
                  <button
                    type="button"
                    className="search-recent-clear"
                    onClick={() => {
                      onClearRecentSearches?.();
                      searchInputRef.current?.focus();
                    }}
                  >
                    전체 삭제
                  </button>
                )}
              </div>
              <ul className="search-recent-list">
                {recentSearches.map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      className="search-recent-item"
                      onClick={() => {
                        onSearchChange(term);
                        searchInputRef.current?.focus();
                        setIsSearchFocused(false);
                      }}
                    >
                      <ClockIcon size={16} />
                      <span>{term}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
