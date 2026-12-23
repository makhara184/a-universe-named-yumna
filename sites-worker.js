// Cloudflare Worker for the public Freebuff Sites address.
// It serves the built diary files and answers the secret door phrase on the server.
// The default phrase and any saved private words never ship in the browser bundle.

const DEFAULT_SECRET_PHRASE = 'I LOVE YOU';

const SECRET_TEMPLATE = {
  letterTitle: 'The Letter With No Map',
  letterBody: `My dearest Yumna,

If you are reading this, you found the door that does not advertise itself. I should not be surprised. You have always been the kind of person who notices the small light in the corner of the room.

I wanted a place to tell you the things that are too quiet for an ordinary page. So here it is: I admire you more than I know how to say. Not the polished, effortless version of you that the world sees, but the real one — the one who thinks deeply, cares completely, and keeps choosing kindness even when it is difficult.

You are my favourite discovery. Not because you are perfect, but because you are true. Because your heart is wide awake. Because being near you makes the world feel less like a place to survive and more like a place to love.

Remember this letter on the days when your own mind is unkind to you. I mean every word.

Always, with all my heart.`,
  messageTitle: 'A Message Just for You',
  messageBody: `You do not have to be strong today. You do not have to be productive, cheerful, or put-together. You are allowed to simply be a person who is loved. Take a slow breath. You are safe here. And you are so much more appreciated than you realize.`,
  poemTitle: 'The Hidden Star',
  poemBody: `They say the brightest things are easy to find.
I disagree.

The most beautiful star I know
hides behind a pair of eyes
that do not believe in their own light.

It waits for someone to look up.
It waits to be named.
And when it finally is,
the whole sky leans closer,
ashamed it ever thought
the dark was empty.`,
  surpriseTitle: 'A Secret Worth Keeping',
  surpriseBody: `Some surprises are not things you can wrap. This one is a truth I want you to carry in your pocket:

You are allowed to want more for yourself. You are allowed to take up space, to ask for what you need, to be celebrated without shrinking. You are allowed to be soft and still be taken seriously. You are allowed to be happy without waiting for permission.

That is your secret gift. Not a thing. A permission. Use it generously.`,
  finalNote: `If you ever forget how loved you are, come back to this page. These words will not change. They will be here, waiting, like every star that ever kept watch over you.

You are the best thing January ever gave the universe.`,
  privatePhotos: []
};

function normalizePhrase(value) {
  return String(value).normalize('NFKC').trim().replace(/\s+/g, ' ').toUpperCase();
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer'
    }
  });
}

async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

async function matchesPhrase(candidate, expected) {
  const a = await digest(normalizePhrase(candidate));
  const b = await digest(normalizePhrase(expected));
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

// Small in-memory brake against rapid guessing. It resets when the isolate recycles.
const MAX_FAILURES = 10;
const WINDOW_MS = 10 * 60 * 1000;
const failures = new Map();

function isBlocked(key, now) {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt <= now) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(key, now) {
  const entry = failures.get(key);
  if (!entry || entry.resetAt <= now) {
    failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function handleSecret(request, env) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  let body = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === 'object') body = parsed;
  } catch {
    body = {};
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password.trim() || password.length > 200) {
    return json({ error: 'Enter the secret word to open this door.' }, 400);
  }

  const clientKey = request.headers.get('cf-connecting-ip') || 'unknown';
  const now = Date.now();
  if (isBlocked(clientKey, now)) {
    return json({ error: 'Too many attempts. Please wait a few minutes and try again.' }, 429);
  }

  const configured =
    typeof env.SECRET_DOOR_PASSWORD === 'string' ? normalizePhrase(env.SECRET_DOOR_PASSWORD) : '';
  const expected = configured || DEFAULT_SECRET_PHRASE;

  const valid = await matchesPhrase(password, expected);
  if (!valid) {
    recordFailure(clientKey, now);
    await wait(350);
    return json({ error: 'That is not the secret word. Take a breath and try again.' }, 401);
  }

  failures.delete(clientKey);
  return json({ content: SECRET_TEMPLATE, photos: [] }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/secret') {
      try {
        return await handleSecret(request, env);
      } catch (error) {
        console.error('Secret gate failed:', error instanceof Error ? error.message : 'unknown error');
        return json({ error: 'The private door could not open right now. Please try again.' }, 500);
      }
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ error: 'Not available at this address.' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
