import { useEffect, useState } from 'react';
import ComputerWindow from '../components/general/ComputerWindowComponent';
import styles from '@/styles/pages/AlumniMap.module.css';
import USMap from '../components/alumni-map/USMap.js';
import MapFilters from '../components/alumni-map/MapFilters';
import AddStoryButton from '../components/alumni-map/AddStoryButton';
import StoryCard from '../components/alumni-map/StoryCard';
import mockData from '@/data/alumniMapMock.json';

// grad years for the filter dropdown, oldest first
const GRAD_YEARS = [...new Set(mockData.map((story) => story.gradYear))].sort(
  (a, b) => a - b,
);

function AlumniMap() {
  // stories of the clicked city, or null when the popup is closed
  const [selectedStories, setSelectedStories] = useState(null);
  const closePopup = () => setSelectedStories(null);

  // while the popup is open: close it with Escape, and stop the page behind it from scrolling
  useEffect(() => {
    if (!selectedStories) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedStories(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    const { documentElement, body } = document;
    const previousHtmlOverflow = documentElement.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    documentElement.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      documentElement.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [selectedStories]);

  return (
    <div className={styles.main}>
      <ComputerWindow className={styles.title} showButtons={false}>
        <h2>WCS Alumni Impact Map</h2>
      </ComputerWindow>

      {/* filters don't change the pins yet: that's the next task */}
      <MapFilters gradYears={GRAD_YEARS} onChange={() => {}} />

      <USMap stories={mockData} onSelectCity={setSelectedStories} />

      <div className={styles.addStory}>
        <AddStoryButton />
      </div>

      {selectedStories && (
        <div className={styles.overlay}>
          <button
            type="button"
            className={styles.backdrop}
            onClick={closePopup}
            aria-label="Close stories"
            tabIndex={-1}
          />
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-label={`Stories from ${selectedStories[0].city}, ${selectedStories[0].state}`}
          >
            <StoryCard stories={selectedStories} onClose={closePopup} />
          </div>
        </div>
      )}
    </div>
  );
}

export default AlumniMap;
