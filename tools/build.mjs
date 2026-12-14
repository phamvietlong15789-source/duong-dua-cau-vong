// Đóng gói mã nguồn src/ thành docs/js/*.js (chạy: npm run build)
import { build } from 'esbuild';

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
