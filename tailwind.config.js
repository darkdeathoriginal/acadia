const plugin = require("tailwindcss/plugin");

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Values live in app/globals.css, usage rules in DESIGN.md.
      colors: {
        paper: token("paper"),
        raised: token("raised"),
        sunken: token("sunken"),
        rule: token("rule"),
        edge: token("edge"),
        ink: {
          DEFAULT: token("ink"),
          2: token("ink-2"),
          3: token("ink-3"),
        },
        pen: token("pen"),
        marker: token("marker"),
        "on-pen": token("on-pen"),
        "on-marker": token("on-marker"),
        redpen: { DEFAULT: token("redpen"), wash: token("redpen-wash") },
      },
      fontFamily: {
        sans: ["var(--font-anek)", "system-ui", "sans-serif"],
      },
      fontSize: {
        figure: ["2.75rem", { lineHeight: "2.5rem", fontWeight: "700" }],
        title: ["1.75rem", { lineHeight: "2rem", fontWeight: "700" }],
        heading: ["1.1875rem", { lineHeight: "1.5rem", fontWeight: "600" }],
        body: ["1rem", { lineHeight: "1.5rem" }],
        small: ["0.875rem", { lineHeight: "1.25rem" }],
      },
      borderRadius: {
        control: "6px",
        panel: "12px",
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      // Anek Latin's width axis: condensed for figures and titles.
      addUtilities({
        ".font-condensed": { "font-stretch": "75%" },
        ".font-narrow": { "font-stretch": "87.5%" },
      });
    }),
  ],
};
