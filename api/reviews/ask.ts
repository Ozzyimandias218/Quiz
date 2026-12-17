import type { IncomingMessage, ServerResponse } from 'node:http';
import { queryGameReviews, ReviewQueryError, type ReviewQueryInput } from '../_lib/reviewQuery';

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelLikeRequest): Promise<Partial<ReviewQueryInput> | undefined> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body) as Partial<ReviewQueryInput>;
    }
    if (Buffer.isBuffer(req.body)) {
      return JSON.parse(req.body.toString('utf8')) as Partial<ReviewQueryInput>;
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return req.body as Partial<ReviewQueryInput>;
    }
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > 65536) {
      throw new ReviewQueryError('Request payload is too large.', 413);
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return undefined;
  return JSON.parse(raw) as Partial<ReviewQueryInput>;
}

export default async function handler(req: VercelLikeRequest, res: ServerResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const question = typeof body?.question === 'string' ? body.question.trim() : '';
    const gameTitle = typeof body?.gameTitle === 'string' ? body.gameTitle.trim() : '';

    if (!question || question.length < 3) {
      sendJson(res, 400, { error: 'Enter a question at least 3 characters long.' });
      return;
    }

    if (question.length > 500) {
      sendJson(res, 400, { error: 'Keep questions under 500 characters.' });
      return;
    }

    if (gameTitle.length > 120) {
      sendJson(res, 400, { error: 'Keep the game title under 120 characters.' });
      return;
    }

    const result = await queryGameReviews({
      gameTitle: gameTitle || undefined,
      question,
      archiveNotes: body?.archiveNotes,
    });

    sendJson(res, 200, result);
  } catch (err: unknown) {
    if (err instanceof ReviewQueryError) {
      sendJson(res, err.statusCode, { error: err.message });
      return;
    }
    if (err instanceof SyntaxError) {
      sendJson(res, 400, { error: 'Invalid JSON request body.' });
      return;
    }
    console.error('Review query failure:', err);
    sendJson(res, 500, { error: 'Unexpected server error while looking up reviews.' });
  }
}
