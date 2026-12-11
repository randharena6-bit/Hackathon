import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { Brand } from '@/constants/brand';

type Shape = {
  paths: readonly string[];
  circles?: readonly (readonly [number, number, number])[];
  rects?: readonly (readonly [number, number, number, number, number])[];
  ellipses?: readonly (readonly [number, number, number, number])[];
};

// Pictogrammes au trait (dessins inspirés de Lucide, licence ISC).
const ICONS = {
  phone: { paths: ['M12 18h.01'], rects: [[5, 2, 14, 20, 2]] },
  user: { paths: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'], circles: [[12, 7, 4]] },
  users: {
    paths: [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M22 21v-2a4 4 0 0 0-3-3.87',
      'M16 3.13a4 4 0 0 1 0 7.75',
    ],
    circles: [[9, 7, 4]],
  },
  lock: { paths: ['M7 11V7a5 5 0 0 1 10 0v4'], rects: [[3, 11, 18, 11, 2]] },
  check: { paths: ['M20 6 9 17l-5-5'] },
  arrowRight: { paths: ['M5 12h14', 'm12 5 7 7-7 7'] },
  chevronLeft: { paths: ['m15 18-6-6 6-6'] },
  chevronRight: { paths: ['m9 18 6-6-6-6'] },
  chevronDown: { paths: ['m6 9 6 6 6-6'] },
  shield: {
    paths: [
      'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z',
    ],
  },
  mapPin: {
    paths: [
      'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
    ],
    circles: [[12, 10, 3]],
  },
  ruler: {
    paths: [
      'M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z',
      'm14.5 12.5 2-2',
      'm11.5 9.5 2-2',
      'm8.5 6.5 2-2',
      'm17.5 15.5 2-2',
    ],
  },
  eye: {
    paths: ['M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0'],
    circles: [[12, 12, 3]],
  },
  eyeOff: {
    paths: [
      'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49',
      'M14.084 14.158a3 3 0 0 1-4.242-4.242',
      'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143',
      'm2 2 20 20',
    ],
  },
  fingerprint: {
    paths: [
      'M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4',
      'M14 13.12c0 2.38 0 6.38-1 8.88',
      'M17.29 21.02c.12-.6.43-2.3.5-3.02',
      'M2 12a10 10 0 0 1 18-6',
      'M2 16h.01',
      'M21.8 16c.2-2 .131-5.354 0-6',
      'M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2',
      'M8.65 22c.21-.66.45-1.32.57-2',
      'M9 6.8a6 6 0 0 1 9 5.2v2',
    ],
  },
  sprout: {
    paths: [
      'M7 20h10',
      'M10 20c5.5-2.5.8-6.4 3-10',
      'M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z',
      'M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z',
    ],
  },
  heart: {
    paths: [
      'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
      'M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27',
    ],
  },
  heartSimple: {
    paths: [
      'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
    ],
  },
  wallet: {
    paths: [
      'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1',
      'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
    ],
  },
  home: {
    paths: [
      'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8',
      'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    ],
  },
  card: { paths: ['M2 10h20', 'M6 15h4'], rects: [[2, 5, 20, 14, 2]] },
  help: { paths: ['M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'], circles: [[12, 12, 10]] },
  bell: {
    paths: [
      'M10.268 21a2 2 0 0 0 3.464 0',
      'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326',
    ],
  },
  cloudRain: {
    paths: ['M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242', 'M16 14v6', 'M8 14v6', 'M12 16v6'],
  },
  database: {
    paths: ['M3 5V19A9 3 0 0 0 21 19V5', 'M3 12A9 3 0 0 0 21 12'],
    ellipses: [[12, 5, 9, 3]],
  },
  clock: { paths: ['M12 6v6l4 2'], circles: [[12, 12, 10]] },
  phoneCall: {
    paths: [
      'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
    ],
  },
  message: { paths: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'] },
  plus: { paths: ['M5 12h14', 'M12 5v14'] },
  minus: { paths: ['M5 12h14'] },
  close: { paths: ['M18 6 6 18', 'm6 6 12 12'] },
  camera: {
    paths: ['M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'],
    circles: [[12, 13, 3]],
  },
  receipt: {
    paths: [
      'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z',
      'M14 2v4a2 2 0 0 0 2 2h4',
      'M10 9H8',
      'M16 13H8',
      'M16 17H8',
    ],
  },
  calendar: { paths: ['M16 2v4', 'M8 2v4', 'M3 10h18'], rects: [[3, 4, 18, 18, 2]] },
  info: { paths: ['M12 16v-4', 'M12 8h.01'], circles: [[12, 12, 10]] },
  alert: {
    paths: [
      'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3',
      'M12 9v4',
      'M12 17h.01',
    ],
  },
  checkCircle: { paths: ['m9 12 2 2 4-4'], circles: [[12, 12, 10]] },
  logOut: { paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'] },
  sun: {
    paths: [
      'M12 2v2',
      'M12 20v2',
      'm4.93 4.93 1.41 1.41',
      'm17.66 17.66 1.41 1.41',
      'M2 12h2',
      'M20 12h2',
      'm6.34 17.66-1.41 1.41',
      'm19.07 4.93-1.41 1.41',
    ],
    circles: [[12, 12, 4]],
  },
  refresh: {
    paths: [
      'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8',
      'M21 3v5h-5',
      'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16',
      'M8 16H3v5',
    ],
  },
  share: {
    paths: ['M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8', 'm16 6-4-4-4 4', 'M12 2v13'],
  },
  stethoscope: {
    paths: [
      'M11 2v2',
      'M5 2v2',
      'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1',
      'M8 15a6 6 0 0 0 12 0v-3',
    ],
    circles: [[20, 10, 2]],
  },
  pill: { paths: ['m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z', 'm8.5 8.5 7 7'] },
  bed: { paths: ['M2 4v16', 'M2 8h18a2 2 0 0 1 2 2v10', 'M2 17h20', 'M6 8v9'] },
  baby: {
    paths: [
      'M9 12h.01',
      'M15 12h.01',
      'M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5',
      'M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1',
    ],
  },
  trendingUp: { paths: ['M16 7h6v6', 'm22 7-8.5 8.5-5-5L2 17'] },
} as const satisfies Record<string, Shape>;

export type IconName = keyof typeof ICONS;

type IconProps = { name: IconName; size?: number; color?: string; strokeWidth?: number };

export function Icon({ name, size = 22, color = Brand.muted, strokeWidth = 2 }: IconProps) {
  const shape: Shape = ICONS[name];
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round">
      {shape.rects?.map(([x, y, w, h, rx]) => (
        <Rect key={`r${x}${y}`} x={x} y={y} width={w} height={h} rx={rx} />
      ))}
      {shape.circles?.map(([cx, cy, r]) => (
        <Circle key={`c${cx}${cy}`} cx={cx} cy={cy} r={r} />
      ))}
      {shape.ellipses?.map(([cx, cy, rx, ry]) => (
        <Ellipse key={`e${cx}${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} />
      ))}
      {shape.paths.map((d) => (
        <Path key={d} d={d} />
      ))}
    </Svg>
  );
}

/** Logo Ma-Hery : bouclier blanc et pousse de riz sur carré vert arrondi. */
export function BrandLogo({ size = 56 }: { size?: number }) {
  const gradientId = `logoBg-${useId().replace(/:/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 56 56">
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#2ed35a" />
          <Stop offset="1" stopColor={Brand.green} />
        </LinearGradient>
      </Defs>
      <Rect width={56} height={56} rx={14} fill={`url(#${gradientId})`} />
      <Path
        d="M40 30c0 7.5-5.2 11.2-11.5 13.4a1.5 1.5 0 0 1-1 0C21.2 41.2 16 37.5 16 30V19.5a1.5 1.5 0 0 1 1.5-1.5c3 0 6.7-1.8 9.4-4.1a1.7 1.7 0 0 1 2.2 0c2.7 2.3 6.4 4.1 9.4 4.1a1.5 1.5 0 0 1 1.5 1.5z"
        fill="none"
        stroke="#fff"
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <Path d="M28 37V23" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
      <Path
        d="M28 31c-2.8 0-4.6-1.8-5-4.6 2.8 0 4.6 1.8 5 4.6zM28 27.5c2.8 0 4.6-1.8 5-4.6-2.8 0-4.6 1.8-5 4.6z"
        fill="#fff"
      />
    </Svg>
  );
}
