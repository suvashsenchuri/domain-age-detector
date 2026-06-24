/**
 * Build script for Domain Age Detector Chrome Extension
 * Uses Bun's bundler to compile TypeScript → JavaScript
 */

import { copyFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const DIST_DIR = "./dist";
const SRC_DIR = "./src";
const PUBLIC_DIR = "./public";

// Ensure dist directory exists
if (!existsSync(DIST_DIR)) {
  mkdirSync(DIST_DIR, { recursive: true });
}
if (!existsSync(join(DIST_DIR, "icons"))) {
  mkdirSync(join(DIST_DIR, "icons"), { recursive: true });
}

// Bundle TypeScript files
async function build() {
  console.log("🔨 Building extension...\n");

  // Build popup.ts
  const popupResult = await Bun.build({
    entrypoints: [join(SRC_DIR, "popup.ts")],
    outdir: DIST_DIR,
    target: "browser",
    minify: true,
  });

  if (!popupResult.success) {
    console.error("❌ popup.ts build failed:");
    popupResult.logs.forEach((log) => console.error(log));
    process.exit(1);
  }
  console.log("  ✅ popup.ts → dist/popup.js");

  // Build background.ts
  const bgResult = await Bun.build({
    entrypoints: [join(SRC_DIR, "background.ts")],
    outdir: DIST_DIR,
    target: "browser",
    minify: true,
  });

  if (!bgResult.success) {
    console.error("❌ background.ts build failed:");
    bgResult.logs.forEach((log) => console.error(log));
    process.exit(1);
  }
  console.log("  ✅ background.ts → dist/background.js");

  // Build detector.ts (DOM detection — injected into pages)
  const detectorResult = await Bun.build({
    entrypoints: [join(SRC_DIR, "detector.ts")],
    outdir: DIST_DIR,
    target: "browser",
    minify: false, // Keep readable for Chrome serialization
  });

  if (!detectorResult.success) {
    console.error("❌ detector.ts build failed:");
    detectorResult.logs.forEach((log) => console.error(log));
    process.exit(1);
  }
  console.log("  ✅ detector.ts → dist/detector.js");

  // Copy static files
  copyFileSync(join(SRC_DIR, "popup.html"), join(DIST_DIR, "popup.html"));
  console.log("  ✅ popup.html → dist/popup.html");

  copyFileSync(join(SRC_DIR, "popup.css"), join(DIST_DIR, "popup.css"));
  console.log("  ✅ popup.css → dist/popup.css");

  copyFileSync(join(PUBLIC_DIR, "manifest.json"), join(DIST_DIR, "manifest.json"));
  console.log("  ✅ manifest.json → dist/manifest.json");

  // Copy icons if they exist
  const iconSizes = ["16", "48", "128"];
  for (const size of iconSizes) {
    const iconPath = join(PUBLIC_DIR, "icons", `icon${size}.png`);
    if (existsSync(iconPath)) {
      copyFileSync(iconPath, join(DIST_DIR, "icons", `icon${size}.png`));
      console.log(`  ✅ icon${size}.png → dist/icons/icon${size}.png`);
    }
  }

  console.log("\n🎉 Build complete! Load the 'dist' folder in chrome://extensions");
}

build().catch(console.error);
