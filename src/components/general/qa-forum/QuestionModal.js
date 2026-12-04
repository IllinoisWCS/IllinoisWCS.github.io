import { useEffect, useRef } from 'react';
import styles from '@/styles/components/QuestionModal.module.css';

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  'aria-hidden': true,
};

export function SearchIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
    </svg>
  );
}

export function SendIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4.01 6.03l7.51 3.22-7.52-1 .01-2.22m7.5 8.72L4 17.97v-2.22l7.51-1M2.01 3L2 10l15 2-15 2 .01 7L23 12 2.01 3z" />
    </svg>
  );
}

export function ThumbsUpIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M9 21h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2zM9 9l4.34-4.34L12 10h9v2l-3 7H9V9zM1 9h4v12H1z" />
    </svg>
  );
}

// Everything the Figma cards need that /qas may not return yet.
// TODO(backend): delete each placeholder once the API returns the field.
// Field names (Tags, Likes, Timestamp) are guesses that follow the existing
// capitalised style (QuestionID, Content); rename to match the real response.
export const PLACEHOLDER_META = {
  tags: ['general'],
  likes: 0,
  dateLabel: '14d ago',
  answerStamp: 'Thu 6:15pm',
};

const TAG_STYLES = {
  'wcs events': {
    background: '#b0e8ff',
    borderColor: '#237da2',
    color: '#237da2',
  },
  general: { background: '#d0b0ff', borderColor: '#631bce', color: '#631bce' },
  resources: {
    background: '#fffeb0',
    borderColor: '#6b6909',
    color: '#6b6909',
  },
  interesting: {
    background: '#ffb0b0',
    borderColor: '#a22323',
    color: '#a22323',
  },
};
const DEFAULT_TAG_STYLE = {
  background: '#ffd2eb',
  borderColor: '#c85092',
  color: '#c85092',
};

export const getTagStyle = (tag) =>
  TAG_STYLES[String(tag).toLowerCase()] || DEFAULT_TAG_STYLE;

export function getQuestionMeta(question) {
  return {
    tags: question.Tags?.length ? question.Tags : PLACEHOLDER_META.tags,
    likes: question.Likes ?? PLACEHOLDER_META.likes,
    timestamp: question.Timestamp ?? null,
  };
}

// "14d ago", "1mo ago"... returns null if the timestamp is missing/invalid.
export function timeAgo(timestamp) {
  const then = new Date(timestamp).getTime();
  if (Number.isNaN(then)) return null;
  const days = Math.floor((Date.now() - then) / 86400000);
  if (days < 1) return 'today';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

// "Thu 6:15pm"
export function formatStamp(timestamp) {
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return null;
  const day = d.toLocaleDateString('en-US', { weekday: 'short' });
  const time = d
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    .replace(' ', '')
    .toLowerCase();
  return `${day} ${time}`;
}

export default function QuestionModal({
  question,
  answerText,
  netId,
  onAnswerTextChange,
  onNetIdChange,
  onSubmit,
  onClose,
  isLoading,
  disabled,
}) {
  const dialogRef = useRef(null);
  // keep the latest onClose without re-running the focus/scroll-lock effect
  // on every keystroke (that would steal focus from the textarea)
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  // One answer for now; the reply thread comes later.
  const answer = question.Answers?.[0];
  const answerStamp =
    (answer?.Timestamp && formatStamp(answer.Timestamp)) ||
    PLACEHOLDER_META.answerStamp;

  return (
    <div className={styles.backdrop}>
      {/* real button behind the dialog: click outside to close */}
      <button
        type="button"
        className={styles.backdropButton}
        onClick={onClose}
        aria-label="Close question"
        tabIndex={-1}
      />
      <div
        ref={dialogRef}
        className={styles.window}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qa-modal-title"
        tabIndex={-1}
      >
        <div className={styles.titleBar}>
          <button
            type="button"
            className={`${styles.dot} ${styles.dotClose}`}
            onClick={onClose}
            aria-label="Close question"
          />
          <span
            className={`${styles.dot} ${styles.dotMinimize}`}
            aria-hidden="true"
          />
          <span
            className={`${styles.dot} ${styles.dotMaximize}`}
            aria-hidden="true"
          />
        </div>

        <div className={styles.body}>
          <header className={styles.header}>
            <span className={styles.badge} aria-hidden="true">
              ?
            </span>
            <h2 id="qa-modal-title" className={styles.title}>
              {question.Content}
            </h2>
          </header>

          <ol className={styles.thread}>
            {answer ? (
              <li className={styles.item}>
                <span className={styles.node} aria-hidden="true" />
                <div className={styles.bubble}>
                  <p className={styles.bubbleText}>{answer.Content}</p>
                  <span className={styles.stamp}>{answerStamp}</span>
                </div>
              </li>
            ) : (
              <li className={styles.item}>
                <span className={styles.node} aria-hidden="true" />
                <p className={styles.empty}>No answers yet.</p>
              </li>
            )}

            <li className={styles.item}>
              <span className={styles.node} aria-hidden="true" />
              <form
                className={styles.form}
                onSubmit={(e) => {
                  e.preventDefault();
                  onSubmit();
                }}
              >
                <textarea
                  className={styles.textarea}
                  value={answerText}
                  onChange={(e) => onAnswerTextChange(e.target.value)}
                  placeholder="Got an answer? Contribute here.."
                  aria-label="Your answer"
                  rows={2}
                />
                <div className={styles.formActions}>
                  <input
                    type="text"
                    className={styles.netId}
                    value={netId}
                    onChange={(e) => onNetIdChange(e.target.value)}
                    placeholder="NetID"
                    aria-label="NetID"
                    autoComplete="off"
                  />
                  <button
                    type="submit"
                    className={styles.send}
                    disabled={disabled}
                    aria-label="Post answer"
                    aria-busy={isLoading}
                  >
                    {isLoading ? (
                      <span className={styles.spinner} />
                    ) : (
                      <SendIcon width={29} height={29} />
                    )}
                  </button>
                </div>
              </form>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
