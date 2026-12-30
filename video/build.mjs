// Bundles the film to dist/index.html, using the app's own components and tokens.
import { build } from "esbuild";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import tailwind from "tailwindcss";

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, "..");
const require = createRequire(import.meta.url);
mkdirSync(join(here, "dist"), { recursive: true });

await build({
  entryPoints: [join(here, "src/film.jsx")],
  outfile: join(here, "dist/film.js"),
  bundle: true,
  minify: true,
  jsx: "transform",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".png": "dataurl" },
  nodePaths: [join(here, "node_modules")], // for the app's components
  tsconfigRaw: { compilerOptions: { baseUrl: app, paths: { "@/*": ["*"] } } },
  alias: { "@": app },
  logLevel: "warning",
});

// Each act is in its own theme, so the two themes become classes here.
const globals = readFileSync(join(app, "app/globals.css"), "utf8")
  .replace(":root {", ".night {")
  .replace(':root[data-theme="light"] {', ".day {")
  .replace(/@apply bg-bg[^;]+;/, "@apply font-sans text-body antialiased;")
  .split("/* Swipeable pager")[0];
const config = require(join(app, "tailwind.config.js"));
const css = await postcss([
  tailwind({
    ...config,
    content: [join(here, "src/*.{jsx,js}"), join(app, "components/**/*.tsx")],
  }),
]).process(globals, { from: undefined });

const fonts = ["display", "text"]
  .map((n) => {
    const file = join(here, `node_modules/@fontsource-variable/red-hat-${n}/files/red-hat-${n}-latin-wght-normal.woff2`);
    const name = n === "display" ? "Display" : "Text";
    return `@font-face{font-family:"Red Hat ${name} Variable";font-weight:300 900;src:url(data:font/woff2;base64,${readFileSync(file, "base64")})}`;
  })
  .join("\n");

writeFileSync(
  join(here, "dist/index.html"),
  `<!doctype html><meta charset="utf-8"><title>Acadia film</title><style>
${fonts}
${css.css}
:root{--font-display:"Red Hat Display Variable";--font-text:"Red Hat Text Variable"}
body{margin:0;background:#070a26;overflow:hidden}
/* Every frame is drawn from the clock, so nothing may animate by itself */
*,*::before,*::after{transition:none!important;animation:none!important}
</style><div id="film"></div><script src="film.js"></script>`,
);
console.log("dist/index.html");
