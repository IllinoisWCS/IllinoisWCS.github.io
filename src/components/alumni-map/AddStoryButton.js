import Image from 'next/image';
import styles from '@/styles/components/AddStoryButton.module.css';

const STORY_FORM_URL =
  'https://possible-surf-e96.notion.site/406e552db9f280fc8b2edf24db49f7f3?pvs=105';

// A real link (not a button + window.open) so people can right-click,
// middle-click, or see the URL on hover.
export default function AddStoryButton() {
  return (
    <div className={styles.container}>
      <a
        className={styles.button}
        href={STORY_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <h3 className={styles.label}>
          Add Your Story
          <Image
            className={styles.icon}
            src="/assets/design-vectors/externallink.svg"
            alt=""
            width="20"
            height="20"
          />
        </h3>
      </a>
    </div>
  );
}
