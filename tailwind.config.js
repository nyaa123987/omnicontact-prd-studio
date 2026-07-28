/**
 * BRAND TOKENS — READ BEFORE SHIPPING
 * ------------------------------------------------------------------
 * These colors/fonts are Claude's best-effort visual approximation of
 * omnicontact.biz, not values read directly from their stylesheet.
 * To make them exact: inspect the real site in devtools and replace
 * the hex values + font names below. Every component references these
 * tokens, so this one file re-skins the whole app.
 * ------------------------------------------------------------------
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        omni: {
          navy: '#14213D',
          blue: '#2563EB',      // logo + avatar accent — read directly off the provided mockup
          teal: '#17A2A0',
          coral: '#FEC935',     // still an approximation — used for CTA buttons not shown in the mockup
          bg: '#EEF1F6',        // page background behind the cards — read off the mockup
          line: '#E2E6ED',
          sidebar: '#FFFFFF'    // sidebar is white in the mockup, not navy
        }
      },
      fontFamily: {
        display: ['Poppins', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
