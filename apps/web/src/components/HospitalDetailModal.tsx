import { useEffect, useRef } from 'react';
import { type Hospital, sanitizePhoneForTel } from '@real-derm-finder/shared';
import { formatDistance } from '../utils/location';
import {
  CloseIcon,
  CopyIcon,
  HeartIcon,
  MapIcon,
  NavigationIcon,
  PhoneIcon,
  ShareIcon,
  ShieldCheckIcon,
} from './icons';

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
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hospital) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const sheet = sheetRef.current;
    sheet?.focus();

    const prevOverflow = document.body.style.overflow;
    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      // 모달 내부에서만 포커스가 순환하도록 랩핑합니다. (aria-modal 대응)
      if (e.key !== 'Tab' || !sheet) return;

      const focusables = Array.from(
        sheet.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && (active === first || active === sheet)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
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

      // 닫은 뒤에는 원래 트리거(카드/지도 핀)로 포커스를 돌려보냅니다.
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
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
      <div
        ref={sheetRef}
        tabIndex={-1}
        className="modal-sheet glass-panel-strong"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-drag-handle" aria-hidden="true" />
        <div className="modal-header">
          <div className="modal-header-text">
            <div className="modal-badge-row">
              <span className="specialist-badge">
                피부과 전문의 <strong className="modal-badge-count">{hospital.specialistCount}명</strong>
              </span>
              {hospital.distance !== undefined && (
                <span className="distance-badge">
                  <span className="distance-full">내 위치에서 {formatDistance(hospital.distance)}</span>
                  <span className="distance-short">{formatDistance(hospital.distance)}</span>
                </span>
              )}
            </div>

            <h2 id="hospital-modal-title" className="modal-title">
              {hospital.name}
            </h2>
            <div className="modal-subtitle">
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
              <ShareIcon size={18} />
            </button>
            <button
              type="button"
              className="glass-btn modal-icon-btn"
              onClick={onClose}
              aria-label="상세 정보 닫기"
              title="닫기"
            >
              <CloseIcon size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body">
        <div className="modal-cert-banner">
          <span className="modal-cert-icon" aria-hidden="true">
            <ShieldCheckIcon size={20} />
          </span>
          <div className="modal-cert-text">
            <div className="modal-cert-title">심평원 공인 피부과 전문의 기관</div>
            <div className="modal-cert-body">
              <span className="cert-body-desktop">건강보험심사평가원 공식 등록 데이터 기준</span>
              <span className="cert-body-mobile">건강보험심사평가원 공식 등록 데이터</span>
            </div>
          </div>
        </div>

        <div className="modal-info-card">
          <div className="modal-info-group">
            <div className="modal-info-label-row">
              <span className="modal-info-label">
                도로명 주소
              </span>
              <button
                type="button"
                className="glass-btn modal-copy-btn"
                onClick={() => onCopyAddress(hospital.address)}
              >
                <CopyIcon size={14} />
                <span>주소 복사</span>
              </button>
            </div>
            <span className="modal-address">
              {hospital.address}
            </span>
            {hospital.addressDetail && (
              <span className="modal-address-detail">
                {hospital.addressDetail}
              </span>
            )}
          </div>

          <div className="modal-info-row">
            <span className="modal-row-label">
              상주 전문의 인원
            </span>
            <span className="modal-row-value">
              피부과 전문의 {hospital.specialistCount}명
            </span>
          </div>

          <div className="modal-info-row">
            <span className="modal-row-label">
              의료기관 종별
            </span>
            <span className="modal-row-value">
              {hospital.category}
            </span>
          </div>

          <div className="modal-info-row">
            <span className="modal-row-label">
              대표 전화번호
            </span>
            <span className="modal-tel-value">
              {hospital.tel}
            </span>
          </div>
        </div>

        <div className="modal-actions">
          <div className="map-link-row">
            <a
              href={kakaoMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn btn-kakao"
            >
              <NavigationIcon size={18} />
              <span>카카오맵 길찾기</span>
            </a>

            <a
              href={naverMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn btn-naver"
            >
              <MapIcon size={18} />
              <span>네이버지도 길찾기</span>
            </a>
          </div>

          <a href={`tel:${sanitizePhoneForTel(hospital.tel)}`} className="glass-btn-primary modal-call-btn">
            <PhoneIcon size={17} />
            <span>전화 문의 ({hospital.tel})</span>
          </a>
        </div>

        <div className="modal-disclaimer">
          <span className="disclaimer-desktop">
            본 정보는 건강보험심사평가원 공공데이터를 기반으로 제공되며, 실제 진료 시간 및 휴진 여부는 방문 전 병원에
            직접 확인하시기 바랍니다.
          </span>
          <span className="disclaimer-mobile">
            건강보험심사평가원 공공데이터 기준이며, 진료 시간은 방문 전 병원에 확인해 주세요.
          </span>
        </div>
        </div>
      </div>
    </div>
  );
}
