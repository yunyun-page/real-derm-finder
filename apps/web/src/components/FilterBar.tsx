import { useState, useEffect } from 'react';
import type { SortOption } from '@real-derm-finder/shared';
import { CheckIcon, ChevronDownIcon, HeartIcon } from './icons';

const SORT_OPTIONS: { id: SortOption; label: string; description: string }[] = [
  { id: 'distance', label: '가까운 순', description: '현재 위치에서 거리 가까운 순' },
  { id: 'specialist', label: '전문의 많은 순', description: '상주 피부과 전문의 인원 많은 순' },
  { id: 'name', label: '이름순', description: '병원 이름 가나다 순' },
];

interface FilterBarProps {
  resultCount: number;
  searchQuery: string;
  radiusKm: number;
  onSelectRadius: (km: number) => void;
  sortOption: SortOption;
  onSelectSort: (option: SortOption) => void;
  showBookmarksOnly: boolean;
  onToggleBookmarksOnly: () => void;
  bookmarkCount: number;
  onInvalidRadius: (msg: string) => void;
}

export function FilterBar({
  resultCount,
  searchQuery,
  radiusKm,
  onSelectRadius,
  sortOption,
  onSelectSort,
  showBookmarksOnly,
  onToggleBookmarksOnly,
  bookmarkCount,
  onInvalidRadius,
}: FilterBarProps) {
  const [isRadiusMenuOpen, setIsRadiusMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isCustomInputMode, setIsCustomInputMode] = useState(false);
  const [customKmInput, setCustomKmInput] = useState('');

  const trimmedQuery = searchQuery.trim();
  const isRadiusVisible = !trimmedQuery && !showBookmarksOnly;
  const activeSortLabel = SORT_OPTIONS.find((o) => o.id === sortOption)?.label || '가까운 순';

  useEffect(() => {
    if (!isRadiusMenuOpen && !isSortMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsRadiusMenuOpen(false);
        setIsSortMenuOpen(false);
        setIsCustomInputMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRadiusMenuOpen, isSortMenuOpen]);

  const handleApplyCustomRadius = () => {
    const val = parseInt(customKmInput.trim(), 10);
    if (Number.isNaN(val) || val <= 0) {
      onInvalidRadius('1 이상의 반경(km) 숫자를 입력해 주세요.');
      return;
    }
    if (val > 50) {
      onInvalidRadius('검색 반경은 최대 50km까지 가능합니다.');
      return;
    }
    setIsRadiusMenuOpen(false);
    setIsCustomInputMode(false);
    onSelectRadius(val);
  };

  let titleText = '내 주변 전문의 의원';
  if (showBookmarksOnly && trimmedQuery) {
    titleText = `'${trimmedQuery}' 저장 병원 결과`;
  } else if (showBookmarksOnly) {
    titleText = '저장한 전문의 의원';
  } else if (trimmedQuery) {
    titleText = `'${trimmedQuery}' 검색 결과`;
  }

  let subtitleText = activeSortLabel;
  if (isRadiusVisible) {
    subtitleText = `반경 ${radiusKm}km · ${activeSortLabel}`;
  } else if (showBookmarksOnly) {
    subtitleText = `전국 저장 목록 · ${activeSortLabel}`;
  } else {
    subtitleText = `전국 통합 검색 · ${activeSortLabel}`;
  }

  return (
    <div className="filter-bar">
      <div className="filter-summary">
        <div className="filter-title">
          {titleText}
          <span className="filter-count">{resultCount}곳</span>
        </div>
        <div className="filter-subtitle">{subtitleText}</div>
      </div>

      <div className="filter-actions">
        <button
          type="button"
          className={`glass-btn filter-chip-btn ${showBookmarksOnly ? 'is-bookmark-active' : ''}`}
          onClick={() => {
            setIsRadiusMenuOpen(false);
            setIsSortMenuOpen(false);
            onToggleBookmarksOnly();
          }}
          aria-pressed={showBookmarksOnly}
        >
          <HeartIcon size={14} filled={showBookmarksOnly} />
          <span>저장</span>
          {bookmarkCount > 0 && <span className="bookmark-count-pill">{bookmarkCount}</span>}
        </button>

        {isRadiusVisible && (
          <div className="dropdown-anchor">
            <button
              type="button"
              className="glass-btn filter-chip-btn is-active"
              onClick={() => {
                setIsRadiusMenuOpen((prev) => !prev);
                setIsSortMenuOpen(false);
                setIsCustomInputMode(false);
              }}
              aria-expanded={isRadiusMenuOpen}
            >
              <span>{radiusKm}km</span>
              <span
                style={{
                  display: 'inline-flex',
                  transform: isRadiusMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.18s ease',
                }}
              >
                <ChevronDownIcon size={13} />
              </span>
            </button>

            {isRadiusMenuOpen && (
              <>
                <div
                  className="dropdown-backdrop"
                  onClick={() => {
                    setIsRadiusMenuOpen(false);
                    setIsCustomInputMode(false);
                  }}
                />
                <div className="dropdown-menu glass-panel-strong" role="menu">
                  {[3, 5, 10].map((km) => {
                    const isSelected = radiusKm === km && !isCustomInputMode;
                    return (
                      <button
                        key={km}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        className={`dropdown-item ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          setIsRadiusMenuOpen(false);
                          setIsCustomInputMode(false);
                          onSelectRadius(km);
                        }}
                      >
                        <div className="dropdown-item-row">
                          <span className="dropdown-item-label">
                            {km}km{km === 5 ? ' (기본)' : ''}
                          </span>
                          {isSelected && (
                            <span style={{ color: 'var(--brand-primary)', display: 'inline-flex' }}>
                              <CheckIcon size={14} />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {!isCustomInputMode ? (
                    <button
                      type="button"
                      className={`dropdown-item ${![3, 5, 10].includes(radiusKm) ? 'is-selected' : ''}`}
                      onClick={() => {
                        setIsCustomInputMode(true);
                        setCustomKmInput(String(radiusKm));
                      }}
                    >
                      <div className="dropdown-item-row">
                        <span className="dropdown-item-label">
                          직접 입력 {![3, 5, 10].includes(radiusKm) ? `(${radiusKm}km)` : ''}
                        </span>
                        {![3, 5, 10].includes(radiusKm) && (
                          <span style={{ color: 'var(--brand-primary)', display: 'inline-flex' }}>
                            <CheckIcon size={14} />
                          </span>
                        )}
                      </div>
                    </button>
                  ) : (
                    <div className="custom-radius-box">
                      <input
                        type="number"
                        min={1}
                        max={50}
                        placeholder="km"
                        className="custom-radius-input"
                        value={customKmInput}
                        onChange={(e) => setCustomKmInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleApplyCustomRadius();
                        }}
                        autoFocus
                      />
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>km</span>
                      <button
                        type="button"
                        className="glass-btn-primary"
                        style={{ minHeight: '42px', padding: '0 12px', fontSize: '13px' }}
                        onClick={handleApplyCustomRadius}
                      >
                        적용
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <div className="dropdown-anchor">
          <button
            type="button"
            className="glass-btn filter-chip-btn"
            onClick={() => {
              setIsSortMenuOpen((prev) => !prev);
              setIsRadiusMenuOpen(false);
              setIsCustomInputMode(false);
            }}
            aria-expanded={isSortMenuOpen}
          >
            <span>{activeSortLabel}</span>
            <span
              style={{
                display: 'inline-flex',
                transform: isSortMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.18s ease',
              }}
            >
              <ChevronDownIcon size={13} />
            </span>
          </button>

          {isSortMenuOpen && (
            <>
              <div className="dropdown-backdrop" onClick={() => setIsSortMenuOpen(false)} />
              <div className="dropdown-menu glass-panel-strong" style={{ minWidth: '232px' }} role="menu">
                {SORT_OPTIONS.map((opt) => {
                  const isSelected = sortOption === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      className={`dropdown-item ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        onSelectSort(opt.id);
                        setIsSortMenuOpen(false);
                      }}
                    >
                      <div className="dropdown-item-row">
                        <span className="dropdown-item-label">{opt.label}</span>
                        {isSelected && (
                          <span style={{ color: 'var(--brand-primary)', display: 'inline-flex' }}>
                            <CheckIcon size={14} />
                          </span>
                        )}
                      </div>
                      <span className="dropdown-item-desc">{opt.description}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
