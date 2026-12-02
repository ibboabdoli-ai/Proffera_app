import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
import { getAuth } from '@/lib/auth';

it('signs the company user in, restores the session from its cookie and revokes it on logout', async () => {
  const database = 'postgresql://postgres:postgres@127.0.0.1:55432/proffera_mobile_qa';
  expect(process.env.PROFFERA_MOBILE_FIXTURE_DATABASE_URL === database).toBe(true);
  const origin = 'http://localhost:3000';
  vi.stubEnv('DATABASE_URL', database);
  vi.stubEnv('VERCEL_ENV', 'development');
  vi.stubEnv('BETTER_AUTH_SECRET', randomUUID());
  vi.stubEnv('BETTER_AUTH_URL', origin);
  const client = new Client({ connectionString: database });
  try {
    await client.connect();
    await client.query(await readFile('db/migrations/20260616_0001_better_auth_core_schema.sql', 'utf8'));
    const auth = getAuth();
    const email = 'mobile-' + randomUUID() + '@example.invalid';
    const password = randomUUID();
    await auth.api.signUpEmail({ body: { name: 'Mobile test', email, password } });
    const post = (path: string, body: object, cookie = '') => auth.handler(new Request(origin + '/api/auth/' + path, {
      method: 'POST', headers: { origin, 'content-type': 'application/json', cookie }, body: JSON.stringify(body),
    }));
    const session = (cookie: string) => auth.handler(new Request(origin + '/api/auth/get-session', { headers: { cookie } }));
    expect((await post('sign-in/email', { email, password: randomUUID() })).ok).toBe(false);
    const login = await post('sign-in/email', { email, password, rememberMe: true });
    expect(login.ok).toBe(true);
    const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    expect(Boolean(cookie)).toBe(true);
    expect((await (await session(cookie)).json())?.user?.email).toBe(email);
    expect((await post('sign-out', {}, cookie)).ok).toBe(true);
    expect(await (await session(cookie)).json()).toBeNull();
  } finally {
    await client.end();
    vi.unstubAllEnvs();
  }
}, 30_000);
