// Đóng gói mã nguồn src/ thành docs/js/*.js (chạy: npm run build)
// Sau khi đóng gói, gắn mã phiên bản (?v=...) vào thẻ <script> trong 2 file HTML để trình duyệt
// và TV luôn tải đúng bản JS mới thay vì dùng bản cũ còn trong bộ nhớ đệm.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const common = {
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['es2020', 'chrome90', 'safari15'],
  legalComments: 'none',
  logLevel: 'info',
  charset: 'utf8',
};

await build({ ...common, entryPoints: ['src/main.js'], outfile: 'docs/js/game.js' });
await build({ ...common, entryPoints: ['src/controller.js'], outfile: 'docs/js/controller.js' });

for (const [html, js] of [['docs/index.html', 'js/game.js'], ['docs/controller.html', 'js/controller.js']]) {
  const v = createHash('sha256').update(readFileSync('docs/' + js)).digest('hex').slice(0, 10);
  const src = readFileSync(html, 'utf8');
  const re = new RegExp('src="' + js.replace('.', '\\.') + '(\\?v=[0-9a-f]*)?"');
  if (!re.test(src)) throw new Error('Không tìm thấy thẻ script ' + js + ' trong ' + html);
  const out = src.replace(re, 'src="' + js + '?v=' + v + '"');
  if (out !== src) writeFileSync(html, out);
  console.log(html + ' -> ' + js + '?v=' + v);
}
