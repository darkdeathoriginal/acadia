// node render.mjs                     the whole film, to acadia.mp4
// node render.mjs --stills 1.5 9 16   dist/still-*.png, to check a few moments
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { DURATION, FPS } from "./src/motion.js";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "dist");
mkdirSync(dist, { recursive: true });
const args = process.argv.slice(2);

const browser = await chromium.launch();
async function open() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => { console.error(e); process.exit(1); });
  page.on("console", (m) => m.type() === "error" && console.error(m.text()));
  await page.goto(pathToFileURL(join(dist, "index.html")) + "?still");
  await page.evaluate(() => window.ready);
  const cdp = await page.context().newCDPSession(page);
  return async (t) => {
    await page.evaluate((t) => window.seek(t), t);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
    return Buffer.from(data, "base64");
  };
}

if (args[0] === "--stills") {
  const shoot = await open();
  for (const t of args.slice(1).map(Number))
    writeFileSync(join(dist, `still-${t.toFixed(2).padStart(5, "0")}.png`), await shoot(t));
} else {
  const total = DURATION * FPS;
  const workers = Math.min(cpus().length, 6);
  const size = Math.ceil(total / workers);
  let done = 0;
  const parts = await Promise.all(
    Array.from({ length: workers }, async (_, w) => {
      const file = join(dist, `part-${w}.mp4`);
      const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "png", "-r", FPS, "-i", "-",
        // A little grain keeps the night sky from banding
        "-vf", "noise=c0s=3:c0f=t+u,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-threads", "2",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", file].map(String), { stdio: ["pipe", "inherit", "inherit"] });
      const closed = new Promise((r) => ff.on("close", r));
      const shoot = await open();
      for (let f = w * size; f < Math.min(total, (w + 1) * size); f++) {
        if (!ff.stdin.write(await shoot(f / FPS))) await new Promise((r) => ff.stdin.once("drain", r));
        if (++done % 300 === 0) console.log(`${done}/${total}`);
      }
      ff.stdin.end();
      await closed;
      return file;
    }),
  );
  writeFileSync(join(dist, "parts.txt"), parts.map((p) => `file '${p}'`).join("\n"));
  const sound = join(dist, "soundtrack.wav");
  // Each part starts on a keyframe, so they join without encoding again
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(dist, "parts.txt"),
    ...(existsSync(sound) ? ["-i", sound, "-c:a", "aac", "-b:a", "256k"] : []),
    "-c:v", "copy", "-t", String(DURATION), "-movflags", "+faststart", join(here, "acadia.mp4")], { stdio: "inherit" });
  console.log("acadia.mp4");
}
await browser.close();
