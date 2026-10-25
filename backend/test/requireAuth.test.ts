import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { NextFunction, Request, Response } from 'express';
import { requireAuth } from '../auth/requireAuth';

function runWithHeader(authorization?: string) {
  let status: number | undefined;
  let nextCalls = 0;

  const res = {
    status(code: number) {
      status = code;
      return res;
    },
    json() {
      return res;
    },
  };

  const req = {
    headers: authorization === undefined ? {} : { authorization },
  } as Request;

  const next = (() => {
    nextCalls += 1;
  }) as NextFunction;

  return requireAuth(req, res as unknown as Response, next).then(() => ({ status, nextCalls }));
}

test('rejects a request with no authorization header', async () => {
  const result = await runWithHeader();

  assert.equal(result.status, 401);
  assert.equal(result.nextCalls, 0);
});

test('rejects a non-bearer scheme', async () => {
  const result = await runWithHeader('Basic dXNlcjpwYXNz');

  assert.equal(result.status, 401);
  assert.equal(result.nextCalls, 0);
});
