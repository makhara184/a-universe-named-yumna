import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createServiceClient,
  getBearerToken,
  getVerifiedUser,
  isAdminUser,
  readSecretContent,
  sanitizeSecretContent,
  setNoStore,
  signPrivatePhotos
} from './_lib/backend';
import { createPasswordRecord } from './_lib/secretHash';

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

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  setNoStore(res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const client = createServiceClient();
  if (!client) {
    res.status(503).json({
      code: 'BACKEND_NOT_CONFIGURED',
      error: 'Server environment variables are not configured.'
    });
    return;
  }

  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sign in first.' });
    return;
  }

  try {
    const user = await getVerifiedUser(client, token);
    if (!user) {
      res.status(401).json({ error: 'Your session has expired. Sign in again.' });
      return;
    }
    if (!(await isAdminUser(client, user))) {
      res.status(403).json({ error: 'This account is not an administrator.' });
      return;
    }

    if (req.method === 'GET') {
      const content = await readSecretContent(client);
      const photos = await signPrivatePhotos(client, content, 3600);
      res.status(200).json({ content, photos });
      return;
    }

    const body = readBody(req.body);
    const action = body.action;

    if (action === 'password') {
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 8 || password.length > 200) {
        res.status(400).json({ error: 'Use a password between 8 and 200 characters.' });
        return;
      }
      const record = createPasswordRecord(password);
      const { error } = await client.from('secret_config').upsert(
        {
          id: 1,
          password_hash: record.hash,
          salt: record.salt,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      );
      if (error) {
        console.error('secret_config upsert failed');
        res.status(500).json({ error: 'Could not save the secret password.' });
        return;
      }
      res.status(200).json({ ok: true });
      return;
    }

    if (action === 'content') {
      const content = sanitizeSecretContent(body.content);
      const { error } = await client.from('secret_content').upsert(
        {
          id: 1,
          data: content,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      );
      if (error) {
        console.error('secret_content upsert failed');
        res.status(500).json({ error: 'Could not save the private page content.' });
        return;
      }
      res.status(200).json({ ok: true, content });
      return;
    }

    res.status(400).json({ error: 'Unknown action.' });
  } catch (error) {
    console.error('Admin secret API failed:', error instanceof Error ? error.message : 'unknown error');
    res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
  }
}
