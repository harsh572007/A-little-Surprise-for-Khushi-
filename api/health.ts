import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleHealth } from '../server/handlers';

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const result = await handleHealth();
  res.status(result.status).json(result.body);
}
