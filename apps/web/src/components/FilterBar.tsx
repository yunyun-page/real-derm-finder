import { useState, useEffect, useRef } from 'react';
import type { SortOption } from '@real-derm-finder/shared';
import { CheckIcon, ChevronDownIcon } from './icons';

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
  isLoading?: boolean;
  onInvalidRadius?: (msg: string) => void;
}

export function FilterBar({
  resultCount,
  searchQuery,
  radiusKm,
  onSelectRadius,
  sortOption,
  onSelectSort,
  isLoading = false,
}: FilterBarProps) {
  const [isRadiusMenuOpen, setIsRadiusMenuOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isCustomInputMode, setIsCustomInputMode] = useState(false);
  const [customKmInput, setCustomKmInput] = useState('');
  const [customRadiusError, setCustomRadiusError] = useState<string | null>(null);
  const radiusTriggerRef = useRef<HTMLButtonElement>(null);
  const sortTriggerRef = useRef<HTMLButtonElement>(null);
  const radiusMenuRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = searchQuery.trim();
  const isRadiusVisible = !trimmedQuery;
  const activeSortLabel = SORT_OPTIONS.find((o) => o.id === sortOption)?.label || '가까운 순';

  const closeRadiusMenu = () => {
    setIsRadiusMenuOpen(false);
    setIsCustomInputMode(false);
    setCustomRadiusError(null);
  };

  useEffect(() => {
    if (!isRadiusMenuOpen && !isSortMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isRadiusMenuOpen) radiusTriggerRef.current?.focus();
        else if (isSortMenuOpen) sortTriggerRef.current?.focus();
        closeRadiusMenu();
        setIsSortMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRadiusMenuOpen, isSortMenuOpen]);

  useEffect(() => {
    if (isRadiusMenuOpen && isCustomInputMode) {
      customInputRef.current?.focus();
    }
  }, [isRadiusMenuOpen, isCustomInputMode]);

  // 메뉴/팝오버 내부 화살표 키 탐색 (직접 입력 input에서는 기본 동작 유지)
  const handleMenuKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    closeOnTab = false
  ) => {
    if (closeOnTab && e.key === 'Tab') {
      setIsSortMenuOpen(false);
      return;
    }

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

  const handleAnchorBlur = (
    e: React.FocusEvent<HTMLDivElement>,
    isOpen: boolean,
    onClose: () => void
  ) => {
    if (!isOpen) return;
    const nextFocused = e.relatedTarget as Node | null;
    if (nextFocused && e.currentTarget.contains(nextFocused)) return;
    if (!nextFocused) {
      const anchor = e.currentTarget;
      window.requestAnimationFrame(() => {
        if (anchor.contains(document.activeElement)) return;
        onClose();
      });
      return;
    }
    onClose();
  };

  const focusFirstMenuItem = (menuRef: React.RefObject<HTMLDivElement | null>) => {
    window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
    });
  };

  const handleApplyCustomRadius = () => {
    const val = parseInt(customKmInput.trim(), 10);
    if (Number.isNaN(val) || val <= 0) {
      const msg = '1 이상의 반경(km) 숫자를 입력해 주세요.';
      setCustomRadiusError(msg);
      customInputRef.current?.focus();
      return;
    }
    if (val > 50) {
      const msg = '검색 반경은 최대 50km까지 가능합니다.';
      setCustomRadiusError(msg);
      customInputRef.current?.focus();
      return;
    }
    closeRadiusMenu();
    onSelectRadius(val);
    radiusTriggerRef.current?.focus();
  };

  let titleText = '내 주변 전문의 의원';
  if (trimmedQuery) {
    titleText = `'${trimmedQuery}' 검색 결과`;
  }

  let subtitleText = activeSortLabel;
  if (isRadiusVisible) {
    subtitleText = `반경 ${radiusKm}km · ${activeSortLabel}`;
  } else {
    subtitleText = `전국 통합 검색 · ${activeSortLabel}`;
  }

  return (
    <div className="filter-bar">
      <div className="filter-summary">
        <h2 className="filter-title">
          {titleText}
          <span
            className="filter-count"
            aria-hidden="true"
            aria-busy={isLoading ? 'true' : undefined}
          >
            {isLoading ? '불러오는 중' : `${resultCount}곳`}
          </span>
        </h2>
        {/* 검색·필터 변경 시 결과 수를 스크린리더에 알립니다. */}
        <span
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          aria-busy={isLoading ? 'true' : undefined}
        >
          {isLoading ? `${titleText} 불러오는 중` : `${titleText} 검색 결과 ${resultCount}곳`}
        </span>
        <div className="filter-subtitle">{subtitleText}</div>
      </div>

      <div className="filter-actions">
        {isRadiusVisible && (
          <div
            className="dropdown-anchor"
            onBlur={(e) => handleAnchorBlur(e, isRadiusMenuOpen, closeRadiusMenu)}
          >
            <button
              ref={radiusTriggerRef}
              type="button"
              className="glass-btn filter-chip-btn is-active"
              aria-label={`검색 반경 ${radiusKm}km`}
              aria-controls={isRadiusMenuOpen ? 'radius-menu' : undefined}
              onClick={() => {
                const willOpen = !isRadiusMenuOpen;
                setIsRadiusMenuOpen(willOpen);
                setIsSortMenuOpen(false);
                setIsCustomInputMode(false);
                setCustomRadiusError(null);
                if (willOpen) focusFirstMenuItem(radiusMenuRef);
              }}
              onKeyDown={(e) => {
                if (!isRadiusMenuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                  e.preventDefault();
                  setIsRadiusMenuOpen(true);
                  setIsSortMenuOpen(false);
                  setCustomRadiusError(null);
                  focusFirstMenuItem(radiusMenuRef);
                }
              }}
              aria-expanded={isRadiusMenuOpen}
            >
              <span>{radiusKm}km</span>
              <span
                aria-hidden="true"
                className={isRadiusMenuOpen ? 'filter-chevron is-open' : 'filter-chevron'}
              >
                <ChevronDownIcon size={13} />
              </span>
            </button>

            {isRadiusMenuOpen && (
              <>
                <div
                  className="dropdown-backdrop"
                  onClick={() => {
                    closeRadiusMenu();
                    radiusTriggerRef.current?.focus();
                  }}
                />
                <div
                  ref={radiusMenuRef}
                  id="radius-menu"
                  className="dropdown-menu glass-panel-strong"
                  role="dialog"
                  aria-modal="false"
                  aria-label="검색 반경"
                  tabIndex={-1}
                  onKeyDown={(e) => handleMenuKeyDown(e)}
                >
                  {[3, 5, 10].map((km) => {
                    const isSelected = radiusKm === km && !isCustomInputMode;
                    return (
                      <button
                        key={km}
                        type="button"
                        aria-pressed={isSelected}
                        className={`dropdown-item ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          closeRadiusMenu();
                          onSelectRadius(km);
                          radiusTriggerRef.current?.focus();
                        }}
                      >
                        <div className="dropdown-item-row">
                          <span className="dropdown-item-label">
                            {km}km{km === 3 ? ' (기본)' : ''}
                          </span>
                          {isSelected && (
                            <span className="dropdown-check-icon">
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
                        setCustomRadiusError(null);
                      }}
                    >
                      <div className="dropdown-item-row">
                        <span className="dropdown-item-label">
                          직접 입력 {![3, 5, 10].includes(radiusKm) ? `(${radiusKm}km)` : ''}
                        </span>
                        {![3, 5, 10].includes(radiusKm) && (
                          <span className="dropdown-check-icon">
                            <CheckIcon size={14} />
                          </span>
                        )}
                      </div>
                    </button>
                  ) : (
                    <div className="custom-radius-box">
                      <label htmlFor="custom-radius-input" className="custom-radius-label">
                        검색 반경 (1~50km)
                      </label>
                      <div className="custom-radius-row">
                        <input
                          ref={customInputRef}
                          id="custom-radius-input"
                          type="number"
                          min={1}
                          max={50}
                          placeholder="km"
                          className="custom-radius-input"
                          value={customKmInput}
                          aria-invalid={customRadiusError ? true : undefined}
                          aria-describedby={customRadiusError ? 'custom-radius-error' : undefined}
                          onChange={(e) => {
                            setCustomKmInput(e.target.value);
                            if (customRadiusError) setCustomRadiusError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleApplyCustomRadius();
                            }
                          }}
                          autoFocus
                        />
                        <span className="custom-radius-unit" aria-hidden="true">
                          km
                        </span>
                        <button
                          type="button"
                          className="glass-btn-primary custom-radius-apply"
                          onClick={handleApplyCustomRadius}
                        >
                          적용
                        </button>
                      </div>
                      {customRadiusError && (
                        <p id="custom-radius-error" className="custom-radius-error" role="alert">
                          {customRadiusError}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <div
          className="dropdown-anchor"
          onBlur={(e) => handleAnchorBlur(e, isSortMenuOpen, () => setIsSortMenuOpen(false))}
        >
          <button
            ref={sortTriggerRef}
            type="button"
            className="glass-btn filter-chip-btn"
            aria-label={`정렬 기준 ${activeSortLabel}`}
            aria-haspopup="menu"
            aria-controls={isSortMenuOpen ? 'sort-menu' : undefined}
            onClick={() => {
              const willOpen = !isSortMenuOpen;
              setIsSortMenuOpen(willOpen);
              closeRadiusMenu();
              if (willOpen) focusFirstMenuItem(sortMenuRef);
            }}
            onKeyDown={(e) => {
              if (!isSortMenuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault();
                setIsSortMenuOpen(true);
                closeRadiusMenu();
                focusFirstMenuItem(sortMenuRef);
              }
            }}
            aria-expanded={isSortMenuOpen}
          >
            <span>{activeSortLabel}</span>
            <span
              aria-hidden="true"
              className={isSortMenuOpen ? 'filter-chevron is-open' : 'filter-chevron'}
            >
              <ChevronDownIcon size={13} />
            </span>
          </button>

          {isSortMenuOpen && (
            <>
              <div
                className="dropdown-backdrop"
                onClick={() => {
                  setIsSortMenuOpen(false);
                  sortTriggerRef.current?.focus();
                }}
              />
              <div
                ref={sortMenuRef}
                id="sort-menu"
                className="dropdown-menu dropdown-menu-sort glass-panel-strong"
                role="menu"
                aria-label="정렬 기준"
                tabIndex={-1}
                onKeyDown={(e) => handleMenuKeyDown(e, true)}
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
                          <span className="dropdown-check-icon">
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
