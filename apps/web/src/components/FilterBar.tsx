import { useState, useEffect, useRef } from 'react';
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
  const radiusTriggerRef = useRef<HTMLButtonElement>(null);
  const sortTriggerRef = useRef<HTMLButtonElement>(null);
  const radiusMenuRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  const trimmedQuery = searchQuery.trim();
  const isRadiusVisible = !trimmedQuery && !showBookmarksOnly;
  const activeSortLabel = SORT_OPTIONS.find((o) => o.id === sortOption)?.label || '가까운 순';

  useEffect(() => {
    if (!isRadiusMenuOpen && !isSortMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isRadiusMenuOpen) radiusTriggerRef.current?.focus();
        else if (isSortMenuOpen) sortTriggerRef.current?.focus();
        setIsRadiusMenuOpen(false);
        setIsSortMenuOpen(false);
        setIsCustomInputMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRadiusMenuOpen, isSortMenuOpen]);

  // 메뉴 내부 화살표 키 탐색 (직접 입력 input에서는 기본 동작 유지)
  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(e.key)) return;

    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
    );
    if (items.length === 0) return;

    e.preventDefault();
    const activeIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex = activeIndex;
    if (e.key === 'ArrowDown') nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % items.length;
    else if (e.key === 'ArrowUp') {
      nextIndex = activeIndex < 0 ? items.length - 1 : (activeIndex - 1 + items.length) % items.length;
    } else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = items.length - 1;

    items[nextIndex]?.focus();
  };

  const focusFirstMenuItem = (menuRef: React.RefObject<HTMLDivElement | null>) => {
    window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
    });
  };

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
    radiusTriggerRef.current?.focus();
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
          <span className="filter-count" aria-hidden="true">
            {resultCount}곳
          </span>
        </div>
        {/* 검색·필터 변경 시 결과 수를 스크린리더에 알립니다. */}
        <span className="sr-only" role="status" aria-live="polite">
          {titleText} 검색 결과 {resultCount}곳
        </span>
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
              ref={radiusTriggerRef}
              type="button"
              className="glass-btn filter-chip-btn is-active"
              aria-haspopup="menu"
              aria-controls="radius-menu"
              onClick={() => {
                const willOpen = !isRadiusMenuOpen;
                setIsRadiusMenuOpen(willOpen);
                setIsSortMenuOpen(false);
                setIsCustomInputMode(false);
                if (willOpen) focusFirstMenuItem(radiusMenuRef);
              }}
              onKeyDown={(e) => {
                if (!isRadiusMenuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                  e.preventDefault();
                  setIsRadiusMenuOpen(true);
                  setIsSortMenuOpen(false);
                  focusFirstMenuItem(radiusMenuRef);
                }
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
                <div
                  ref={radiusMenuRef}
                  id="radius-menu"
                  className="dropdown-menu glass-panel-strong"
                  role="menu"
                  aria-label="검색 반경"
                  onKeyDown={handleMenuKeyDown}
                >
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
                          radiusTriggerRef.current?.focus();
                        }}
                      >
                        <div className="dropdown-item-row">
                          <span className="dropdown-item-label">
                            {km}km{km === 3 ? ' (기본)' : ''}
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
                      role="menuitem"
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
                      <span className="custom-radius-unit">km</span>
                      <button
                        type="button"
                        className="glass-btn-primary custom-radius-apply"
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
            ref={sortTriggerRef}
            type="button"
            className="glass-btn filter-chip-btn"
            aria-haspopup="menu"
            aria-controls="sort-menu"
            onClick={() => {
              const willOpen = !isSortMenuOpen;
              setIsSortMenuOpen(willOpen);
              setIsRadiusMenuOpen(false);
              setIsCustomInputMode(false);
              if (willOpen) focusFirstMenuItem(sortMenuRef);
            }}
            onKeyDown={(e) => {
              if (!isSortMenuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault();
                setIsSortMenuOpen(true);
                setIsRadiusMenuOpen(false);
                focusFirstMenuItem(sortMenuRef);
              }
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
              <div
                ref={sortMenuRef}
                id="sort-menu"
                className="dropdown-menu dropdown-menu-sort glass-panel-strong"
                role="menu"
                aria-label="정렬 기준"
                onKeyDown={handleMenuKeyDown}
              >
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
                        sortTriggerRef.current?.focus();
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
