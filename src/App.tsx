import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchFortuneAdvice, sendSceneCopyRequest, ChatApiError } from './api/chat';
import type { SceneCopyResponse } from './api/chat';
import FloatingWishes from './components/FloatingWishes';
import { scenes } from './data/scenes';
import type { Scene } from './data/scenes';
import { generateDivination, pickSceneByTime } from './utils/divination';
import type { DivinationResult } from './utils/divination';
import { SceneViewer, type RitualStep } from './components/SceneViewer';
import { ShareCard } from './components/ShareCard';
import styles from './App.module.css';

const EFFECT_DURATION_MS = 2600;
const SCENE_COPY_TIMEOUT_MS = 3000;

const LOADING_COPY: SceneCopyResponse = {
  promptText: '财神说…',
  actionLabel: '请稍候',
  wishPlaceholder: '灵感正在路上',
  successText: '心愿正在送达',
};

function getFallbackCopy(scene: Scene): SceneCopyResponse {
  return {
    promptText: scene.promptText,
    actionLabel: scene.actionLabel,
    wishPlaceholder: scene.wishPlaceholder,
    successText: scene.successText,
  };
}

function App() {
  const [scenePickTime, setScenePickTime] = useState(() => new Date());
  const scene = useMemo(() => pickSceneByTime(scenePickTime, scenes), [scenePickTime]);

  const [step, setStep] = useState<RitualStep>('intro');
  const [wish, setWish] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [sceneCopy, setSceneCopy] = useState<SceneCopyResponse | null>(null);
  const [isSceneCopyLoading, setIsSceneCopyLoading] = useState(true);
  const [sceneCopyTimedOut, setSceneCopyTimedOut] = useState(false);
  const [divination, setDivination] = useState<DivinationResult | null>(null);
  const [divinationLoading, setDivinationLoading] = useState(false);
  const [divinationError, setDivinationError] = useState('');
  const [showMeritModal, setShowMeritModal] = useState(false);
  const [floatingWishes, setFloatingWishes] = useState<string[]>([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUserName, setShareUserName] = useState('');
  const currentSceneIdRef = useRef(scene.id);
  currentSceneIdRef.current = scene.id;

  useEffect(() => {
    const requestSceneId = scene.id;

    setSceneCopy(null);
    setIsSceneCopyLoading(true);
    setSceneCopyTimedOut(false);
    setSuccessMessage('');
    console.log('[frontend] scene-copy loading');

    let cancelled = false;

    const timeoutId = window.setTimeout(() => {
      if (cancelled) return;
      setSceneCopyTimedOut(true);
      setIsSceneCopyLoading(false);
      console.log('[frontend] scene-copy fallback after 3s');
    }, SCENE_COPY_TIMEOUT_MS);

    (async () => {
      try {
        const copy = await sendSceneCopyRequest(scene);
        if (cancelled || requestSceneId !== currentSceneIdRef.current) return;

        window.clearTimeout(timeoutId);
        setSceneCopy(copy);
        setIsSceneCopyLoading(false);
        console.log('[frontend] scene-copy result', copy);
      } catch (err) {
        if (cancelled || requestSceneId !== currentSceneIdRef.current) return;

        window.clearTimeout(timeoutId);
        setSceneCopyTimedOut(true);
        setIsSceneCopyLoading(false);
        console.warn('[frontend] scene-copy 请求失败，使用保底文案', err);
        console.log('[frontend] scene-copy fallback after 3s');
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [scene.id, scenePickTime, scene]);

  useEffect(() => {
    if (step !== 'wishSubmitted') return;

    const timer = window.setTimeout(() => {
      setStep('revelationReady');
    }, EFFECT_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [step]);

  const displayCopy = useMemo((): SceneCopyResponse => {
    if (sceneCopy) return sceneCopy;
    if (isSceneCopyLoading && !sceneCopyTimedOut) return LOADING_COPY;
    return getFallbackCopy(scene);
  }, [sceneCopy, isSceneCopyLoading, sceneCopyTimedOut, scene]);

  const sceneCopyActionDisabled = !sceneCopy && isSceneCopyLoading && !sceneCopyTimedOut;

  const handleHotspotClick = () => {
    if (step !== 'intro') return;
    setStep('wishInput');
  };

  const handleFillDefaultWish = () => {
    setWish('我要发财');
  };

  const handleWishSubmit = () => {
    if (step !== 'wishInput' || !wish.trim()) return;
    const userWish = wish.trim();
    setFloatingWishes((prev) => [userWish, ...prev].slice(0, 2));
    setSuccessMessage(displayCopy.successText);
    setStep('wishSubmitted');
  };

  const handleRevelation = async () => {
    if (step !== 'revelationReady' && step !== 'revelationShown') return;
    if (divinationLoading) return;

    console.log('[frontend] 点击「财神的启示」');
    setDivinationError('');
    setDivinationLoading(true);

    try {
      const base = generateDivination(new Date());
      const aiFortune = await fetchFortuneAdvice({
        wish,
        sceneTitle: scene.title,
        guaName: base.guaName,
        timestamp: new Date().toISOString(),
      });

      setDivination({
        ...base,
        qianWen: aiFortune.qianWen,
        caishenAdvice: aiFortune.caishenAdvice,
        actionAdvice: aiFortune.actionAdvice,
      });
      setStep('revelationShown');

      window.setTimeout(() => setStep('merit'), 800);
    } catch (err) {
      const message =
        err instanceof ChatApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : '财神启示获取失败，请稍后重试';
      console.error('[frontend] 获取财神启示失败', err);
      setDivinationError(
        `${message}。请确认后端已启动（npm run server 或 npm start）。`,
      );
    } finally {
      setDivinationLoading(false);
    }
  };

  const handleMeritClick = () => {
    setShowMeritModal(true);
  };

  const resetExperience = () => {
    setShowMeritModal(false);
    setStep('intro');
    setWish('');
    setSuccessMessage('');
    setDivination(null);
    setDivinationLoading(false);
    setDivinationError('');
    setFloatingWishes([]);
    setShareOpen(false);
    setShareUserName('');
    setSceneCopy(null);
    setIsSceneCopyLoading(true);
    setSceneCopyTimedOut(false);
    setScenePickTime(new Date());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={styles.app}>
      <div style={{ position: 'relative', width: '100%', maxWidth: 480, margin: '0 auto' }}>
        <SceneViewer
          scene={scene}
          sceneCopy={displayCopy}
          sceneCopyActionDisabled={sceneCopyActionDisabled}
          step={step}
          wish={wish}
          successMessage={successMessage}
          divination={divination}
          divinationLoading={divinationLoading}
          divinationError={divinationError}
          showMeritModal={showMeritModal}
          onWishChange={setWish}
          onHotspotClick={handleHotspotClick}
          onFillDefaultWish={handleFillDefaultWish}
          onWishSubmit={handleWishSubmit}
          onRevelation={handleRevelation}
          onMeritClick={handleMeritClick}
          onCloseMeritModal={() => setShowMeritModal(false)}
          onMeritConfirm={resetExperience}
          onOpenShare={() => setShareOpen(true)}
        />
        {divination && (
          <ShareCard
            open={shareOpen}
            onClose={() => setShareOpen(false)}
            scene={scene}
            revelation={divination}
            name={shareUserName}
            onNameChange={setShareUserName}
          />
        )}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 0,
            width: '100%',
            height: '28%',
            pointerEvents: 'none',
            zIndex: 30,
          }}
        >
          <FloatingWishes wishes={floatingWishes} />
        </div>
      </div>
    </div>
  );
}

export default App;
