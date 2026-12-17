// Draws the shareable poster straight onto a canvas, so it looks the same on every device.
export const SIZES = { post: [1080, 1350], story: [1080, 1920] };

const image = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// Rectangle with stepped pixel corners.
function pixelRect(ctx, x, y, w, h, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x + s * 2, y, w - s * 4, h);
  ctx.fillRect(x + s, y + s, w - s * 2, h - s * 2);
  ctx.fillRect(x, y + s * 2, w, h - s * 4);
}

export async function drawPoster(size, d) {
  const [W, H] = SIZES[size];
  const font = '"Handjet Variable"';
  const sample = [d.header, d.title, d.tagline, d.message, d.percent, d.footer, d.app].join(' ');
  await Promise.all([400, 700].map((w) => document.fonts.load(`${w} 40px ${font}`, sample)));
  const [wood, badge] = await Promise.all([image('./wood.png'), image(d.badge)]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = ctx.createPattern(wood, 'repeat');
  ctx.fillRect(0, 0, W, H);

  const story = size === 'story';
  const card = { x: 70, y: story ? 210 : 70, w: W - 140, h: story ? H - 420 : H - 140 };
  pixelRect(ctx, card.x + 18, card.y + 22, card.w, card.h, 8, 'rgba(20,10,5,.45)');
  pixelRect(ctx, card.x, card.y, card.w, card.h, 8, '#f3e8ca');
  ctx.strokeStyle = 'rgba(63,127,120,.22)';
  ctx.lineWidth = 3;
  for (let y = card.y + 130; y < card.y + card.h - 40; y += 56) {
    ctx.beginPath();
    ctx.moveTo(card.x + 24, y);
    ctx.lineTo(card.x + card.w - 24, y);
    ctx.stroke();
  }
  for (let x = card.x + 60; x < card.x + card.w - 40; x += 66) {
    pixelRect(ctx, x, card.y + 24, 22, 22, 4, '#3b2418');
    pixelRect(ctx, x + 4, card.y - 28, 14, 66, 4, '#c9ced6');
  }

  ctx.direction = d.lang === 'fa' ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = W / 2;
  const inner = card.w - 120;
  // Shrinks a line until it fits, so long names never spill off the card.
  const line = (text, y, px, color, weight = 700) => {
    do ctx.font = `${weight} ${px}px ${font}`;
    while (ctx.measureText(text).width > inner && (px -= 2) > 24);
    ctx.fillStyle = color;
    ctx.fillText(text, cx, y);
  };
  // Wraps text, stepping the size down until it ends above `limit`.
  const block = (text, y, px, color, limit) => {
    let lines;
    let lh;
    for (; ; px -= 2) {
      ctx.font = `400 ${px}px ${font}`;
      lines = wrap(ctx, text, inner - 30);
      lh = px * 1.2;
      if (px <= 28 || y + (lines.length - 1) * lh <= limit) break;
    }
    ctx.fillStyle = color;
    lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lh));
    return y + lines.length * lh;
  };

  const extra = story ? 1 : 0;
  let y = card.y + 120 + extra * 60;
  line(d.header, y, 62, '#2b2a4c');
  const bw = story ? 432 : 288;
  const bh = (bw / 48) * 56;
  y += 60 + extra * 30;
  ctx.drawImage(badge, cx - bw / 2, y, bw, bh);
  y += bh + 65 + extra * 40;
  if (d.showPercent) {
    line(d.percent, y, 170, '#b8453a');
    y += 98;
    const filled = Math.round(d.value / 5);
    for (let i = 0; i < 20; i++) {
      const pos = d.lang === 'fa' ? 19 - i : i;
      ctx.fillStyle = i < filled ? '#b8453a' : '#d9c999';
      ctx.fillRect(cx - 398 + pos * 40, y, 34, 34);
    }
    y += 102;
  } else y += 20;
  line(d.title, y, 100, '#2b2a4c');
  const limit = card.y + card.h - 168;
  line(d.tagline, y + 82, 42, '#3f6f69', 400);
  y += 148;
  block(d.message, y, 50, '#3b2418', limit);

  line(d.footer, card.y + card.h - 100, 42, '#6b4226', 400);
  line(d.app, card.y + card.h - 48, 46, '#b8453a');

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('poster'))), 'image/png'),
  );
}
