import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const configKey = 'nutriai.native.api';
const api = BUILD_API_URL || localStorage.getItem(configKey) || '';
// A non-null configuration prevents the source HTML from entering demo mode.
window.NUTRIAI_ONLINE = { api };
window.NUTRIAI_NATIVE = {
  async exportFile(blob, name) {
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.readAsDataURL(blob);
    });
    const result = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache });
    await Share.share({ title: 'Thực đơn NutriAI', files: [result.uri] });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (api) return;
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#f4f8f7;color:#14211e;padding:40px 24px;overflow:auto;font:16px system-ui';
  overlay.innerHTML = '<h1>Kết nối NutriAI</h1><p>Nhập địa chỉ HTTPS của máy chủ NutriAI để đăng nhập và đồng bộ dữ liệu.</p><form><label>Địa chỉ máy chủ<input type="url" required placeholder="https://example.onrender.com" style="display:block;width:100%;box-sizing:border-box;padding:14px;margin:16px 0"></label><button style="padding:14px;background:#00796b;color:white;border:0;border-radius:12px">Kết nối</button><p role="status"></p></form>';
  document.body.append(overlay);
  overlay.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const status = overlay.querySelector('[role=status]');
    const button = overlay.querySelector('button');
    button.disabled = true;
    status.textContent = 'Đang kiểm tra máy chủ…';
    try {
      const url = new URL(overlay.querySelector('input').value.trim());
      if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
        throw new Error('Nhập origin HTTPS, không kèm đường dẫn hoặc thông tin đăng nhập.');
      }
      const response = await fetch(`${url.origin}/healthz`, { signal: AbortSignal.timeout(60000) });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Máy chủ chưa sẵn sàng.');
      localStorage.setItem(configKey, url.origin);
      location.reload();
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  });
});

if (Capacitor.isNativePlatform()) {
  App.addListener('backButton', () => document.dispatchEvent(new Event('nutriai-back')));
}
