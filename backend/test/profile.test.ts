import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { createProfileRouter, type ProfileStore } from '../routes/profile';
import {
  startFakeSupabase,
  TEST_EMAIL,
  TEST_SUBJECT,
  type FakeSupabase,
} from './helpers/fakeSupabase';

type Row = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  active: boolean;
};

type UpsertArgs = {
  where: { id: string };
  create: { id: string; email: string; name: string };
};

function row(): Row {
  return {
    id: TEST_SUBJECT,
    email: TEST_EMAIL,
    name: 'Test User',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    active: true,
  };
}

function fakeStore(found: Row | null = row()) {
  const upserts: UpsertArgs[] = [];

  const store = {
    user: {
      async upsert(args: UpsertArgs) {
        upserts.push(args);
        return { ...row(), ...args.create };
      },
      async findUnique() {
        return found;
      },
    },
  };

  return { store: store as unknown as ProfileStore, upserts };
}

async function startServer(store: ProfileStore) {
  const app = express();
  app.use(express.json());
  app.use(createProfileRouter(store));

  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));

  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

let supabase: FakeSupabase;

before(async () => {
  supabase = await startFakeSupabase();
  process.env.COGNITO_USER_POOL_ID = 'us-west-2_testpool';
  process.env.COGNITO_CLIENT_ID = 'test-client-id';
  process.env.COGNITO_ISSUER_OVERRIDE = supabase.baseUrl;
});


after(() => supabase.close());

test('POST rejects a request with no token', async (t) => {
  const fake = fakeStore();
  const server = await startServer(fake.store);
  t.after(() => server.close());

  const response = await fetch(`${server.origin}/api/profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });

  assert.equal(response.status, 401);
  assert.equal(fake.upserts.length, 0);
});

test('POST creates the profile from the token', async (t) => {
  const fake = fakeStore();
  const server = await startServer(fake.store);
  t.after(() => server.close());

  const response = await fetch(`${server.origin}/api/profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await supabase.signToken()}`,
    },
    body: JSON.stringify({ name: 'Test User' }),
  });

  assert.equal(response.status, 200);
  assert.equal(fake.upserts[0]!.create.id, TEST_SUBJECT);
  assert.equal(fake.upserts[0]!.create.name, 'Test User');
});

test('POST ignores an id and email sent in the body', async (t) => {
  const fake = fakeStore();
  const server = await startServer(fake.store);
  t.after(() => server.close());

  await fetch(`${server.origin}/api/profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await supabase.signToken()}`,
    },
    body: JSON.stringify({ id: '99999999-9999-4999-8999-999999999999', email: 'other@example.com' }),
  });

  assert.equal(fake.upserts[0]!.create.id, TEST_SUBJECT);
  assert.equal(fake.upserts[0]!.create.email, TEST_EMAIL);
});

test('GET returns the profile', async (t) => {
  const server = await startServer(fakeStore().store);
  t.after(() => server.close());

  const response = await fetch(`${server.origin}/api/profile`, {
    headers: { Authorization: `Bearer ${await supabase.signToken()}` },
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).id, TEST_SUBJECT);
});

test('GET returns 404 when there is no profile', async (t) => {
  const server = await startServer(fakeStore(null).store);
  t.after(() => server.close());

  const response = await fetch(`${server.origin}/api/profile`, {
    headers: { Authorization: `Bearer ${await supabase.signToken()}` },
  });

  assert.equal(response.status, 404);
});
