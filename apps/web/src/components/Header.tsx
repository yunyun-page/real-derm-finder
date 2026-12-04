import type { ViewMode } from '@real-derm-finder/shared';
import {
  CloseIcon,
  ListIcon,
  MapIcon,
  MapPinIcon,
  RefreshIcon,
  SearchIcon,
} from './icons';
import type { ThemePreference } from '../hooks/useTheme';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  locationName: string;
  isLocating: boolean;
  onRefreshLocation: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  themePreference: ThemePreference;
  onThemePreferenceChange: (preference: ThemePreference) => void;
  isDark: boolean;
}

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: '시스템(자동)' },
  { value: 'light', label: '화이트' },
  { value: 'dark', label: '다크' },
];

export function Header({
  searchQuery,
  onSearchChange,
  locationName,
  isLocating,
  onRefreshLocation,
  viewMode,
  onViewModeChange,
  themePreference,
  onThemePreferenceChange,
  isDark,
}: HeaderProps) {
  return (
    <header className="glass-header glass-panel">
      <div className="header-top-row">
        <div className="brand-group">
          <div className="brand-mark">
            <img
              src={isDark ? '/app-icon-dark.png' : '/app-icon-light.png'}
              alt="진짜 피부과 찾기 로고"
              className="brand-mark-img"
            />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">진짜 피부과 찾기</h1>
          </div>
        </div>

        <div className="header-actions">
          <fieldset className="theme-control" aria-label="화면 테마">
            {THEME_OPTIONS.map(({ value, label }) => (
              <label className="theme-option" key={value}>
                <input
                  className="theme-option-input"
                  type="radio"
                  name="theme"
                  value={value}
                  checked={themePreference === value}
                  onChange={() => onThemePreferenceChange(value)}
                />
                <span className="theme-option-label">{label}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="view-segment mobile-only-toggle" role="tablist" aria-label="보기 전환">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'list'}
          className={`view-segment-btn ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange('list')}
        >
          <ListIcon size={15} />
          <span>목록 보기</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'map'}
          className={`view-segment-btn ${viewMode === 'map' ? 'is-active' : ''}`}
          onClick={() => onViewModeChange('map')}
        >
          <MapIcon size={15} />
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
          >
            <RefreshIcon size={13} />
            <span>위치 재설정</span>
          </button>
        </div>

        <div className="search-glass-box">
          <span style={{ color: 'var(--color-text-hint)', display: 'flex', alignItems: 'center' }}>
            <SearchIcon size={19} />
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
    </header>
  );
}
