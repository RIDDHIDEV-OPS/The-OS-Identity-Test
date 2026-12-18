import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [presetWind3({ preflight: false })],
  theme: {
    colors: {
      paper: 'var(--background)',
      ink: 'var(--foreground)',
      vermilion: 'var(--primary)',
      brick: 'var(--primary-deep)',
      card: 'var(--card)',
      secondary: 'var(--secondary)',
      muted: 'var(--muted)',
      espresso: 'var(--muted-foreground)',
      peach: 'var(--accent)',
      line: 'var(--border)',
    },
    fontFamily: {
      sans: 'var(--font-sans)',
      display: 'var(--font-display)',
      mono: 'var(--font-mono)',
    },
  },
  shortcuts: {
    eyebrow:
      'font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-vermilion',
  },
})
