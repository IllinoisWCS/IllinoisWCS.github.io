import styles from '@/styles/components/QAPostBox.module.css';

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

export default function QAPostBox({
  value,
  onChange,
  onBlur,
  onSubmit,
  disabled,
  isLoading,
  recommendations,
  onSelectRecommendation,
}) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.box}>
        <textarea
          className={styles.textarea}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder="Have a question? Post your thoughts here..."
          aria-label="Your question"
          rows={2}
        />
        <button
          type="button"
          className={styles.send}
          onClick={onSubmit}
          disabled={disabled}
          aria-label="Post question"
          aria-busy={isLoading}
        >
          {isLoading ? (
            <span className={styles.spinner} />
          ) : (
            <SendIcon width={35} height={35} />
          )}
        </button>
      </div>

      {recommendations.length > 0 && (
        <div className={styles.dropdown}>
          {recommendations.map((recommendation, index) => (
            <button
              key={index}
              type="button"
              className={styles.dropdownQuestion}
              onClick={() => onSelectRecommendation(recommendation)}
            >
              {recommendation}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
