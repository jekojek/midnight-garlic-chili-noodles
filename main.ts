// Midnight Pantry Rescue Recipe Cards — make.fun program/v1.
// One structured recipe card, 600-950 characters across several
// lines: ingredients with exact ratios, a step-by-step method a
// bleary-eyed cook can follow in one pass, and one pro tip.
// Deterministic: no network, no clock, no randomness.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CARD = [
  'MIDNIGHT GARLIC-CHILI NOODLES (serves 1, 10 min)',
  'You need: 100g spaghetti, 2 tbsp olive oil, 3 garlic cloves sliced, 1 tsp chili flakes, 1 tsp soy sauce, 1 tsp sugar, 1 egg, black pepper.',
  '1. Boil pasta in well-salted water 1 minute less than the packet says; save 150ml pasta water.',
  '2. Meanwhile warm oil on low, add garlic and chili, cook 2 minutes until pale gold, never brown.',
  '3. Drain pasta into the pan with soy, sugar and 100ml pasta water; toss 1 minute until glossy.',
  '4. Off the heat, crack in the egg and toss fast 30 seconds for a silky sauce; loosen with splashes of pasta water.',
  'Pro tip: the starchy water, not more oil, is what makes it cling like a restaurant sauce.',
].join('\n');

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkCard(text: string): number {
  const chars = [...text].length;
  if (chars < 600 || chars > 950) fail(`card is ${chars} characters, brief wants 600..950`);
  if (text.trim().length === 0) fail('card must not be blank');
  if (/[\u0000-\u001f\u007f]/.test(text.replaceAll('\n', ''))) {
    fail('card contains control characters');
  }
  const lines = text.split('\n');
  if (lines.length !== 7) fail(`card must be 7 lines, got ${lines.length}`);
  if (lines.some((line) => line.trim().length === 0)) fail('card has a blank line');
  // Structure in cooking order: title, ingredients, steps 1-4, tip.
  const required = [
    'MIDNIGHT GARLIC-CHILI NOODLES (serves 1, 10 min)',
    'You need: 100g spaghetti',
    '1. Boil pasta',
    '2. Meanwhile warm oil on low',
    '3. Drain pasta into the pan',
    '4. Off the heat, crack in the egg',
    'Pro tip: the starchy water',
  ];
  required.forEach((part, i) => {
    if (!lines[i].startsWith(part)) fail(`line ${i + 1} must start with: ${part}`);
  });
  // Exact ratios and timings a tired cook never has to guess.
  for (const measure of ['2 tbsp olive oil', '1 tsp chili flakes', '150ml pasta water',
    '100ml pasta water', '2 minutes', 'toss 1 minute', '30 seconds']) {
    if (!text.includes(measure)) fail(`card is missing measure: ${measure}`);
  }
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, CARD + '\n', 'utf8');

const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkCard(text);
console.log(`entry.txt written: ${chars}/1000 characters`);
console.log(text);
