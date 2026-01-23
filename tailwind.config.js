export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        'finance-primary': '#0f172a',    // slate-900 (Deep Dark)
        'finance-secondary': '#1e3a8a',  // blue-900 (Dark Blue)
        'finance-accent': '#38bdf8',     // sky-400 (Bright Accent for contrast)
        'finance-dark': '#020617',       // slate-950 (Almost Black)
        'finance-light': '#1e293b'       // slate-800 (Card Backgrounds)
      }
    }
  },
  plugins: []
}