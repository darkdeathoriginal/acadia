const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Touch screens would otherwise keep the hover state after a tap
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      // Values live in app/globals.css, usage rules in DESIGN.md.
      colors: {
        bg: token("bg"),
        card: token("card"),
        well: token("well"),
        line: token("line"),
        fg: { DEFAULT: token("fg"), 2: token("fg-2"), 3: token("fg-3") },
        accent: token("accent"),
        "on-accent": token("on-accent"),
        sun: token("sun"),
        glow: token("glow"),
        mint: token("mint"),
        heather: token("heather"),
        rose: token("rose"),
        teal: token("teal"),
      },
      fontFamily: {
        sans: ["var(--font-text)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      fontSize: {
        hero: [
          "4rem",
          { lineHeight: "1", letterSpacing: "-0.04em", fontWeight: "800" },
        ],
        title: [
          "1.75rem",
          { lineHeight: "2rem", letterSpacing: "-0.02em", fontWeight: "800" },
        ],
        heading: [
          "1.125rem",
          { lineHeight: "1.4rem", letterSpacing: "-0.01em", fontWeight: "700" },
        ],
        body: ["1rem", { lineHeight: "1.5rem" }],
        small: ["0.875rem", { lineHeight: "1.25rem" }],
        tiny: ["0.75rem", { lineHeight: "1rem", fontWeight: "600" }],
      },
      opacity: { 15: "0.15" },
      borderRadius: { control: "14px", card: "24px", sheet: "32px" },
      boxShadow: { card: "var(--shadow-card)", float: "var(--shadow-float)" },
    },
  },
  plugins: [],
};
