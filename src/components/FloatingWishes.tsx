import { useMemo } from 'react';

const MAX_VISIBLE = 2;
const MAX_CHARS = 18;
const FALLBACK_TEXT = '某个心愿';

const PHONE_RE =
  /(?:\+?86[-\s]?)?1[3-9]\d{9}|(?:\d{3,4}[-\s]?){2,3}\d{3,4}/;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const ID_CARD_RE =
  /\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b|\b\d{15}\b|\b\d{17}[\dXx]\b/;

function containsSensitiveInfo(text: string): boolean {
  return PHONE_RE.test(text) || EMAIL_RE.test(text) || ID_CARD_RE.test(text);
}

function formatWish(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return FALLBACK_TEXT;
  if (containsSensitiveInfo(trimmed)) return FALLBACK_TEXT;
  return trimmed.length > MAX_CHARS ? `${trimmed.slice(0, MAX_CHARS)}…` : trimmed;
}

interface FloatingWishesProps {
  wishes: string[];
}

function FloatingWishes({ wishes }: FloatingWishesProps) {
  const visible = useMemo(
    () =>
      wishes
        .filter((w) => w.trim().length > 0)
        .slice(-MAX_VISIBLE)
        .map(formatWish),
    [wishes],
  );

  if (visible.length === 0) return null;

  return (
    <div className="floating-wishes" aria-hidden="true">
      {visible.map((text, index) => (
        <span
          key={`${text}-${index}`}
          className="floating-wishes__item"
          style={{ animationDelay: `${index * 2.4}s`, top: `${14 + index * 12}%` }}
        >
          {text}
        </span>
      ))}
      <style>{`
        .floating-wishes {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
          z-index: 2;
        }

        .floating-wishes__item {
          position: absolute;
          left: 100%;
          white-space: nowrap;
          padding: 6px 14px;
          font-size: 0.78rem;
          letter-spacing: 0.08em;
          color: rgba(255, 236, 180, 0.92);
          background: linear-gradient(
            90deg,
            rgba(232, 200, 74, 0.08) 0%,
            rgba(232, 200, 74, 0.28) 50%,
            rgba(232, 200, 74, 0.08) 100%
          );
          border: 1px solid rgba(232, 200, 74, 0.45);
          border-radius: 999px;
          text-shadow:
            0 0 8px rgba(232, 200, 74, 0.6),
            0 1px 3px rgba(0, 0, 0, 0.45);
          box-shadow: 0 2px 12px rgba(201, 162, 39, 0.2);
          backdrop-filter: blur(2px);
          animation: floatingWishDrift 14s linear infinite;
        }

        @keyframes floatingWishDrift {
          0% {
            transform: translateX(0) translateY(0);
            opacity: 0;
          }
          8% {
            opacity: 0.85;
          }
          85% {
            opacity: 0.75;
          }
          100% {
            transform: translateX(calc(-100vw - 120%)) translateY(-6px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

export { FloatingWishes };
export default FloatingWishes;
