/**
 * Generate properly sized extension icons from the generated images
 */
import sharp from "sharp";

const ICON_128_SRC = "/home/suvash/.gemini/antigravity-ide/brain/3d772868-f665-4d0f-9d8b-4e3ca2a601a6/icon_128_1781532978454.png";
const ICON_SMALL_SRC = "/home/suvash/.gemini/antigravity-ide/brain/3d772868-f665-4d0f-9d8b-4e3ca2a601a6/icon_small_1781533000373.png";

const ICONS_DIR = "./public/icons";

async function generateIcons() {
  console.log("🎨 Generating extension icons...\n");

  // 128x128 — use the detailed icon
  await sharp(ICON_128_SRC)
    .resize(128, 128, { fit: "cover" })
    .png({ quality: 100 })
    .toFile(`${ICONS_DIR}/icon128.png`);
  console.log("  ✅ icon128.png (128×128)");

  // 48x48 — use the simpler icon for better clarity at medium size
  await sharp(ICON_SMALL_SRC)
    .resize(48, 48, { fit: "cover" })
    .png({ quality: 100 })
    .toFile(`${ICONS_DIR}/icon48.png`);
  console.log("  ✅ icon48.png (48×48)");

  // 16x16 — use the simpler icon for best clarity at tiny size
  await sharp(ICON_SMALL_SRC)
    .resize(16, 16, { fit: "cover" })
    .png({ quality: 100 })
    .toFile(`${ICONS_DIR}/icon16.png`);
  console.log("  ✅ icon16.png (16×16)");

  console.log("\n🎉 Icons generated!");
}

generateIcons().catch(console.error);
