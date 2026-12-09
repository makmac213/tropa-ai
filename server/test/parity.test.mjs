// The server's side of the rules the kit's Python code has too: run with `npm test` in server/.
// The cases are in tests/parity.json; tests/test_parity.py runs the same cases against the kit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { WAKE_DEFAULTS, isAck, cleanAgentOptions } = require('../lib/rules.js');
const P = JSON.parse(readFileSync(new URL('../../tests/parity.json', import.meta.url), 'utf8'));
const drop = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== '_about'));

test('defaults are the same as the kit\'s', () => {
  for (const [k, v] of Object.entries(drop(P.defaults))) assert.deepEqual(WAKE_DEFAULTS[k], v, k);
});
test('isAck', () => {
  for (const [text, want] of P.ack.cases) assert.equal(isAck(text), want, JSON.stringify(text));
});
test('cleanAgentOptions', () => {
  for (const [tool, input, want] of P.agent_options.cases) assert.deepEqual(cleanAgentOptions(input, tool), want, `${tool} ${JSON.stringify(input)}`);
});
