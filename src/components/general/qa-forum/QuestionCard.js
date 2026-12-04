import styles from '@/styles/components/QuestionCard.module.css';

export const PLACEHOLDER_META = {
  tags: ['general'],
  likes: 0,
  dateLabel: '14d ago',
  answerStamp: 'Thu 6:15pm',
};

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  'aria-hidden': true,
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

export default function QuestionCard({ question, index, onOpen }) {
  const { tags, likes, timestamp } = getQuestionMeta(question);
  const dateLabel =
    (timestamp && timeAgo(timestamp)) || PLACEHOLDER_META.dateLabel;

  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onOpen(question.QuestionID)}
    >
      {/* Figma alternates pink / blue badges; it's decoration, not data */}
      <span
        className={`${styles.badge} ${index % 2 === 0 ? styles.badgePink : styles.badgeBlue}`}
        aria-hidden="true"
      >
        ?
      </span>
      <span className={styles.title}>{question.Content}</span>
      <span className={styles.tags}>
        {tags.map((tag) => (
          <span key={tag} className={styles.tag} style={getTagStyle(tag)}>
            {tag}
          </span>
        ))}
      </span>
      <span className={styles.date}>{dateLabel}</span>
      <span className={styles.likes}>
        <ThumbsUpIcon width={24} height={24} />
        {likes}
      </span>
    </button>
  );
}
