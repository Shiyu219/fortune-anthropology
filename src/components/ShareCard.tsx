import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import type { Scene } from '../data/scenes';
import type { DivinationResult } from '../utils/divination';
import { YaoChart } from './YaoChart';
import styles from './ShareCard.module.css';

function toSafeFileName(name: string): string {
  const trimmed = name.trim() || '有缘人';
  const safe = trimmed.replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 20);
  return safe || '有缘人';
}

/** 场景解释摘要：约 90～120 字 */
export function getShortExplanation(text: string, maxLen = 110): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen)}……`;
}

interface ShareCardProps {
  open: boolean;
  onClose: () => void;
  name: string;
  onNameChange: (value: string) => void;
  scene: Scene;
  revelation: DivinationResult;
}

export function ShareCard({
  open,
  onClose,
  name,
  onNameChange,
  scene,
  revelation,
}: ShareCardProps) {
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  if (!open) return null;

  const displayName = name.trim() || '有缘人';
  const shortExplanation = getShortExplanation(scene.explanation, 58);

  const handleDownload = async () => {
    const el = shareCardRef.current;
    if (!el || downloading) return;

    setDownloading(true);
    setDownloadError('');

    try {
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
        width: el.scrollWidth,
        height: el.scrollHeight,
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
        scrollX: 0,
        scrollY: 0,
      });

      const safeName = toSafeFileName(name);
      const link = document.createElement('a');
      link.download = `${safeName}-今日求财签.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('[frontend] 分享卡片生成失败', err);
      setDownloadError('图片生成失败，请稍后再试。');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="分享求财签">
      <div className={styles.panel}>
        <button type="button" className={styles.closeBtn} onClick={onClose}>
          关闭
        </button>

        <input
          type="text"
          className={styles.nameField}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="输入你的名字（用于文件名与卡片标题）"
          maxLength={20}
        />
        <p className={styles.nameHint}>名字仅用于生成分享图</p>

        <div className={styles.previewWrap}>
          <div className={styles.previewScale}>
            <div
              ref={shareCardRef}
              className={`${styles.shareCardContent} share-card-content`}
            >
              <img
                className={styles.bgImage}
                src={scene.image}
                alt=""
                crossOrigin="anonymous"
              />
              <div className={styles.bgShade} aria-hidden="true" />

              <div className={styles.inner}>
                <p className={styles.brand}>财来运转</p>
                <h2 className={styles.userTitle}>{displayName} 今日求财签</h2>
                <h3 className={styles.sceneHeading}>{scene.title}</h3>

                <div className={styles.sceneImageWrap}>
                  <img
                    className={styles.sceneImage}
                    src={scene.image}
                    alt=""
                    crossOrigin="anonymous"
                  />
                  <div className={styles.sceneBottomGradient} aria-hidden="true" />
                  <div className={styles.sceneTextFrosted}>
                    <span className={styles.sceneImageLabel}>
                      本次求财现场 · {scene.title}
                    </span>
                    <h4 className={styles.sceneFrostedTitle}></h4>
                    <p className={styles.explanationText}>{shortExplanation}</p>
                  </div>
                </div>

                <h4 className={styles.guaName}>{revelation.guaName}</h4>

                <div className={styles.yaoWrap}>
                  <YaoChart lines={revelation.lines} />
                </div>

                <section className={styles.section}>
                  <h4 className={styles.sectionTitle}>签文</h4>
                  <p className={styles.sectionText}>{revelation.qianWen}</p>
                </section>

                <section className={styles.section}>
                  <h4 className={styles.sectionTitle}>财神建议</h4>
                  <p className={styles.sectionText}>{revelation.caishenAdvice}</p>
                </section>

                <section className={styles.section}>
                  <h4 className={styles.sectionTitle}>今日行动</h4>
                  <p className={styles.sectionTextHighlight}>{revelation.actionAdvice}</p>
                </section>

                <p className={styles.footer}>
                  民俗文化互动体验｜不构成投资理财建议
                </p>
              </div>
            </div>
          </div>
        </div>

        {downloadError && (
          <p className={styles.error} role="alert">
            {downloadError}
          </p>
        )}

        <button
          type="button"
          className={styles.downloadBtn}
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? '正在生成图片…' : '下载我的求财签'}
        </button>
      </div>
    </div>
  );
}
