import './style.css';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const gasUrl = import.meta.env.VITE_GAS_URL;

const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

async function postToAppsScript(payload) {
  if (!gasUrl) {
    throw new Error('VITE_GAS_URL belum diisi di .env.local');
  }

  // Apps Script Web App biasanya paling aman pakai text/plain untuk menghindari preflight CORS rumit
  const res = await fetch(gasUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

const app = document.querySelector('#app');
app.innerHTML = `
  <main style="font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 16px;">
    <h1>Web App Saya</h1>
    <p id="status">Memeriksa konfigurasi...</p>
    <button id="btn-gas" type="button">Tes Kirim ke Apps Script</button>
    <pre id="output" style="background:#f4f4f5; padding:12px; border-radius:8px; margin-top:16px;"></pre>
  </main>
`;

const statusEl = document.querySelector('#status');
const outputEl = document.querySelector('#output');

statusEl.textContent = supabase
  ? 'Supabase siap (env terbaca).'
  : 'Supabase belum aktif — isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.local.';

document.querySelector('#btn-gas').addEventListener('click', async () => {
  outputEl.textContent = 'Mengirim...';
  try {
    const result = await postToAppsScript({
      action: 'ping',
      from: 'localhost-vite',
      timestamp: new Date().toISOString(),
    });
    outputEl.textContent = JSON.stringify(result, null, 2);
  } catch (err) {
    outputEl.textContent = `Error: ${err.message}`;
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.error('SW gagal daftar:', err);
    });
  });
}