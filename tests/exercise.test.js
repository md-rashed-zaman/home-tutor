import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, matches } from '../public/exercise.js';

test('fill: blanks, alternatives and multiple blanks', () => {
  const { items } = parse('fill', 'I saw ___ owl in ___ tree. = an ; a | the\nOpposite of happy = sad | unhappy');
  assert.deepEqual(items[0].answers, [['an'], ['a', 'the']]);
  assert.equal(items[0].parts.length, 3);
  assert.equal(items[1].parts.length, 2); // no ___ -> one input after the prompt
  assert.ok(matches(' The ', items[0].answers[1]));
  assert.ok(matches('Unhappy.', items[1].answers[0]));
});

test('fill: blank/answer count mismatch fails the build', () => {
  assert.throws(() => parse('fill', 'I ___ to ___ school. = go'), /2 blank/);
});

test('choice: starred option is correct', () => {
  const { items } = parse('choice', 'Which is a proper noun? = book | *Dhaka | river');
  assert.equal(items[0].correct, 1);
  assert.deepEqual(items[0].options, ['book', 'Dhaka', 'river']);
  assert.throws(() => parse('choice', 'Q = a | b'), /marked with \*/);
});

test('rewrite: strict on case and punctuation, lenient on spaces and curly quotes', () => {
  const { items } = parse('rewrite', 'please dont shout = Please don\'t shout.');
  assert.ok(matches('Please  don’t shout.', items[0].answers, true));
  assert.ok(!matches('please don\'t shout.', items[0].answers, true));
  assert.ok(!matches('Please dont shout.', items[0].answers, true));
});

test('order keeps author order as the answer', () => {
  assert.deepEqual(parse('order', 'b\n\na\n').items, ['b', 'a']);
  assert.throws(() => parse('order', 'only one'), /at least 2/);
});

test('a line containing " = " inside the prompt splits on the last one', () => {
  const { items } = parse('rewrite', 'In maths, 2 + 2 = 4 is true = In maths, 2 + 2 = 4 is true.');
  assert.equal(items[0].prompt, 'In maths, 2 + 2 = 4 is true = In maths, 2 + 2');
  // documented limit: an answer cannot itself contain " = "
});
