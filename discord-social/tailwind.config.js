/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0E0F1A",       // arka plan
        panel: "#171826",     // kart/panel
        panel2: "#1F2133",    // hover/ikincil panel
        line: "#2A2C42",      // ayraç
        blurple: "#5865F2",   // Discord vurgu
        blurple2: "#828CFF",
        signal: "#43D9AD",    // canlı/okundu göstergesi
        ember: "#F2617A",     // uyarı/kalp
        mist: "#9AA0C3",      // ikincil metin
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
