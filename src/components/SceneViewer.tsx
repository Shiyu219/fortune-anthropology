import { useEffect } from 'react';
import type { SceneCopyResponse } from '../api/chat';
import type { Scene } from '../data/scenes';
import type { DivinationResult } from '../utils/divination';
import { Hotspot } from './Hotspot';
import { SceneEffects } from './SceneEffects';
import { DivinationResultCard } from './DivinationResult';
import styles from './SceneViewer.module.css';

export type RitualStep =
  | 'intro'
  | 'wishInput'
  | 'wishSubmitted'
  | 'revelationReady'
  | 'revelationShown'
  | 'merit';

interface SceneViewerProps {
  scene: Scene;
  sceneCopy: SceneCopyResponse;
  sceneCopyActionDisabled?: boolean;
  step: RitualStep;
  wish: string;
  successMessage: string;
  divination: DivinationResult | null;
  divinationLoading: boolean;
  divinationError: string;
  showMeritModal: boolean;
  onWishChange: (value: string) => void;
  onHotspotClick: () => void;
  onFillDefaultWish: () => void;
  onWishSubmit: () => void;
  onRevelation: () => void;
  onMeritClick: () => void;
  onCloseMeritModal: () => void;
  onMeritConfirm: () => void;
  onOpenShare: () => void;
}

export function SceneViewer({
  scene,
  sceneCopy,
  sceneCopyActionDisabled = false,
  step,
  wish,
  successMessage,
  divination,
  divinationLoading,
  divinationError,
  showMeritModal,
  onWishChange,
  onHotspotClick,
  onFillDefaultWish,
  onWishSubmit,
  onRevelation,
  onMeritClick,
  onCloseMeritModal,
  onMeritConfirm,
  onOpenShare,
}: SceneViewerProps) {
  const showHotspot = step === 'intro';
  const hotspotExpanded = step !== 'intro';
  const showWishPanel = step === 'wishInput';
  const showEffect = step === 'wishSubmitted';
  const showSuccess =
    (step === 'wishSubmitted' || step === 'revelationReady') && Boolean(successMessage);
  const showRevelationBtn = step === 'revelationReady';
  const showResults = step === 'revelationShown' || step === 'merit';
  const showMeritBtn = step === 'merit';
  const canSubmitWish = wish.trim().length > 0;
  const showRevelationModal = showResults && Boolean(divination);

  useEffect(() => {
    if (!showRevelationModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showRevelationModal]);

  return (
    <section className={styles.stage} aria-label={scene.title}>
      <div className={styles.sceneFrame}>
        <img className={styles.sceneImage} src={scene.image} alt="" loading="eager" />

        <div className={styles.topShade} aria-hidden="true" />
        <div className={styles.bottomShade} aria-hidden="true" />

        <header className={styles.overlayTop}>
          <p className={styles.eyebrow}>财来运转｜全球招财民俗现场</p>
          <h1 className={styles.sceneTitle}>{scene.title}</h1>
          <p className={styles.prompt}>{sceneCopy.promptText}</p>
        </header>

        {(showHotspot || hotspotExpanded) && (
          <Hotspot
            x={scene.hotspot.x}
            y={scene.hotspot.y}
            onClick={onHotspotClick}
            label={sceneCopy.actionLabel}
            expanded={hotspotExpanded}
            disabled={!showHotspot}
          />
        )}

        <SceneEffects
          effectType={scene.effectType}
          x={scene.hotspot.x}
          y={scene.hotspot.y}
          active={showEffect}
        />

        {showWishPanel && (
          <div className={styles.explanationCard}>
            <h2 className={styles.cardTitle}>财气释义</h2>
            <p className={styles.cardBody}>{scene.explanation}</p>
          </div>
        )}

        <div className={styles.overlayBottom}>
          {showWishPanel && (
            <div className={styles.wishPanel}>
              <textarea
                id="wish-input"
                className={styles.wishInput}
                value={wish}
                onChange={(e) => onWishChange(e.target.value)}
                placeholder={sceneCopy.wishPlaceholder}
                rows={2}
                maxLength={120}
              />
              <div className={styles.wishActions}>
                <button type="button" className={styles.btnGhost} onClick={onFillDefaultWish}>
                  我要发财
                </button>
                <button
                  type="button"
                  className={styles.btnRitual}
                  onClick={onWishSubmit}
                  disabled={!canSubmitWish}
                >
                  送出心愿
                </button>
              </div>
            </div>
          )}

          {showSuccess && (
            <p className={styles.successText} role="status">
              {successMessage}
            </p>
          )}

          {step === 'intro' && (
            <button
              type="button"
              className={styles.btnRitual}
              onClick={onHotspotClick}
              disabled={sceneCopyActionDisabled}
            >
              {sceneCopy.actionLabel}
            </button>
          )}

          {showRevelationBtn && (
            <button
              type="button"
              className={styles.btnRitual}
              onClick={onRevelation}
              disabled={divinationLoading}
            >
              财神的启示
            </button>
          )}

          {divinationError && (showRevelationBtn || showResults) && (
            <div className={styles.errorBox} role="alert">
              <p>{divinationError}</p>
              <button
                type="button"
                className={styles.btnGhost}
                onClick={onRevelation}
                disabled={divinationLoading}
              >
                重新求启示
              </button>
            </div>
          )}

          {showRevelationBtn && divinationLoading && (
            <p className={styles.loadingHint}>财神正在思量…</p>
          )}


        </div>
      </div>

      {showRevelationModal && divination && (
        <div
          className={styles.revelationOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={`财神启示：${divination.guaName}`}
        >
          <div className={styles.revelationCard}>
            <div className={styles.revelationCardBody}>
              <DivinationResultCard result={divination} wish={wish} compact />
            </div>
            <p className={styles.modalDisclaimer}>
              本互动内容为民俗文化与娱乐体验，不构成投资、理财或人生决策建议。
            </p>
            <div className={styles.modalActions}>
              <button type="button" className={styles.btnShare} onClick={onOpenShare}>
                输入你的名字，生成分享卡片
              </button>
              <button type="button" className={styles.btnMerit} onClick={onMeritClick}>
                做功德｜捐 1 元
              </button>
            </div>
            {showMeritBtn && (
              <p className={styles.ending}>愿你所求皆安，所行皆顺。</p>
            )}
          </div>
        </div>
      )}

      {showMeritModal && (
        <div
          className={styles.meritOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="merit-title"
          onClick={onCloseMeritModal}
        >
          <div className={styles.meritCard} onClick={(e) => e.stopPropagation()}>
            <h2 id="merit-title" className={styles.meritTitle}>
              功德心意已记录
            </h2>
            <p className={styles.meritBody}>
              真实捐赠功能尚未接入。后续可接入微信支付/支付宝，并将款项用于公益项目。
            </p>
            <div className={styles.meritCloseWrap}>
              <button
                type="button"
                className={`${styles.btnRitual} ${styles.meritCloseBtn}`}
                onClick={onMeritConfirm}
              >
                心领神会
              </button>
            </div>
          </div>
        </div>
      )}

      {!showRevelationModal && (
        <p className={styles.disclaimer}>
          本互动内容为民俗文化与娱乐体验，不构成投资、理财或人生决策建议。
        </p>
      )}
    </section>
  );
}
