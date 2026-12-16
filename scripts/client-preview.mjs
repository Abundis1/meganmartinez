// Publish only the two client pages, their bundled scripts, samples and films.
import { cp, mkdir, readFile } from 'node:fs/promises';
const files = new Set([
  'index.html',
  'portafolio/index.html',
  'mm.svg',
  'grano.svg',
  'video/paseo.mp4',
  'video/paseo-vertical.mp4',
]);
for (let i = 1; i <= 4; i++) files.add('images/muestra-0' + i + '.svg');
for (const page of ['index.html', 'portafolio/index.html']) {
  const html = await readFile('dist/' + page, 'utf8');
  for (const match of html.matchAll(/(?:src|href)="\/(_astro\/[\w.-]+)"/g)) files.add(match[1]);
}
await mkdir('dist/client', { recursive: true });
for (const file of files) await cp('dist/' + file, 'dist/client/' + file);
console.log('Client preview:', [...files].join(', '));
