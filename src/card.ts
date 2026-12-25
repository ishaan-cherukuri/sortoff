// Renders a 1080x1350 share card (portrait fits stories and group chats).

const PAPER = '#F2ECDF';
const INK = '#17140F';
const RED = '#C8321C';
const BLUE = '#1D45B8';
const GOLD = '#E8B53A';
const DISPLAY = '"Big Shoulders Display", Impact, sans-serif';
const BODY = '"Atkinson Hyperlegible", system-ui, sans-serif';

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t}…`;
}

export async function drawCard(opts: { title: string; ranking: string[]; pct?: number; names?: [string, string] }): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const M = 80;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // Red / blue corner stripes.
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, W / 2, 24);
  ctx.fillStyle = BLUE;
  ctx.fillRect(W / 2, 0, W / 2, 24);

  ctx.fillStyle = INK;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText('SORTOFF', M, 110);

  ctx.font = `900 96px ${DISPLAY}`;
  ctx.fillText(fit(ctx, opts.title.toUpperCase(), W - M * 2), M, 220);

  let y = 290;
  if (opts.pct !== undefined && opts.names) {
    ctx.font = `900 200px ${DISPLAY}`;
    ctx.fillStyle = RED;
    ctx.fillText(`${opts.pct}%`, M - 6, y + 160);
    ctx.fillStyle = INK;
    ctx.font = `400 38px ${BODY}`;
    ctx.fillText(fit(ctx, `agreement: ${opts.names[0]} vs ${opts.names[1]}`, W - M * 2), M, y + 220);
    y += 280;
  }

  ctx.fillStyle = INK;
  ctx.fillRect(M, y, W - M * 2, 4);
  y += 20;

  const rows = opts.ranking.slice(0, opts.pct !== undefined ? 7 : 10);
  const rowH = opts.pct !== undefined ? 78 : 88;
  rows.forEach((item, i) => {
    const top = y + i * rowH;
    if (i === 0) {
      ctx.fillStyle = INK;
      ctx.fillRect(M, top, W - M * 2, rowH - 8);
    }
    ctx.fillStyle = i === 0 ? GOLD : INK;
    ctx.font = `900 ${rowH - 24}px ${DISPLAY}`;
    ctx.fillText(String(i + 1).padStart(2, '0'), M + 16, top + rowH - 26);
    ctx.fillStyle = i === 0 ? PAPER : INK;
    ctx.font = `800 ${rowH - 30}px ${DISPLAY}`;
    ctx.fillText(fit(ctx, item.toUpperCase(), W - M * 2 - 150), M + 130, top + rowH - 28);
  });
  if (opts.ranking.length > rows.length) {
    ctx.fillStyle = '#6B6253';
    ctx.font = `400 32px ${BODY}`;
    ctx.fillText(`+ ${opts.ranking.length - rows.length} more`, M + 130, y + rows.length * rowH + 40);
  }

  ctx.fillStyle = INK;
  ctx.fillRect(0, H - 110, W, 110);
  ctx.fillStyle = PAPER;
  ctx.font = `700 36px ${BODY}`;
  ctx.fillText('Rank yours: sortoff.vercel.app', M, H - 42);

  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'));
}
