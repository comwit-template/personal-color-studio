// 초록 천을 두른 얼굴 사진 한 장을 얼굴과 천 두 장으로 나눈다: pnpm cloth:cut <사진> <이름> [너비x높이]
//   public/studio/<이름>.webp        얼굴과 벽. 피부에 비친 초록빛을 뺀다.
//   public/studio/<이름>-cloth.webp  천만 남긴 것. 색을 빼고 밝기만 남겨 화면에서 어떤 색이든 입힌다.
// 천은 화면 폭 전체를 채우고, 사진에 다른 초록이 없어야 한다. 비율은 첫 화면 1920x1080 과 1080x1920, 대 보기 1024x1280.
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const ramp = (value, low, high) => Math.min(1, Math.max(0, (value - low) / (high - low)));

export async function cutCloth(source, name, [width, height], folder = "public/studio") {
  mkdirSync(folder, { recursive: true });
  const { data } = await sharp(source).resize(width, height, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const count = width * height;
  const alpha = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    alpha[i] = ramp((g - Math.max(r, b)) / Math.max(g, 28), 0.07, 0.2);
  }
  // 희게 빛나는 주름은 초록이 옅어 구멍이 난다. 위쪽 벽에서 이어지지 않는 곳은 모두 천이다.
  const outside = new Uint8Array(count);
  const queue = [];
  const visit = (i) => {
    if (outside[i] || alpha[i] >= 0.5) return;
    outside[i] = 1;
    queue.push(i);
  };
  for (let x = 0; x < width; x++) visit(x);
  while (queue.length) {
    const i = queue.pop();
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < count - width) visit(i + width);
  }
  const near = (i) => outside[i] || outside[i - 1] || outside[i + 1] || outside[i - width] || outside[i + width];
  for (let i = 0; i < count; i++) if (!near(i)) alpha[i] = 1;

  const luma = (i) => 0.3 * data[i * 3] + 0.59 * data[i * 3 + 1] + 0.11 * data[i * 3 + 2];
  const seen = Array.from({ length: count }, (_, i) => i).filter((i) => alpha[i] === 1).map(luma).sort((a, b) => a - b);
  if (seen.length < count * 0.15) throw new Error(`${name}: 초록 천을 찾지 못했습니다. 천이 화면 폭을 채운 초록색인지 확인하세요.`);
  const at = (part) => seen[Math.floor((seen.length - 1) * part)];
  const [low, middle, high] = [at(0.01), at(0.5), at(0.995)];
  const face = Buffer.from(data);
  const cloth = Buffer.alloc(count * 4);
  for (let i = 0; i < count; i++) {
    face[i * 3 + 1] = Math.min(data[i * 3 + 1], Math.max(data[i * 3], data[i * 3 + 2]));
    // 가운데 밝기를 0.6 에 맞춘다. 화면에서 이 밝기가 고른 색 그대로다(src/lib/studio/cloth.ts).
    const value = luma(i);
    const shade = value < middle ? 0.08 + 0.52 * ramp(value, low, middle) : 0.6 + 0.38 * ramp(value, middle, high);
    cloth.fill(Math.round(shade * 255), i * 4, i * 4 + 3);
    cloth[i * 4 + 3] = Math.round(alpha[i] * 255);
  }
  await sharp(face, { raw: { width, height, channels: 3 } }).webp({ quality: 88 }).toFile(`${folder}/${name}.webp`);
  await sharp(cloth, { raw: { width, height, channels: 4 } }).webp({ quality: 86, alphaQuality: 92 }).toFile(`${folder}/${name}-cloth.webp`);
}

if (process.argv[1]?.endsWith("cut-cloth.mjs")) {
  const [source, name, size = "1024x1280"] = process.argv.slice(2);
  if (!source || !name) throw new Error("사용법: pnpm cloth:cut <사진> <이름> [너비x높이]");
  await cutCloth(source, name, size.split("x").map(Number));
  console.log(`public/studio/${name}.webp 와 ${name}-cloth.webp 를 만들었습니다.`);
}
