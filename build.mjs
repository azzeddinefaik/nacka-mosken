import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const sourceLibrary = 'node_modules/jspdf/dist/jspdf.umd.min.js';
const bundledLibrary = 'vendor/jspdf.umd.min.js';

await mkdir(join(output, 'vendor'), { recursive: true });
const html = await readFile(join(root, 'index.html'), 'utf8');
if (!html.includes(sourceLibrary)) throw new Error('PDF library reference not found in index.html');
await writeFile(join(output, 'index.html'), html.replace(sourceLibrary, bundledLibrary));
for (const file of ['app.js', 'times.js', 'pdf.js', 'pdf.css', 'style.css']) {
  await copyFile(join(root, file), join(output, file));
}
await copyFile(join(root, sourceLibrary), join(output, bundledLibrary));
await copyFile(join(root, 'node_modules/jspdf/LICENSE'), join(output, 'vendor/jspdf-LICENSE.txt'));
console.log(`Static site built in ${output}`);