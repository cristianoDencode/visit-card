import sharp from "sharp";

const src = "public/icons/icon.svg";
const out = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
];

for (const [name, size] of out) {
  await sharp(src).resize(size, size).png().toFile(`public/icons/${name}`);
  console.log("gerado", name);
}
