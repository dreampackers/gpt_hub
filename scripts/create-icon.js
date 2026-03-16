#!/usr/bin/env node
/**
 * macOS 앱 아이콘 생성 스크립트
 *
 * 사용법:
 *   node scripts/create-icon.js [source-image.png]
 *
 * source-image.png 는 최소 1024x1024 px PNG 파일이어야 합니다.
 * 이미지를 지정하지 않으면 기본 텍스트 아이콘을 생성합니다 (macOS 전용).
 *
 * 요구사항: macOS (sips, iconutil 명령어 필요)
 */

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const ICONSET_DIR = path.join(ASSETS_DIR, 'icon.iconset');
const OUTPUT_ICNS = path.join(ASSETS_DIR, 'icon.icns');

// 필요한 아이콘 크기 목록
const ICON_SIZES = [
  { size: 16,   scale: 1, name: 'icon_16x16.png' },
  { size: 16,   scale: 2, name: 'icon_16x16@2x.png' },
  { size: 32,   scale: 1, name: 'icon_32x32.png' },
  { size: 32,   scale: 2, name: 'icon_32x32@2x.png' },
  { size: 128,  scale: 1, name: 'icon_128x128.png' },
  { size: 128,  scale: 2, name: 'icon_128x128@2x.png' },
  { size: 256,  scale: 1, name: 'icon_256x256.png' },
  { size: 256,  scale: 2, name: 'icon_256x256@2x.png' },
  { size: 512,  scale: 1, name: 'icon_512x512.png' },
  { size: 512,  scale: 2, name: 'icon_512x512@2x.png' },
];

function checkMacOS() {
  if (process.platform !== 'darwin') {
    console.error('❌ 이 스크립트는 macOS에서만 실행 가능합니다.');
    process.exit(1);
  }
}

function createIconsetDir() {
  if (fs.existsSync(ICONSET_DIR)) {
    fs.rmSync(ICONSET_DIR, { recursive: true });
  }
  fs.mkdirSync(ICONSET_DIR, { recursive: true });
}

function generateDefaultIcon() {
  // Python으로 기본 아이콘 SVG → PNG 변환 (macOS 기본 도구 사용)
  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="230" ry="230" fill="url(#bg)"/>
  <text x="512" y="620" font-family="SF Pro Display, Helvetica, Arial" font-size="520" font-weight="700"
        text-anchor="middle" fill="white">G</text>
</svg>`;

  const svgPath = path.join(ASSETS_DIR, 'icon_source.svg');
  fs.writeFileSync(svgPath, svgContent);

  // rsvg-convert 또는 qlmanage 사용
  try {
    execSync(`qlmanage -t -s 1024 -o "${ASSETS_DIR}" "${svgPath}"`, { stdio: 'ignore' });
    const generatedPath = svgPath + '.png';
    if (fs.existsSync(generatedPath)) {
      return generatedPath;
    }
  } catch {}

  console.log('⚠️  SVG 변환 실패. assets/icon_source.png 파일을 직접 추가해주세요.');
  console.log('   (최소 1024x1024 px PNG 파일 필요)');
  process.exit(1);
}

function resizeIcon(sourcePng, outputPath, pixelSize) {
  execSync(
    `sips -z ${pixelSize} ${pixelSize} "${sourcePng}" --out "${outputPath}"`,
    { stdio: 'pipe' }
  );
}

function buildIcns() {
  execSync(`iconutil -c icns "${ICONSET_DIR}" -o "${OUTPUT_ICNS}"`);
}

function main() {
  checkMacOS();

  let sourcePng = process.argv[2];

  if (!sourcePng) {
    console.log('📌 소스 이미지가 없습니다. 기본 아이콘을 생성합니다...');
    sourcePng = generateDefaultIcon();
  } else {
    sourcePng = path.resolve(sourcePng);
    if (!fs.existsSync(sourcePng)) {
      console.error(`❌ 파일을 찾을 수 없습니다: ${sourcePng}`);
      process.exit(1);
    }
  }

  console.log(`🖼  소스 이미지: ${sourcePng}`);
  console.log('📐 아이콘 크기별 리사이즈 중...');

  createIconsetDir();

  for (const { size, scale, name } of ICON_SIZES) {
    const pixelSize = size * scale;
    const outputPath = path.join(ICONSET_DIR, name);
    resizeIcon(sourcePng, outputPath, pixelSize);
    process.stdout.write(`   ✓ ${name} (${pixelSize}x${pixelSize})\n`);
  }

  console.log('🔨 .icns 파일 생성 중...');
  buildIcns();

  console.log(`\n✅ 아이콘 생성 완료: ${OUTPUT_ICNS}`);
  console.log('   이제 npm run dist 로 DMG를 빌드하세요.\n');

  // 임시 파일 정리
  fs.rmSync(ICONSET_DIR, { recursive: true });
  const svgPath = path.join(ASSETS_DIR, 'icon_source.svg');
  if (fs.existsSync(svgPath)) fs.unlinkSync(svgPath);
  const svgPngPath = svgPath + '.png';
  if (fs.existsSync(svgPngPath)) fs.unlinkSync(svgPngPath);
}

main();
