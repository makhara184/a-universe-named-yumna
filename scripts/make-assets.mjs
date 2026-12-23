import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Regenerates only designed graphics: app icons, favicon and the social
 * sharing card. Photographs in public/images are sourced and documented in
 * IMAGE_AUDIT.md and must never be overwritten by this script.
 */
const root = process.cwd();
const iconsDir = path.join(root, 'public', 'icons');
fs.mkdirSync(iconsDir, { recursive: true });

let seed = 20260116;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
function between(min, max) {
  return min + rand() * (max - min);
}

function star4(x, y, r, fill, opacity = 1) {
  const d = `M${x} ${y - r} C${x + r * 0.18} ${y - r * 0.2} ${x + r * 0.2} ${y - r * 0.18} ${x + r} ${y} C${x + r * 0.2} ${y + r * 0.18} ${x + r * 0.18} ${y + r * 0.2} ${x} ${y + r} C${x - r * 0.18} ${y + r * 0.2} ${x - r * 0.2} ${y + r * 0.18} ${x - r} ${y} C${x - r * 0.2} ${y - r * 0.18} ${x - r * 0.18} ${y - r * 0.2} ${x} ${y - r}Z`;
  return `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
}

function starField(count, w, h) {
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const x = between(0, w);
    const y = between(0, h);
    const r = between(0.7, 2.2);
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#FFF7F0" opacity="${between(0.2, 0.75).toFixed(2)}"/>`;
  }
  return out;
}

const iconSvg = (size, maskable) => {
  const pad = maskable ? 150 : 90;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B1733"/><stop offset="0.55" stop-color="#430D25"/><stop offset="1" stop-color="#260D1B"/></linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F4DCE5" stop-opacity="0.35"/><stop offset="1" stop-color="#D99BB1" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="512" height="512" rx="${maskable ? 0 : 104}" fill="url(#bg)"/>
    <circle cx="256" cy="256" r="190" fill="url(#glow)"/>
    <circle cx="256" cy="256" r="170" fill="none" stroke="#D6B477" stroke-opacity="0.45" stroke-width="5"/>
    <circle cx="256" cy="256" r="146" fill="none" stroke="#D6B477" stroke-opacity="0.25" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>
    ${star4(256, 256, 112, '#F0D8A8')}
    ${star4(256, 256, 55, '#FFF6E4')}
    <circle cx="256" cy="256" r="16" fill="#430D25"/>
    <circle cx="${512 - pad - 18}" cy="${pad + 10}" r="7" fill="#F4DCE5" opacity="0.85"/>
    <circle cx="${pad + 24}" cy="${512 - pad}" r="5" fill="#D6B477" opacity="0.85"/>
  </svg>`;
};

await sharp(Buffer.from(iconSvg(512, false))).png().toFile(path.join(iconsDir, 'icon-512.png'));
await sharp(Buffer.from(iconSvg(192, false))).png().toFile(path.join(iconsDir, 'icon-192.png'));
await sharp(Buffer.from(iconSvg(512, true))).png().toFile(path.join(iconsDir, 'icon-maskable-512.png'));
await sharp(Buffer.from(iconSvg(180, false))).png().toFile(path.join(root, 'public', 'apple-touch-icon.png'));
await sharp(Buffer.from(iconSvg(64, false))).png().toFile(path.join(root, 'public', 'favicon-64.png'));
fs.writeFileSync(path.join(root, 'public', 'favicon.svg'), iconSvg(64, false));
console.log('icons ready');

// Social sharing card, built over the real night sky photograph.
const ogOverlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#1B0712" stop-opacity="0.94"/>
      <stop offset="0.55" stop-color="#2A0C1B" stop-opacity="0.78"/>
      <stop offset="1" stop-color="#2A0C1B" stop-opacity="0.32"/>
    </linearGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.55" stop-color="#12040B" stop-opacity="0"/>
      <stop offset="1" stop-color="#12040B" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#shade)"/>
  <rect width="1200" height="630" fill="url(#bottom)"/>
  ${starField(70, 1200, 630)}
  <path d="M48 48 H1152 V582 H48Z" fill="none" stroke="#D6B477" stroke-opacity="0.35" stroke-width="2"/>
  <circle cx="1010" cy="330" r="118" fill="none" stroke="#D6B477" stroke-opacity="0.4" stroke-width="2"/>
  <circle cx="1010" cy="330" r="150" fill="none" stroke="#D6B477" stroke-opacity="0.2" stroke-width="2" stroke-dasharray="3 12"/>
  ${star4(1010, 330, 74, '#F0D8A8', 0.95)}
  <text x="92" y="152" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="8" fill="#D6B477">A UNIVERSE NAMED</text>
  <text x="82" y="300" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="146" fill="#F0D8A8">Yumna</text>
  <text x="92" y="378" font-family="Georgia, 'Times New Roman', serif" font-size="42" fill="#FFF7F0">Happy Birthday, Yumna.</text>
  <text x="94" y="440" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#FFF7F0" opacity="0.75">A little universe, created just for you.</text>
  <text x="94" y="536" font-family="Georgia, 'Times New Roman', serif" font-size="26" font-style="italic" fill="#D99BB1">January 16 · An interactive birthday diary</text>
</svg>`;

await sharp(path.join(root, 'public', 'images', 'opening-sky.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .modulate({ brightness: 0.92 })
  .composite([{ input: Buffer.from(ogOverlay) }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(path.join(root, 'public', 'og-image.jpg'));
console.log('og-image.jpg ready');
