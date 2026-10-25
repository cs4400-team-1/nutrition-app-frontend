import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { TokenVerificationError, verifyAccessToken } from '../auth/tokenVerifier';
import {
  startFakeSupabase,
  TEST_EMAIL,
  TEST_SUBJECT,
  type FakeSupabase,
} from './helpers/fakeSupabase';

let supabase: FakeSupabase;

before(async () => {
  supabase = await startFakeSupabase();
  process.env.SUPABASE_URL = supabase.baseUrl;
});

after(() => supabase.close());

test('accepts a valid token and returns the id and email', async () => {
  const user = await verifyAccessToken(await supabase.signToken());

  assert.deepEqual(user, { id: TEST_SUBJECT, email: TEST_EMAIL });
});

test('rejects an expired token', async () => {
  await assert.rejects(verifyAccessToken(await supabase.signToken('-1m')), TokenVerificationError);
});

test('rejects a token signed by the wrong key', async () => {
  await assert.rejects(
    verifyAccessToken(await supabase.signWithUnknownKey()),
    TokenVerificationError,
  );
});
