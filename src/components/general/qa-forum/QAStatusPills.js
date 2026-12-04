import styles from '@/styles/components/QAStatusPills.module.css';

export default function QAStatusPills({ answered, setAnswered }) {
  return (
    <div
      className={styles.pills}
      role="group"
      aria-label="Filter questions by status"
    >
      <button
        type="button"
        className={`${styles.pill} ${styles.answered}`}
        aria-pressed={answered}
        onClick={() => setAnswered(true)}
      >
        Answered
      </button>
      <button
        type="button"
        className={`${styles.pill} ${styles.unanswered}`}
        aria-pressed={!answered}
        onClick={() => setAnswered(false)}
      >
        Unanswered
      </button>
    </div>
  );
}
