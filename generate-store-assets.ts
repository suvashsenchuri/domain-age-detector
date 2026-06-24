/**
 * Generate Chrome Web Store assets at exact required dimensions
 */
import sharp from "sharp";

const SCREENSHOT_SRC = "/home/suvash/.gemini/antigravity-ide/brain/3d772868-f665-4d0f-9d8b-4e3ca2a601a6/store_screenshot_1781533153429.png";
const PROMO_SRC = "/home/suvash/.gemini/antigravity-ide/brain/3d772868-f665-4d0f-9d8b-4e3ca2a601a6/store_promo_large_1781533179730.png";
const ICON_SRC = "/home/suvash/.gemini/antigravity-ide/brain/3d772868-f665-4d0f-9d8b-4e3ca2a601a6/icon_128_1781532978454.png";

const OUT = "./store-assets";

async function generate() {
  console.log("📦 Generating Chrome Web Store assets...\n");

  // Screenshot: 1280x800 or 640x400 (required, up to 5)
  await sharp(SCREENSHOT_SRC)
    .resize(1280, 800, { fit: "cover" })
    .png()
    .toFile(`${OUT}/screenshot-1280x800.png`);
  console.log("  ✅ screenshot-1280x800.png");

  // Small promo tile: 440x280 (optional)
  await sharp(PROMO_SRC)
    .resize(440, 280, { fit: "cover" })
    .png()
    .toFile(`${OUT}/promo-small-440x280.png`);
  console.log("  ✅ promo-small-440x280.png");

  // Large promo tile: 920x680 (optional)
  await sharp(PROMO_SRC)
    .resize(920, 680, { fit: "cover" })
    .png()
    .toFile(`${OUT}/promo-large-920x680.png`);
  console.log("  ✅ promo-large-920x680.png");

  // Marquee promo: 1400x560 (optional)
  await sharp(PROMO_SRC)
    .resize(1400, 560, { fit: "cover" })
    .png()
    .toFile(`${OUT}/promo-marquee-1400x560.png`);
  console.log("  ✅ promo-marquee-1400x560.png");

  // Store icon: 128x128 (required)
  await sharp(ICON_SRC)
    .resize(128, 128, { fit: "cover" })
    .png()
    .toFile(`${OUT}/icon-128x128.png`);
  console.log("  ✅ icon-128x128.png");

  console.log("\n🎉 All store assets ready in ./store-assets/");
}

generate().catch(console.error);
