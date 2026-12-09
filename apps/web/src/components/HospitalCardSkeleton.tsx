/**
 * 병원 목록 로딩 중 레이아웃 점프(CLS)를 막기 위한 카드 스켈레톤.
 * 실제 HospitalCard와 동일한 패딩·간격 구조를 사용합니다.
 */
export function HospitalCardSkeleton() {
  return (
    <div className="glass-card skeleton-card" aria-hidden="true">
      <div className="skeleton-row">
        <span className="skeleton-line skeleton-line-badge" />
        <span className="skeleton-line skeleton-line-badge-short" />
      </div>

      <span className="skeleton-line skeleton-line-name" />

      <div className="skeleton-address-group">
        <span className="skeleton-line skeleton-line-address" />
        <span className="skeleton-line skeleton-line-address-short" />
      </div>

      <div className="skeleton-actions">
        <span className="skeleton-line skeleton-line-button" />
        <span className="skeleton-line skeleton-line-button" />
      </div>
    </div>
  );
}
