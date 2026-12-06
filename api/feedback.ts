import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleSubmitFeedback } from '../server/handlers';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const result = await handleSubmitFeedback(req.body);
  return res.status(result.status).json(result.body);
}
