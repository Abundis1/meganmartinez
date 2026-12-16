// Capture actual browser frames at fixed scroll offsets, without audio.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const [root, output, mode = 'current'] = process.argv.slice(2);
const dist = path.resolve(root, 'dist');
const server = http.createServer((req, res) => {
  const file = path.resolve(dist, '.' + (req.url === '/' ? '/index.html' : req.url));
  if (!file.startsWith(dist + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    'Content-Type',
    { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.html': 'text/html' }[
      path.extname(file)
    ] || 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
  try {
    const mini = mode === 'compact';
    const portrait = mode === 'vertical';
    const film = portrait || mode === 'film';
    const p = await browser.newPage({
      viewport: portrait
        ? { width: 390, height: 844 }
        : mini
          ? { width: 411, height: 549 }
          : { width: 1280, height: 720 },
      deviceScaleFactor: mini || portrait ? 2 : 1,
      reducedMotion: 'no-preference',
    });
    await p.goto('http://127.0.0.1:' + server.address().port + '/');
    await p.evaluate(() => document.fonts.ready);
    if (film)
      await p.addStyleTag({
        content: '.transport, .fixed-foot, .paseo nav, .continue { visibility:hidden } .paseo .logo small{display:inline;font-size:11px} .paseo .logo{gap:15px}',
      });
    const [start, len] = await p.evaluate(() => {
      let el = document.querySelector('.journey');
      return [el.offsetTop, el.offsetHeight - innerHeight];
    });
    const fps = 30,
      old = mode === 'legacy';
    const codec = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-threads',
        '4',
        '-crf',
        film ? '22' : '17',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        output,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    );
    const done = once(codec, 'close');
    let last = -1,
      frame;
    const stops = film
      ? [
          [0, 0],
          [1, 0],
          [7, 1],
          [8, 1],
          [11.5, 1.56],
          [12.5, 1.66],
          [16, 2],
          [18, 2],
          [23, 3],
          [25, 3],
        ]
      : [
          [0, 0],
          [1, 0],
          [6, 1],
          [7, 1],
          [12, 2],
          [13, 2],
          [18, 3],
          [19, 3],
          [23, 2],
          [27, 1],
          [31, 0],
          [32, 0],
        ];
    for (let j = 0; j < stops.length - 1; j++) {
      const [t0, a] = stops[j],
        [t1, b] = stops[j + 1];
      const n = (t1 - t0) * fps;
      for (let i = 0; i < n; i++) {
        const t = i / n,
          pos = a + (b - a) * (0.6 * t + 0.4 * t * t * (3 - 2 * t));
        const y = Math.round(old ? start * Math.min(1, pos * 4) + (len * pos) / 4 : (len * pos) / 3);
        if (y !== last) {
          await p.evaluate(
            (y) =>
              new Promise((resolve) => {
                window.scrollTo(0, y);
                requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
              }),
            y,
          );
          frame = await p.screenshot({ type: 'jpeg', quality: 94 });
          last = y;
        }
        if (!codec.stdin.write(frame)) await once(codec.stdin, 'drain');
      }
      console.log(output, t1);
    }
    codec.stdin.end();
    if ((await done)[0]) throw Error('ffmpeg');
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
