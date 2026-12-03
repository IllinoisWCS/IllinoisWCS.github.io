import Image from 'next/image';
import ALUMNI_MAP_TYPES from '@/data/alumniMapTypes';
import styles from '@/styles/components/StoryCard.module.css';

const DEFAULT_AVATAR = '/assets/img/alumni-map/default-avatar.svg';

// 'Internship' -> '#FFC077'
const typeColor = (type) =>
  ALUMNI_MAP_TYPES.find((t) => t.value === type)?.color;

export default function StoryCard({ stories, onClose }) {
  return (
    <div className={styles.card}>
      <button
        type="button"
        className={styles.close}
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      <div className={styles.list}>
        {stories.map(({ _id: id, ...story }) => (
          <article key={id} className={styles.story}>
            <div className={styles.left}>
              <h3 className={styles.name}>{story.name}</h3>
              <p className={styles.job}>
                {story.company}, {story.jobTitle}
              </p>
              <img
                className={styles.headshot}
                src={story.headshotUrl || DEFAULT_AVATAR}
                alt={`Headshot of ${story.name}`}
              />
            </div>

            <div className={styles.right}>
              <div className={styles.tags}>
                <span
                  className={styles.tag}
                  style={{ backgroundColor: typeColor(story.type) }}
                >
                  {story.type}
                </span>
                <span className={`${styles.tag} ${styles.year}`}>
                  {`’${String(story.gradYear).slice(-2)}`}
                </span>
              </div>

              <p className={styles.storyText}>{story.story}</p>

              <p className={styles.location}>
                <svg
                  className={styles.pin}
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
                {`${story.city}, ${story.state}`}
              </p>

              {story.linkedinUrl && (
                <a
                  className={styles.connect}
                  href={story.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Connect
                  <Image
                    className={styles.linkedinIcon}
                    src="/assets/design-vectors/linkedin.svg"
                    alt=""
                    width="20"
                    height="20"
                  />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
