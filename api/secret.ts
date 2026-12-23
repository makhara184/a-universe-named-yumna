import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createServiceClient,
  getClientKey,
  readSecretContent,
  sanitizeSecretContent,
  setNoStore,
  signPrivatePhotos
} from './_lib/backend';
import { AttemptLimiter } from './_lib/secretHash';
import { verifySecretPhrase } from './_lib/secretPhrase';

const limiter = new AttemptLimiter(10, 10 * 60 * 1000);

function readBody(body: unknown): Record<string, unknown> {
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  setNoStore(res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const body = readBody(req.body);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!password.trim() || password.length > 200) {
    res.status(400).json({ error: 'Enter the secret word to open this door.' });
    return;
  }

  const clientKey = getClientKey(req);
  if (limiter.isBlocked(clientKey)) {
    res.status(429).json({
      error: 'Too many attempts. Please wait a few minutes and try again.'
    });
    return;
  }

  try {
    const client = createServiceClient();
    let record: { password_hash?: string | null; salt?: string | null } | null = null;

    if (client) {
      const { data, error: configError } = await client
        .from('secret_config')
        .select('password_hash, salt')
        .eq('id', 1)
        .maybeSingle();

      if (configError) {
        console.error('secret_config read failed');
        res.status(503).json({ error: 'The door is resting for a moment. Please try again shortly.' });
        return;
      }
      record = data ?? null;
    }

    const valid = verifySecretPhrase(password, record);
    if (!valid) {
      limiter.fail(clientKey);
      await wait(350);
      res.status(401).json({ error: 'That is not the secret word. Take a breath and try again.' });
      return;
    }

    limiter.succeed(clientKey);

    // The private room works from the built-in letter even before the diary
    // keeper connects a database; saved words and photographs load when present.
    const content = client ? await readSecretContent(client) : sanitizeSecretContent({});
    const photos = client ? await signPrivatePhotos(client, content, 3600) : [];
    res.status(200).json({ content, photos });
  } catch (error) {
    console.error('Secret gate failed:', error instanceof Error ? error.message : 'unknown error');
    res.status(500).json({ error: 'The private door could not open right now. Please try again.' });
  }
}
