import { useEffect } from 'react';
import { type Hospital, sanitizePhoneForTel } from '@real-derm-finder/shared';
import { formatDistance } from '../utils/location';
import { CloseIcon, CopyIcon, HeartIcon, PhoneIcon, ShareIcon } from './icons';

interface HospitalDetailModalProps {
  hospital: Hospital | null;
  isBookmarked: boolean;
  onToggleBookmark: (hosp: Hospital) => void;
  onCopyAddress: (address: string) => void;
  onShareHospital: (hosp: Hospital) => void;
  onClose: () => void;
}

export function HospitalDetailModal({
  hospital,
  isBookmarked,
  onToggleBookmark,
  onCopyAddress,
  onShareHospital,
  onClose,
}: HospitalDetailModalProps) {
  useEffect(() => {
    if (!hospital) return;

    const prevOverflow = document.body.style.overflow;
    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      if (window.scrollX !== prevScrollX || window.scrollY !== prevScrollY) {
        const prevScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(prevScrollX, prevScrollY);
        document.documentElement.style.scrollBehavior = prevScrollBehavior;
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hospital, onClose]);

  if (!hospital) return null;

  const kakaoMapUrl = `https://map.kakao.com/link/search/${encodeURIComponent(hospital.name)}`;
  const naverMapUrl = `https://map.naver.com/v5/search/${encodeURIComponent(hospital.name)}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hospital-modal-title"
      onClick={onClose}
    >
      <div className="modal-sheet glass-panel-strong" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <span className="specialist-badge">
                피부과 전문의 <strong style={{ marginLeft: '2px' }}>{hospital.specialistCount}명</strong> 상주
              </span>
              {hospital.distance !== undefined && (
                <span className="distance-badge">현재 위치에서 {formatDistance(hospital.distance)}</span>
              )}
            </div>

            <h2
              id="hospital-modal-title"
              style={{
                margin: 0,
                fontSize: '22px',
                fontWeight: 800,
                color: 'var(--color-text-strong)',
                lineHeight: 1.3,
              }}
            >
              {hospital.name}
            </h2>
            <div style={{ fontSize: '14px', color: 'var(--color-text-subtle)', marginTop: '4px', fontWeight: 600 }}>
              {hospital.category}
              {hospital.stationInfo ? ` · ${hospital.stationInfo}` : ''}
            </div>
          </div>

          <div className="modal-icon-actions">
            <button
              type="button"
              className={`glass-btn modal-icon-btn ${isBookmarked ? 'is-bookmark-active' : ''}`}
              onClick={() => onToggleBookmark(hospital)}
              aria-label={isBookmarked ? '저장 해제' : '관심 병원 저장'}
              title={isBookmarked ? '저장 해제' : '관심 병원 저장'}
            >
              <HeartIcon size={18} filled={isBookmarked} />
            </button>
            <button
              type="button"
              className="glass-btn modal-icon-btn"
              onClick={() => onShareHospital(hospital)}
              aria-label="병원 링크 공유"
              title="병원 링크 공유"
            >
              <ShareIcon size={17} />
            </button>
            <button
              type="button"
              className="glass-btn modal-icon-btn"
              onClick={onClose}
              aria-label="상세 정보 닫기"
              title="닫기"
            >
              <CloseIcon size={19} />
            </button>
          </div>
        </div>

        <div className="modal-cert-banner">
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--glass-badge-text)' }}>
            심평원 공인 피부과 전문의 기관
          </div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-subtle)', lineHeight: 1.55 }}>
            비전문의 진료 기관과 달리 건강보험심사평가원에 정식 등록된 피부과 전문의가 상주하는 의료기관입니다.
          </div>
        </div>

        <div className="modal-info-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-hint)' }}>
                도로명 주소
              </span>
              <button
                type="button"
                className="glass-btn"
                style={{ minHeight: '34px', padding: '0 10px', fontSize: '12px', borderRadius: '10px' }}
                onClick={() => onCopyAddress(hospital.address)}
              >
                <CopyIcon size={13} />
                <span>주소 복사</span>
              </button>
            </div>
            <span style={{ color: 'var(--color-text-strong)', fontWeight: 600, fontSize: '15px', lineHeight: 1.45 }}>
              {hospital.address}
            </span>
            {hospital.addressDetail && (
              <span style={{ color: 'var(--color-text-subtle)', fontSize: '14px' }}>
                {hospital.addressDetail}
              </span>
            )}
          </div>

          <div className="modal-info-row">
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-hint)' }}>
              상주 전문의 인원
            </span>
            <span style={{ color: 'var(--color-text-strong)', fontWeight: 700 }}>
              피부과 전문의 {hospital.specialistCount}명
            </span>
          </div>

          <div className="modal-info-row">
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-hint)' }}>
              의료기관 종별
            </span>
            <span style={{ color: 'var(--color-text-strong)', fontWeight: 700 }}>
              {hospital.category}
            </span>
          </div>

          <div className="modal-info-row">
            <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-hint)' }}>
              대표 전화번호
            </span>
            <span style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>
              {hospital.tel}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="map-link-row">
            <a
              href={kakaoMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn btn-kakao"
            >
              카카오맵 길찾기
            </a>

            <a
              href={naverMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn btn-naver"
            >
              네이버지도 길찾기
            </a>
          </div>

          <a
            href={`tel:${sanitizePhoneForTel(hospital.tel)}`}
            className="glass-btn-primary"
            style={{ minHeight: '52px', fontSize: '16px', borderRadius: '16px' }}
          >
            <PhoneIcon size={17} />
            <span>전화 문의 ({hospital.tel})</span>
          </a>
        </div>

        <div
          style={{
            fontSize: '13px',
            color: 'var(--color-text-subtle)',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          진료시간·접수마감 및 세부 급여 항목은 병원 사정에 따라 상이하므로 내원 전 유선으로 확인해 주세요.
        </div>
      </div>
    </div>
  );
}
