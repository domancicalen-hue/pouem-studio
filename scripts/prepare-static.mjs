import { readFile, writeFile } from 'node:fs/promises';

const outputPath = new URL('../dist/index.html', import.meta.url);
let html = await readFile(outputPath, 'utf8');

html = html
  .replaceAll('href="/manifest.webmanifest"', 'href="./manifest.webmanifest"')
  .replaceAll('href="/brand/', 'href="./brand/')
  .replaceAll('href="/styles.css', 'href="./styles.css')
  .replaceAll('src="/app.js', 'src="./app.js')
  .replaceAll('src="/brand/', 'src="./brand/')
  .replaceAll('src="/assets/', 'src="./assets/');

await writeFile(outputPath, html);
console.log('Static output prepared with relative asset paths.');
