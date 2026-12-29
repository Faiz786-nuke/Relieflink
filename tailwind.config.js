const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** Colours are semantic. Values for light and dark live in src/index.css. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      canvas: token('canvas'),
      surface: token('surface'),
      sunk: token('sunk'),
      ink: token('ink'),
      muted: token('muted'),
      line: { DEFAULT: token('line'), strong: token('line-strong') },
      brand: { DEFAULT: token('brand'), hover: token('brand-hover'), soft: token('brand-soft'), on: token('on-brand') },
      tarp: { DEFAULT: token('tarp'), deep: token('tarp-deep'), on: token('on-tarp'), muted: token('tarp-muted') },
      water: token('water'),
      series: token('series'),
      flare: { DEFAULT: token('flare'), hover: token('flare-hover'), soft: token('flare-soft'), on: token('on-flare') },
      ok: { DEFAULT: token('ok'), soft: token('ok-soft') },
      warn: { DEFAULT: token('warn'), soft: token('warn-soft') },
      danger: { DEFAULT: token('danger'), soft: token('danger-soft') },
    },
    fontFamily: {
      sans: ['"Public Sans Variable"', 'system-ui', 'sans-serif'],
      display: ['"Barlow Semi Condensed"', '"Arial Narrow"', 'sans-serif'],
    },
    extend: {
      borderRadius: { control: '6px', card: '10px' },
      maxWidth: { page: '76rem', prose: '42rem' },
      boxShadow: { panel: '0 18px 50px -12px rgb(6 20 34 / 0.35)' },
      transitionDuration: { DEFAULT: '150ms' },
    },
  },
  plugins: [],
};
