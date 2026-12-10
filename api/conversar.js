/* POST /api/conversar  { perfil, historial } → { texto, colgar } */
import { conversar, responder } from '../lib/yaya-ai.mjs';

export const config = { maxDuration: 30 };

export default function handler(req, res) {
  return responder(req, res, conversar);
}
