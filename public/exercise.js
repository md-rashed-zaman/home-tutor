// Exercise format shared by the build (parse) and the browser (check).
// Syntax is documented in AUTHORING.md.

export const TYPES = ['fill', 'choice', 'order', 'rewrite'];

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean);

function splitAnswer(line, type) {
  const i = line.lastIndexOf(' = ');
  if (i < 0) throw new Error(`${type} exercise line has no " = answer": ${line}`);
  return [line.slice(0, i).trim(), line.slice(i + 3).trim()];
}

const alts = (s) => s.split('|').map((a) => a.trim()).filter(Boolean);

export function parse(type, text) {
  if (type === 'order') {
    const items = lines(text);
    if (items.length < 2) throw new Error('order exercise needs at least 2 lines');
    return { items };
  }
  return {
    items: lines(text).map((line) => {
      const [prompt, answer] = splitAnswer(line, type);
      if (type === 'fill') {
        const parts = prompt.split('___');
        const answers = answer.split(';').map(alts);
        const blanks = Math.max(parts.length - 1, 1);
        if (answers.length !== blanks) throw new Error(`fill line has ${blanks} blank(s) but ${answers.length} answer(s): ${line}`);
        return { parts: parts.length > 1 ? parts : [prompt + ' ', ''], answers };
      }
      if (type === 'choice') {
        const options = alts(answer);
        const correct = options.findIndex((o) => o.startsWith('*'));
        if (correct < 0) throw new Error(`choice line has no option marked with *: ${line}`);
        return { prompt, options: options.map((o) => o.replace(/^\*/, '')), correct };
      }
      if (type === 'rewrite') return { prompt, answers: alts(answer) };
      throw new Error(`unknown exercise type: ${type}`);
    }),
  };
}

// strict keeps case and punctuation (rewrite tasks test exactly those).
export function norm(s, strict = false) {
  let t = String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  if (!strict) t = t.toLowerCase().replace(/[.!?]+$/, '');
  return t;
}

export const matches = (given, accepted, strict = false) =>
  accepted.some((a) => norm(a, strict) === norm(given, strict));
