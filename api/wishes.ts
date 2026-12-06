import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleCreateWish, handleGetWishes } from '../server/handlers';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const result = await handleGetWishes();
    return res.status(result.status).json(result.body);
  }

  if (req.method === 'POST') {
    const result = await handleCreateWish(req.body);
    return res.status(result.status).json(result.body);
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ success: false, error: 'Method not allowed' });
}
