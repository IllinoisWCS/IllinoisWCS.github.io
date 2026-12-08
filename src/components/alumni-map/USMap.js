import shapes from 'us-atlas/states-10m.json';
import {
  ComposableMap,
  Geographies,
  Geography,
  Annotation,
  Marker,
} from 'react-simple-maps';
import styles from '@/styles/pages/AlumniMap.module.css';
import ALUMNI_MAP_TYPES from '@/data/alumniMapTypes';

const STATE_ABBREVIATIONS = {
  Alabama: 'AL',
  Alaska: 'AK',
  Arizona: 'AZ',
  Arkansas: 'AR',
  California: 'CA',
  Colorado: 'CO',
  Connecticut: 'CT',
  Delaware: 'DE',
  'District of Columbia': 'DC',
  Florida: 'FL',
  Georgia: 'GA',
  Hawaii: 'HI',
  Idaho: 'ID',
  Illinois: 'IL',
  Indiana: 'IN',
  Iowa: 'IA',
  Kansas: 'KS',
  Kentucky: 'KY',
  Louisiana: 'LA',
  Maine: 'ME',
  Maryland: 'MD',
  Massachusetts: 'MA',
  Michigan: 'MI',
  Minnesota: 'MN',
  Mississippi: 'MS',
  Missouri: 'MO',
  Montana: 'MT',
  Nebraska: 'NE',
  Nevada: 'NV',
  'New Hampshire': 'NH',
  'New Jersey': 'NJ',
  'New Mexico': 'NM',
  'New York': 'NY',
  'North Carolina': 'NC',
  'North Dakota': 'ND',
  Ohio: 'OH',
  Oklahoma: 'OK',
  Oregon: 'OR',
  Pennsylvania: 'PA',
  'Rhode Island': 'RI',
  'South Carolina': 'SC',
  'South Dakota': 'SD',
  Tennessee: 'TN',
  Texas: 'TX',
  Utah: 'UT',
  Vermont: 'VT',
  Virginia: 'VA',
  Washington: 'WA',
  'West Virginia': 'WV',
  Wisconsin: 'WI',
  Wyoming: 'WY',
};
const ANNOTATIONS = {
  Vermont: { dx: 0, dy: -30 },
  'New Hampshire': { dx: 30, dy: -4 },
  Massachusetts: { dx: 40, dy: -2 },
  'Rhode Island': { dx: 40, dy: 8 },
  Connecticut: { dx: 36, dy: 18 },
  'New Jersey': { dx: 32, dy: 0 },
  Delaware: { dx: 40, dy: -2 },
  Maryland: { dx: 58, dy: 10 },
};
const SMALL_STATES = Object.keys(ANNOTATIONS);

const LABEL_NUDGES = {
  Florida: { dx: 20, dy: 18 },
  Michigan: { dx: 12, dy: 20 },
  Louisiana: { dx: -8, dy: -4 },
  Hawaii: { dx: -30, dy: 0 },
};

// 0 stories, 1-2 stories, 3+ stories
const getShade = (count) => {
  if (count >= 3) return 2;
  if (count >= 1) return 1;
  return 0;
};
// 'Internship' -> '#FFC077'
const typeColor = (type) =>
  ALUMNI_MAP_TYPES.find((t) => t.value === type)?.color ?? '#E46167';

// groups stories with the same City + State into one pin.
// Stories without coordinates are skipped (they still count for shading).
const groupByCity = (stories) => {
  const groups = {};
  stories.forEach((story) => {
    if (typeof story.lat !== 'number' || typeof story.long !== 'number') return;
    const key = `${story.city}, ${story.state}`;
    if (!groups[key]) {
      groups[key] = { key, coordinates: [story.long, story.lat], stories: [] };
    }
    groups[key].stories.push(story);
  });
  return Object.values(groups);
};

// where each pin sits inside a cluster, based on how many pins it has
const CLUSTER_OFFSETS = {
  1: [[0, 0]],
  2: [
    [-5, -2],
    [5, 2],
  ],
  3: [
    [3, -6],
    [-5, 0],
    [5, 4],
  ],
};

// one teardrop pin with its tip at (x, y)
function Pin({ color, x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        className={styles.pinShape}
        d="M0 0 C-3 -5 -9 -10 -9 -16 A9 9 0 0 1 9 -16 C9 -10 3 -5 0 0 Z"
        fill={color}
      />
      <circle cx="0" cy="-16" r="3.5" className={styles.pinHole} />
    </g>
  );
}
export default function USMap({ stories, onSelectCity }) {
  const countByState = {};
  stories.forEach((story) => {
    countByState[story.state] = (countByState[story.state] || 0) + 1;
  });
  return (
    <div className={styles.mapContainer}>
      <ComposableMap
        width={975}
        height={610}
        projection="geoAlbersUsa"
        projectionConfig={{ scale: 1200 }}
      >
        <Geographies
          geography={shapes}
          parseGeographies={(features) =>
            features.filter((f) => STATE_ABBREVIATIONS[f.properties.name])
          }
        >
          {({ geographies, path, projection }) => (
            <>
              {geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  className={`${styles.state} ${
                    styles[
                      `shade${getShade(countByState[geo.properties.name] || 0)}`
                    ]
                  }`}
                />
              ))}

              {geographies
                .map((geo) => ({
                  name: geo.properties.name,
                  center: path.centroid(geo),
                }))
                .filter(({ name }) => name !== 'District of Columbia')
                .map(({ name, center: [x, y] }) => {
                  if (SMALL_STATES.includes(name)) {
                    return (
                      <Annotation
                        key={name}
                        subject={projection.invert([x, y])}
                        dx={ANNOTATIONS[name].dx}
                        dy={ANNOTATIONS[name].dy}
                        connectorProps={{ stroke: '#d9565f', strokeWidth: 1 }}
                      >
                        <text
                          x={name === 'Vermont' ? 0 : 4}
                          y={name === 'Vermont' ? -8 : 0}
                          textAnchor={name === 'Vermont' ? 'middle' : 'start'}
                          dominantBaseline="central"
                          className={styles.label}
                        >
                          {STATE_ABBREVIATIONS[name]}
                        </text>
                      </Annotation>
                    );
                  }
                  return (
                    <text
                      key={name}
                      x={x + (LABEL_NUDGES[name]?.dx ?? 0)}
                      y={y + (LABEL_NUDGES[name]?.dy ?? 0)}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={styles.label}
                    >
                      {STATE_ABBREVIATIONS[name]}
                    </text>
                  );
                })}
            </>
          )}
        </Geographies>
        {groupByCity(stories).map((group) => {
          const count = group.stories.length;
          const shown = group.stories.slice(0, 3);
          const offsets = CLUSTER_OFFSETS[shown.length];
          const open = () => onSelectCity(group.stories);

          return (
            <Marker
              key={group.key}
              coordinates={group.coordinates}
              className={styles.marker}
              onClick={open}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  open();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`${group.key}: ${count} ${
                count === 1 ? 'story' : 'stories'
              }`}
            >
              {count > 1 && (
                <circle cx="0" cy="-12" r="22" className={styles.clusterBg} />
              )}
              {shown.map(({ _id: id, type }, i) => (
                <Pin
                  key={id}
                  color={typeColor(type)}
                  x={offsets[i][0]}
                  y={offsets[i][1]}
                />
              ))}
              {count >= 4 && (
                <g transform="translate(16, -32)">
                  <circle r="9" className={styles.badge} />
                  <text
                    className={styles.badgeText}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {count}
                  </text>
                </g>
              )}
            </Marker>
          );
        })}
      </ComposableMap>
    </div>
  );
}
