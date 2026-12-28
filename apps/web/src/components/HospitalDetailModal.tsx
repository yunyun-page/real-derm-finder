import { type KeyboardEvent, type ReactNode, type RefObject, useEffect, useRef } from 'react';
import { type Hospital, sanitizePhoneForTel } from '@real-derm-finder/shared';
import { formatDistance } from '../utils/location';
import { getFocusableElements, getNextWrappedFocusIndex } from '../utils/modalFocusTrap';
import {
  CloseIcon,
  CopyIcon,
  MapIcon,
  NavigationIcon,
  PhoneIcon,
  ShareIcon,
  ShieldCheckIcon,
} from './icons';

interface HospitalDetailModalProps {
  hospital: Hospital | null;
  onCopyAddress: (address: string) => void;
  onShareHospital: (hosp: Hospital) => void;
  onClose: () => void;
  toast?: ReactNode;
  triggerRef?: RefObject<HTMLElement | null>;
}

export function HospitalDetailModal({
  hospital,
  onCopyAddress,
  onShareHospital,
  onClose,
  toast,
  triggerRef,
}: HospitalDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!hospital || !dialog) return;

    const previouslyFocused =
      triggerRef?.current ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    if (!dialog.open) {
      dialog.showModal();
    }
    // 모달이 열리면 병원 이름 제목으로 포커스를 옮겨 스크린리더가 다이얼로그 맥락을 바로 읽도록 합니다.
    titleRef.current?.focus({ preventScroll: true });

    const prevOverflow = document.body.style.overflow;
    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;
    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = prevOverflow;
      if (window.scrollX !== prevScrollX || window.scrollY !== prevScrollY) {
        const prevScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(prevScrollX, prevScrollY);
        document.documentElement.style.scrollBehavior = prevScrollBehavior;
      }

      // 닫은 뒤에는 원래 트리거(카드/지도 핀)로 포커스를 돌려보냅니다.
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [hospital, triggerRef]);

  if (!hospital) return null;

  const handleDialogKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) {
      return;
    }

    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const focusables = getFocusableElements<HTMLElement>(dialog);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }

    const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const currentIndex = activeElement ? focusables.indexOf(activeElement) : -1;
    const nextIndex = getNextWrappedFocusIndex(focusables.length, currentIndex, e.shiftKey);

    if (nextIndex !== null) {
      e.preventDefault();
      focusables[nextIndex]?.focus();
    }
  };

  const kakaoMapUrl = `https://map.kakao.com/link/search/${encodeURIComponent(hospital.name)}`;
  const naverMapUrl = `https://map.naver.com/v5/search/${encodeURIComponent(hospital.name)}`;

  return (
    <dialog
      ref={dialogRef}
      className="modal-backdrop"
      aria-labelledby="hospital-modal-title"
      onKeyDown={handleDialogKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        tabIndex={-1}
        className="modal-sheet glass-panel-strong"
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

            <h2
              ref={titleRef}
              id="hospital-modal-title"
              className="modal-title"
              tabIndex={-1}
            >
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
              <span className="sr-only"> (새 창에서 열림)</span>
            </a>

            <a
              href={naverMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn btn-naver"
            >
              <MapIcon size={18} />
              <span>네이버지도 길찾기</span>
              <span className="sr-only"> (새 창에서 열림)</span>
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
      {toast}
    </dialog>
  );
}
