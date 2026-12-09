/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        jira: {
          canvas: "#1D2125",
          recessed: "#161A1D",
          surface: "#22272B",
          surfaceHover: "#282E33",
          border: "#2C333A",
          borderCard: "#38414A",
          accent: "#579DFF",
          accentHover: "#85B8FF",
          activeTint: "#1C2B41",
          textPrimary: "#B6C2CF",
          textHeading: "#DEE4EA",
          textMuted: "#8C9BAB",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "Roboto", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        "jira-card": "0 1px 1px rgba(9, 10, 12, 0.5), 0 0 1px rgba(9, 10, 12, 0.4)",
        "jira-card-hover": "0 4px 12px rgba(0, 0, 0, 0.45), 0 0 0 1px #454F59",
        "jira-modal": "0 20px 50px rgba(0, 0, 0, 0.65), 0 0 0 1px #38414A",
      },
    },
  },
  plugins: [],
};
