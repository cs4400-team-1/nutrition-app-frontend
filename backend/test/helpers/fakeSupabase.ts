// A fake Supabase. It serves a public key so the tests can make real tokens.
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';

const KID = 'test-key';
const JWKS_PATH = '/.well-known/jwks.json';

export const TEST_SUBJECT = '11111111-1111-4111-8111-111111111111';
export const TEST_EMAIL = 'test@example.com';

export type FakeSupabase = {
  baseUrl: string;
  signToken(expiresAt?: string): Promise<string>;
  signWithUnknownKey(): Promise<string>;
  close(): Promise<void>;
};

export async function startFakeSupabase(): Promise<FakeSupabase> {
  const { privateKey, publicKey } = await generateKeyPair('RS256', { extractable: true });

  const jwks = JSON.stringify({
    keys: [{ ...(await exportJWK(publicKey)), kid: KID, alg: 'RS256', use: 'sig' }],
  });

  const server = http.createServer((req, res) => {
    if (req.url === JWKS_PATH) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(jwks);
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  function build(expiresAt: string) {
    return new SignJWT({ email: TEST_EMAIL, token_use: 'id' })
      .setProtectedHeader({ alg: 'RS256', kid: KID })
      .setIssuedAt()
      .setIssuer(`${baseUrl}`)
      .setAudience('test-client-id')
      .setExpirationTime(expiresAt)
      .setSubject(TEST_SUBJECT);
  }

  return {
    baseUrl,

    signToken(expiresAt = '5m') {
      return build(expiresAt).sign(privateKey);
    },

    async signWithUnknownKey() {
      const stranger = await generateKeyPair('RS256', { extractable: true });
      return build('5m').sign(stranger.privateKey);
    },

    close() {
      return new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    },
  };
}
