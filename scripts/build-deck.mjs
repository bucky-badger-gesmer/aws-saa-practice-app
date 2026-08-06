// Deck converter: questions/*.md -> src/data/deck.ts
//
// One markdown file per question, named by number (01.md, 02.md, ...).
// The id is derived from the file name (01.md -> saa-01); the deck order
// follows the numeric order of the file names.
//
// Authoring format (inside each file):
//   ### <prompt — may span lines until the first option>
//
//   - [ ] <option text — continuation lines must be indented>
//     Rationale: <why this option is wrong — optional, indented>
//   - [x] <correct option — at least one; multiple [x] = select-multiple question>
//
//   Explanation: <overall explanation — may span lines>
//   Reference: <url — optional, may repeat for multiple references>
//
//   Domain: <exam domain, required — e.g. Design Secure Architectures>
//
// Rationale/continuation lines may use any indentation; bullets,
// Explanation/Reference/Domain must start at column 0. One blank line
// between Reference and Domain is the house style.
//
// Run: node scripts/build-deck.mjs   (or `npm run build:deck`)

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const questionsDir = process.env.QUESTIONS_DIR ?? join(root, 'questions');
const outFile = process.env.DECK_OUT ?? join(root, 'src', 'data', 'deck.ts');

function parseQuestions(text, file) {
  const lines = text.split(/\r?\n/);
  const questions = [];
  const errors = [];

  let current = null;
  let option = null;
  let mode = 'none'; // none | prompt | option | rationale | explanation

  const finishOption = () => {
    if (option) {
      option.text = option.text.trim();
      if (option.text) current.options.push(option);
      option = null;
    }
  };

  const finishQuestion = () => {
    finishOption();
    if (!current) return;
    const correct = current.options.filter((o) => o.isCorrect);
    if (!current.prompt.trim())
      errors.push({ file, line: current.line, message: 'missing prompt' });
    if (!current.domain)
      errors.push({ file, line: current.line, message: 'missing Domain:' });
    if (current.options.length < 2)
      errors.push({
        file,
        line: current.line,
        message: 'fewer than 2 options',
      });
    if (correct.length === 0)
      errors.push({
        file,
        line: current.line,
        message: 'no correct option ([x])',
      });
    if (!current.explanation.trim())
      errors.push({ file, line: current.line, message: 'missing explanation' });
    current.multiSelect = correct.length > 1;
    questions.push(current);
    current = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trimEnd();
    const trimmed = line.trim();
    const lineNumber = i + 1;

    if (trimmed.startsWith('### ')) {
      finishQuestion();
      current = {
        line: lineNumber,
        domain: '',
        prompt: trimmed.slice(4).trim(),
        options: [],
        explanation: '',
        references: [],
      };
      mode = 'prompt';
      continue;
    }

    if (!current) {
      if (trimmed)
        errors.push({
          file,
          line: lineNumber,
          message: `content outside a question: ${trimmed.slice(0, 40)}`,
        });
      continue;
    }

    const optionMatch = trimmed.match(/^- \[([ x])\] (.*)$/);

    if (optionMatch && !line.startsWith('  ')) {
      finishOption();
      option = {
        text: optionMatch[2],
        isCorrect: optionMatch[1] === 'x',
        rationale: '',
      };
      mode = 'option';
      continue;
    }

    if (!line.startsWith('  ') && /^Explanation:/.test(trimmed)) {
      finishOption();
      mode = 'explanation';
      current.explanation = trimmed.replace(/^Explanation:\s*/, '');
      continue;
    }

    if (!line.startsWith('  ') && /^Reference:/.test(trimmed)) {
      finishOption();
      mode = 'none';
      const url = trimmed.replace(/^Reference:\s*/, '').trim();
      if (url && !current.references.includes(url))
        current.references.push(url);
      continue;
    }

    if (!line.startsWith('  ') && /^Domain:/.test(trimmed)) {
      finishOption();
      mode = 'none';
      current.domain = trimmed.replace(/^Domain:\s*/, '').trim();
      continue;
    }

    if (mode === 'prompt') {
      if (trimmed) current.prompt += ' ' + trimmed;
      continue;
    }

    if (mode === 'option' || mode === 'rationale') {
      if (!trimmed) continue;
      // Rationale and continuation lines may use any indentation (editors
      // reformat markdown freely); only the leading-whitespace matters.
      if (/^\s+Rationale:/.test(line)) {
        option.rationale += ' ' + trimmed.replace(/^Rationale:\s*/, '');
        mode = 'rationale';
        continue;
      }
      if (/^\s/.test(line)) {
        option.text += ' ' + trimmed;
        continue;
      }
      // Unexpected non-indented content: option ended without a directive
      errors.push({
        file,
        line: lineNumber,
        message: `unexpected line (indent continuation lines): ${trimmed.slice(0, 40)}`,
      });
      mode = 'none';
      continue;
    }

    if (mode === 'explanation') {
      if (trimmed) current.explanation += ' ' + trimmed;
      continue;
    }
  }

  finishQuestion();
  return { questions, errors };
}

function renderDeck(questions) {
  const body = questions
    .map((q) => {
      const lines = [
        '  {',
        `    id: ${JSON.stringify(q.id)},`,
        `    domain: ${JSON.stringify(q.domain)},`,
        `    prompt: ${JSON.stringify(q.prompt)},`,
      ];
      const options = q.options
        .map((o) => {
          const parts = [
            `{ text: ${JSON.stringify(o.text)}`,
            `isCorrect: ${o.isCorrect}`,
          ];
          if (o.rationale.trim())
            parts.push(`rationale: ${JSON.stringify(o.rationale.trim())}`);
          return '      ' + parts.join(', ') + ' }';
        })
        .join(',\n');
      lines.push(`    options: [\n${options},\n    ],`);
      lines.push(`    explanation: ${JSON.stringify(q.explanation)},`);
      if (q.references.length > 0)
        lines.push(
          `    references: [${q.references.map((r) => JSON.stringify(r)).join(', ')}],`,
        );
      if (q.multiSelect) lines.push('    multiSelect: true,');
      lines.push('  }');
      return lines.join('\n');
    })
    .join(',\n\n');

  return `// Generated by scripts/build-deck.mjs — do not edit.
// Source: questions/*.md — run \`npm run build:deck\` to regenerate.
import type { Deck } from '../types';

export const deck: Deck = [
${body},
];
`;
}

const files = readdirSync(questionsDir).filter((f) => f.endsWith('.md'));
let allQuestions = [];
const allErrors = [];

for (const file of files) {
  const numberMatch = file.match(/^(\d+)\.md$/);
  if (!numberMatch) {
    allErrors.push({
      file,
      line: 1,
      message: 'file name must be a number (e.g. 01.md)',
    });
    continue;
  }
  const { questions, errors } = parseQuestions(
    readFileSync(join(questionsDir, file), 'utf8'),
    file,
  );
  if (questions.length > 1)
    errors.push({
      file,
      line: 1,
      message: 'file contains multiple questions (one question per file)',
    });
  if (questions.length === 0)
    errors.push({ file, line: 1, message: 'no question found in file' });
  for (const q of questions) q.id = `saa-${numberMatch[1]}`;
  allQuestions.push(...questions);
  allErrors.push(...errors);
}

// Deck order follows the numeric order of the file names
allQuestions.sort((a, b) => Number(a.id.slice(4)) - Number(b.id.slice(4)));

if (allErrors.length > 0) {
  for (const err of allErrors)
    console.error(`ERROR ${err.file}:${err.line} — ${err.message}`);
  console.error(`\nbuild-deck failed with ${allErrors.length} error(s)`);
  process.exit(1);
}

writeFileSync(outFile, renderDeck(allQuestions));
console.log(
  `build-deck: wrote ${allQuestions.length} question(s) to ${outFile.replace(root, '.')}`,
);
