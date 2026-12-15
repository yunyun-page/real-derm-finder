import { type Hospital, sanitizePhoneForTel } from '@real-derm-finder/shared';
import { formatDistance } from '../utils/location';
import { HeartIcon, PhoneIcon } from './icons';

interface HospitalCardProps {
  hospital: Hospital;
  isSelected: boolean;
  isBookmarked: boolean;
  onSelect: (hosp: Hospital) => void;
  onToggleBookmark: (hosp: Hospital) => void;
}

export function HospitalCard({
  hospital,
  isSelected,
  isBookmarked,
  onSelect,
  onToggleBookmark,
}: HospitalCardProps) {
  return (
    <article
      className={`glass-card hospital-card ${isSelected ? 'is-selected' : ''}`}
      onClick={() => onSelect(hospital)}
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

        <button
          type="button"
          className={`bookmark-icon-btn ${isBookmarked ? 'is-saved' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(hospital);
          }}
          aria-label={isBookmarked ? `${hospital.name} 저장 해제` : `${hospital.name} 저장`}
          title={isBookmarked ? '저장 해제' : '관심 병원 저장'}
        >
          <HeartIcon size={18} filled={isBookmarked} />
        </button>
      </div>

      <h3 className="hospital-name">
        <button
          type="button"
          className="hospital-name-btn"
          aria-haspopup="dialog"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(hospital);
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
          onClick={(e) => {
            e.stopPropagation();
            onSelect(hospital);
          }}
        >
          상세 진료 정보
        </button>
      </div>
    </article>
  );
}
