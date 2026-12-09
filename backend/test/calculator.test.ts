import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateIngredientGrams } from '../routes/process-recipe';

type P = { unit: string; amount: number; grams: number };

const run = (
  items: Record<string, { fdcId: number | null; unit?: string | null; amount?: any; skipParsed?: boolean }>,
  portions: Record<number, P[]> = {},
) =>
  calculateIngredientGrams(
    new Map(Object.entries(items).map(([id, v]) => [id, v.fdcId])),
    new Map(
      Object.entries(items)
        .filter(([, v]) => !v.skipParsed)
        .map(([id, v]) => [id, { name: id, unit: v.unit ?? null, amount: v.amount ?? null } as any]),
    ),
    new Map(Object.entries(portions).map(([k, v]) => [Number(k), v])),
  );


const close = (actual: number | undefined, expected: number, eps = 0.01) => {
  assert.ok(actual !== undefined, `expected ~${expected}, got undefined`);
  assert.ok(Math.abs(actual - expected) < eps, `expected ~${expected}, got ${actual}`);
};

const CUP: P = { unit: 'cup', amount: 1, grams: 107 };
const TBSP: P = { unit: 'tablespoon', amount: 1, grams: 7 };
const CLOVE: P = { unit: 'clove', amount: 1, grams: 5 };

describe('calculateIngredientGrams', () => {
  describe('mass units convert directly', () => {
    it('g stays g', async () => {
      close((await run({ a: { fdcId: 1, unit: 'g', amount: 200 } })).get('a'), 200);
    });

    it('kg to g', async () => {
      close((await run({ a: { fdcId: 1, unit: 'kg', amount: 1 } })).get('a'), 1000);
    });

    it('oz to g', async () => {
      close((await run({ a: { fdcId: 1, unit: 'oz', amount: 8 } })).get('a'), 226.8, 0.1);
    });

    it('ignores portions even when they exist', async () => {
      const r = await run({ a: { fdcId: 1, unit: 'g', amount: 100 } }, { 1: [CUP] });
      close(r.get('a'), 100);
    });
  });

  describe('portion conversion', () => {
    it('same unit: amount x grams per portion', async () => {
      const r = await run({ a: { fdcId: 1, unit: 'cup', amount: 2 } }, { 1: [CUP] });
      close(r.get('a'), 214);
    });

    it('divides by the portion amount', async () => {
      const r = await run(
        { a: { fdcId: 1, unit: 'cup', amount: 1 } },
        { 1: [{ unit: 'cup', amount: 0.5, grams: 50 }] },
      );
      close(r.get('a'), 100);
    });

    it('converts across volume units (1 cup via a tablespoon portion)', async () => {
      // 1 US cup = 16 tbsp -> 16 x 7 = 112 g
      const r = await run({ a: { fdcId: 1, unit: 'cup', amount: 1 } }, { 1: [TBSP] });
      close(r.get('a'), 112, 0.5);
    });

    it('matches non-measure units after trim + lowercase', async () => {
      const r = await run({ a: { fdcId: 1, unit: '  Clove ', amount: 3 } }, { 1: [CLOVE] });
      close(r.get('a'), 15);
    });

    it('skips incompatible portions and uses the first convertible one', async () => {
      const r = await run({ a: { fdcId: 1, unit: 'cup', amount: 1 } }, { 1: [CLOVE, TBSP] });
      close(r.get('a'), 112, 0.5);
    });

    it('when several portions work, the first one wins', async () => {
      const r = await run({ a: { fdcId: 1, unit: 'cup', amount: 1 } }, { 1: [CUP, TBSP] });
      close(r.get('a'), 107);
    });
  });

  describe('ingredients left out of the result', () => {
    const cases: [string, Parameters<typeof run>[0], Record<number, P[]>][] = [
      ['null fdcId', { a: { fdcId: null, unit: 'cup', amount: 1 } }, { 1: [CUP] }],
      ['no parsed ingredient', { a: { fdcId: 1, skipParsed: true } }, { 1: [CUP] }],
      ['null amount', { a: { fdcId: 1, unit: 'cup', amount: null } }, { 1: [CUP] }],
      ['null unit', { a: { fdcId: 1, unit: null, amount: 2 } }, { 1: [CUP] }],
      ['no portions for the fdcId', { a: { fdcId: 1, unit: 'cup', amount: 1 } }, {}],
      ['only incompatible portions', { a: { fdcId: 1, unit: 'cup', amount: 1 } }, { 1: [CLOVE] }],
      ['unrecognized unit, no exact match', { a: { fdcId: 1, unit: 'pinch', amount: 1 } }, { 1: [CUP] }],
    ];

    for (const [name, items, portions] of cases) {
      it(`skips: ${name}`, async () => {
        assert.equal((await run(items, portions)).has('a'), false);
      });
    }
  });

  describe('whole-map behavior', () => {
    it('returns an empty map for empty input', async () => {
      assert.equal((await run({})).size, 0);
    });

    it('keys results by ingredient id and handles a mix', async () => {
      const r = await run(
        {
          flour: { fdcId: 1, unit: 'cup', amount: 2 },
          butter: { fdcId: 2, unit: 'g', amount: 170 },
          mystery: { fdcId: null, unit: 'cup', amount: 1 },
          salt: { fdcId: 3, unit: 'tsp', amount: null },
        },
        { 1: [CUP] },
      );
      close(r.get('flour'), 214);
      close(r.get('butter'), 170);
      assert.deepEqual([...r.keys()].sort(), ['butter', 'flour']);
    });

    it('resolves a range amount (assumes midpoint: 1-3 cup = 2 cup)', async () => {
      const r = await run(
        { a: { fdcId: 1, unit: 'cup', amount: { min: 1, max: 3 } } },
        { 1: [CUP] },
      );
      close(r.get('a'), 214);
    });
  });

  // describe('bad data and portion priority', () => {
  //   it('prefers the exact unit over a converted one', async () => {
  //     // CUP is first, but an ingredient in tablespoons should use TBSP directly
  //     const r = await run({ a: { fdcId: 1, unit: 'tablespoon', amount: 1 } }, { 1: [CUP, TBSP] });
  //     close(r.get('a'), 7);
  //   });

  //   it('skips a blank unit', async () => {
  //     const r = await run({ a: { fdcId: 1, unit: '  ', amount: 2 } }, { 1: [CUP] });
  //     assert.equal(r.has('a'), false);
  //   });
  // });
});

