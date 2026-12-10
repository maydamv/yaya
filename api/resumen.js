/* POST /api/resumen  { perfil, historial } → resumen de la llamada para la familia */
import { resumir, responder } from '../lib/yaya-ai.mjs';

export const config = { maxDuration: 60 };

export default function handler(req, res) {
  return responder(req, res, resumir);
}
