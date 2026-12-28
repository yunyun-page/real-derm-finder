import { useRef } from 'react';
import { type Hospital, sanitizePhoneForTel } from '@real-derm-finder/shared';
import { formatDistance } from '../utils/location';
import { PhoneIcon } from './icons';

interface HospitalCardProps {
  hospital: Hospital;
  isSelected: boolean;
  onSelect: (hosp: Hospital) => void;
}

export function HospitalCard({
  hospital,
  isSelected,
  onSelect,
}: HospitalCardProps) {
  const nameButtonRef = useRef<HTMLButtonElement>(null);

  // 카드 표면을 클릭해도 포커스를 카드의 이름 버튼에 남겨, 모달 닫힘 시 포커스가 body로 떨어지지 않게 합니다.
  const handleCardSelect = () => {
    if (document.activeElement !== nameButtonRef.current) {
      nameButtonRef.current?.focus({ preventScroll: true });
    }
    onSelect(hospital);
  };

  return (
    <article
      className={`glass-card hospital-card ${isSelected ? 'is-selected' : ''}`}
      onClick={handleCardSelect}
    >
      <div className="hospital-card-top">
        <div className="hospital-card-badges">
          <span className="specialist-badge">
            피부과 전문의 <strong>{hospital.specialistCount}명</strong>
          </span>
          {hospital.distance !== undefined && (
            <span className="distance-badge">
              <span className="distance-full">내 위치에서 {formatDistance(hospital.distance)}</span>
              <span className="distance-short">{formatDistance(hospital.distance)}</span>
            </span>
          )}
        </div>
      </div>

      <h3 className="hospital-name">
        <button
          ref={nameButtonRef}
          type="button"
          className="hospital-name-btn"
          aria-haspopup="dialog"
          aria-current={isSelected ? 'true' : undefined}
          onClick={(e) => {
            e.stopPropagation();
            handleCardSelect();
          }}
        >
          {hospital.name}
        </button>
      </h3>

      <div className="hospital-address-group">
        <span className="hospital-address">{hospital.address}</span>
        {hospital.stationInfo ? (
          <span className="hospital-station">{hospital.stationInfo}</span>
        ) : null}
      </div>

      <div className="hospital-card-actions">
        <a
          href={`tel:${sanitizePhoneForTel(hospital.tel)}`}
          className="glass-btn card-phone-btn"
          onClick={(e) => e.stopPropagation()}
          aria-label={`${hospital.name} 전화 문의`}
        >
          <PhoneIcon size={15} />
          <span>전화 문의</span>
        </a>

        <button
          type="button"
          className="glass-btn-primary card-detail-btn"
          aria-label={`${hospital.name} 상세 진료 정보`}
          aria-haspopup="dialog"
          aria-current={isSelected ? 'true' : undefined}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.focus({ preventScroll: true });
            onSelect(hospital);
          }}
        >
          상세 진료 정보
        </button>
      </div>
    </article>
  );
}
