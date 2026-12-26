// 초록 천을 두른 얼굴 사진 한 장을 얼굴과 천 두 장으로 나눈다: pnpm cloth:cut <사진> <이름> [너비x높이]
//   public/studio/<이름>.webp        얼굴과 벽. 피부에 비친 초록빛을 뺀다.
//   public/studio/<이름>-cloth.webp  천만 남긴 것. 색을 빼고 밝기만 남겨 화면에서 어떤 색이든 입힌다.
// 천은 화면 폭 전체를 채우고, 사진에 다른 초록이 없어야 한다. 비율은 첫 화면 1920x1080 과 1080x1920, 대 보기 1024x1280.
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const ramp = (value, low, high) => Math.min(1, Math.max(0, (value - low) / (high - low)));

/** 표시한 자리를 상하좌우로 `steps` 칸 넓힌다. */
function spread(mask, width, steps) {
  let now = mask;
  for (let step = 0; step < steps; step++) now = now.map((value, i) => (value || now[i - width] || now[i + width] || (i % width > 0 && now[i - 1]) || (i % width < width - 1 && now[i + 1]) ? 1 : 0));
  return now;
}

/** 믿을 수 있는 자리(`known`)의 값을 바깥으로 `steps` 칸 이어 붙인다. */
function extend(pixels, channels, known, width, steps) {
  for (let step = 0; step < steps; step++) {
    const found = [];
    for (let i = 0; i < known.length; i++) {
      if (known[i]) continue;
      const from = [i - width, i + width, i % width > 0 ? i - 1 : -1, i % width < width - 1 ? i + 1 : -1].filter((j) => known[j]);
      if (from.length) found.push([i, from]);
    }
    for (const [i, from] of found) for (let c = 0; c < channels; c++) pixels[i * channels + c] = from.reduce((sum, j) => sum + pixels[j * channels + c], 0) / from.length;
    for (const [i] of found) known[i] = 1;
  }
}

export async function cutCloth(source, name, [width, height], folder = "public/studio") {
  mkdirSync(folder, { recursive: true });
  const { data } = await sharp(source).resize(width, height, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const count = width * height;
  const alpha = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    alpha[i] = ramp((g - Math.max(r, b)) / Math.max(g, 28), 0.05, 0.5);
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
  // 벽과 살에 닿은 가장자리 몇 줄만 비치게 두고 그 안은 모두 천이다.
  const edge = spread(outside, width, 3);
  for (let i = 0; i < count; i++) if (!edge[i]) alpha[i] = 1;

  // 가장자리의 섞인 색은 버린다. 천은 안쪽 밝기를, 얼굴은 바깥쪽 색을 이어 붙여 어떤 색을 입혀도 테두리가 남지 않는다.
  const luma = new Float32Array(count);
  for (let i = 0; i < count; i++) luma[i] = 0.3 * data[i * 3] + 0.59 * data[i * 3 + 1] + 0.11 * data[i * 3 + 2];
  const inside = Uint8Array.from(edge, (value) => 1 - value);
  const seen = luma.filter((_, i) => inside[i]).sort();
  if (seen.length < count * 0.15) throw new Error(`${name}: 초록 천을 찾지 못했습니다. 천이 화면 폭을 채운 초록색인지 확인하세요.`);
  extend(luma, 1, inside, width, 8);
  // 사진의 잔 알갱이는 옅은 천에서 얼룩으로 커진다. 주름만 남게 살짝 고른다.
  const smooth = await sharp(Buffer.from(luma.map(Math.round)), { raw: { width, height, channels: 1 } }).blur(2).extractChannel(0).raw().toBuffer();
  const at = (part) => seen[Math.floor((seen.length - 1) * part)];
  const [low, middle, high] = [at(0.01), at(0.5), at(0.995)];
  const face = Buffer.from(data);
  for (let i = 0; i < count; i++) face[i * 3 + 1] = Math.min(data[i * 3 + 1], ((data[i * 3] + data[i * 3 + 2]) / 2) * 1.02);
  extend(face, 3, Uint8Array.from(alpha, (value) => (value === 0 ? 1 : 0)), width, 8);
  const cloth = Buffer.alloc(count * 4);
  for (let i = 0; i < count; i++) {
    // 가운데 밝기를 0.6 에 맞춘다. 화면에서 이 밝기가 고른 색 그대로다(src/lib/studio/cloth.ts).
    // 어두운 쪽과 밝은 쪽을 끝까지 늘리면 옅은 천이 구겨진 은박처럼 보이고 글자가 묻힌다.
    const value = 0.75 * smooth[i] + 0.25 * luma[i];
    const shade = value < middle ? 0.35 + 0.25 * ramp(value, low, middle) : 0.6 + 0.25 * ramp(value, middle, high);
    cloth.fill(Math.round(shade * 255), i * 4, i * 4 + 3);
    cloth[i * 4 + 3] = Math.round(alpha[i] * 255);
  }
  await sharp(face, { raw: { width, height, channels: 3 } }).webp({ quality: 93 }).toFile(`${folder}/${name}.webp`);
  await sharp(cloth, { raw: { width, height, channels: 4 } }).webp({ quality: 86, alphaQuality: 92 }).toFile(`${folder}/${name}-cloth.webp`);
}

if (process.argv[1]?.endsWith("cut-cloth.mjs")) {
  const [source, name, size = "1024x1280"] = process.argv.slice(2);
  if (!source || !name) throw new Error("사용법: pnpm cloth:cut <사진> <이름> [너비x높이]");
  await cutCloth(source, name, size.split("x").map(Number));
  console.log(`public/studio/${name}.webp 와 ${name}-cloth.webp 를 만들었습니다.`);
}
