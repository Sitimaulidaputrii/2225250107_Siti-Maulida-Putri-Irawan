/**
 * Netlify Function: /api/pendamping/status dan /api/pendamping/tanya (Tanya Sungi).
 * Kunci Gemini dibaca dari variabel lingkungan Netlify GEMINI_API_KEY — tidak pernah sampai ke browser.
 */
import { tanggapi } from '../sungi-inti.mjs';

const BACA = ['GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_MODEL_CADANGAN', 'AI_BATAS_PER_SISWA', 'AI_BATAS_HARIAN'];

export default async (req, context) => {
  const env = Object.fromEntries(BACA.map((k) => [k, globalThis.Netlify?.env?.get(k) ?? process.env[k]]).filter(([, v]) => v != null));
  return tanggapi(req, { env, ip: context?.ip });
};

export const config = { path: ['/api/pendamping/status', '/api/pendamping/tanya'] };
