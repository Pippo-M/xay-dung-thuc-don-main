import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const endpoint = process.env.NUTRIAI_API_URL ?? 'https://nutriai-oidm.onrender.com';
if (endpoint && (new URL(endpoint).protocol !== 'https:' || new URL(endpoint).pathname !== '/' || new URL(endpoint).username || new URL(endpoint).password || new URL(endpoint).search || new URL(endpoint).hash)) {
  throw new Error('NUTRIAI_API_URL phải là origin HTTPS, ví dụ https://example.com');
}
await mkdir(`${root}/www`, { recursive: true });
await build({ entryPoints: [`${root}/src/native.js`], outfile: `${root}/www/native.js`,
  bundle: true, format: 'iife', target: ['chrome109', 'safari16'],
  define: { BUILD_API_URL: JSON.stringify(endpoint ? new URL(endpoint).origin : '') } });
const source = await readFile(`${root}/../NutriAI-App.html`, 'utf8');
const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>html,body{margin:0;height:100%}body{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box}button[data-a="google"],button[data-a="google"]+div{display:none!important}</style>
<script src="native.js"></script>
</head><body>${source}</body></html>`;
await writeFile(`${root}/www/index.html`, html);
console.log(`Built NutriAI mobile. API: ${endpoint || 'chọn máy chủ khi mở ứng dụng'}`);
