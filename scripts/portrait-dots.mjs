// Run with node scripts/portrait-dots.mjs after updating profile-dots.png.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const { data, info } = await sharp("public/images/profile-dots.png")
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });
const pitch = 12;
if (info.width !== 120 * pitch || info.height !== 52 * pitch)
  throw new Error("Expected a 120 by 52 dot grid");
const shades = [];
for (let y = pitch / 2; y < info.height; y += pitch) {
  for (let x = pitch / 2; x < info.width; x += pitch) {
    shades.push(data[y * info.width + x]);
  }
}
await writeFile(
  "src/components/portrait-dots.json",
  JSON.stringify(Buffer.from(shades).toString("base64")) + "\n",
);
