// Run with: npm run check:jwt
// Our JWKS verification only works if the project uses asymmetric signing keys.
import 'dotenv/config';

const ASYMMETRIC_ALGS = ['RS256', 'ES256', 'RS512', 'ES512'];

type Jwk = { kid?: string; alg?: string; kty?: string };

async function main(): Promise<void> {
  const raw = process.env.SUPABASE_URL;

  if (!raw) {
    console.error('SUPABASE_URL is not set. Add it to backend/.env and re-run.');
    process.exitCode = 1;
    return;
  }

  const url = `${raw.replace(/\/+$/, '')}/auth/v1/.well-known/jwks.json`;
  console.log(`Fetching ${url}\n`);

  let response: Response;
  try {
    response = await fetch(url);
  } catch (error) {
    console.error(`Could not reach the JWKS endpoint: ${(error as Error).message}`);
    console.error('Check that SUPABASE_URL is the project URL, e.g. https://abc123.supabase.co');
    process.exitCode = 1;
    return;
  }

  if (!response.ok) {
    console.error(`JWKS endpoint returned ${response.status} ${response.statusText}.`);
    process.exitCode = 1;
    return;
  }

  const { keys } = (await response.json()) as { keys?: Jwk[] };

  if (!keys || keys.length === 0) {
    console.error('No signing keys published, so this project still uses the old');
    console.error('HS256 shared secret and JWKS verification will reject every token.');
    console.error('');
    console.error('Fix: Supabase dashboard -> Project Settings -> JWT Keys, then switch');
    console.error('to an asymmetric key. Logged-in users stay logged in, since Supabase');
    console.error('keeps the old key around for verification during the switch.');
    process.exitCode = 1;
    return;
  }

  console.log(`Found ${keys.length} signing key(s):`);
  for (const key of keys) {
    console.log(`  kid=${key.kid ?? '(none)'}  alg=${key.alg ?? '(none)'}  kty=${key.kty ?? '(none)'}`);
  }

  const asymmetric = keys.filter((key) => key.alg && ASYMMETRIC_ALGS.includes(key.alg));

  console.log('');
  if (asymmetric.length > 0) {
    console.log('OK: asymmetric signing is on, so the jose JWKS middleware will work.');
  } else {
    console.error('Keys are published but none use an asymmetric algorithm.');
    console.error(`Expected one of: ${ASYMMETRIC_ALGS.join(', ')}`);
    process.exitCode = 1;
  }
}

main();
