import assert from 'node:assert/strict';
import test from 'node:test';
import { checkExplanation, covered, quickTryLines, quickTrySection, shellWords } from '../src/lib/quick-try-parse.ts';

const summary = [
  '## Ý chính', '', 'Nội dung.', '',
  '## Thử nhanh', '', 'Chép cả khối:', '', '```bash', 'ls -ld /etc', '  cat a.txt | wc -l', '## không phải tiêu đề', '```', '',
  'Bạn sẽ thấy:', '', '- một dòng', '',
  '## Mục sau', '', 'Hết.',
].join('\n');

test('the "Thử nhanh" section is cut out up to the next ## heading, ignoring headings inside code', () => {
  const section = quickTrySection(summary);
  assert.ok(section.startsWith('Chép cả khối:'));
  assert.ok(section.endsWith('- một dòng'));
  assert.deepEqual(quickTryLines(section), ['ls -ld /etc', 'cat a.txt | wc -l', '## không phải tiêu đề']);
  assert.equal(quickTrySection('## Khác\n\nkhông có'), null);
});

test('words keep their quotes', () => {
  assert.deepEqual(shellWords(`echo "a b" | grep -oE '\\+84\\s?[0-9]{9}'`), ['echo', '"a b"', '|', 'grep', '-oE', `'\\+84\\s?[0-9]{9}'`]);
});

test('a word counts as explained when a label holds it, its letters, or its pieces', () => {
  assert.ok(covered('ls', ['ls']));
  assert.ok(covered('-ld', ['-l', '-d']));
  assert.ok(!covered('-ld', ['-l']));
  assert.ok(covered('$((tong', ['$(( ))', 'tong']));
  assert.ok(!covered('~/thu_key.pub', ['~', 'thu_key.pub']));
  assert.ok(covered('8;', ['3 5 8', ';']));
  assert.ok(!covered('app.log', ['grep', '-n', 'ERROR']));
});

test('missing lines and missing words are reported', () => {
  const md = [
    '## 1. `ls -ld /etc`', '', '| Phần | Ý nghĩa | Học ở |', '|---|---|---|', '| `ls` | Liệt kê | |', '| `-l` | Dài | |', '| `/etc` | Cấu hình | |', '',
    '## 2. `cat a.txt | wc -l`', '', '| Phần | Ý nghĩa | Học ở |', '|---|---|---|', '| `cat` | In | |', '| `a.txt` | File | |', '| `\\|` | Ống | |', '| `wc` | Đếm | |', '| `-l` | Dòng | |',
  ].join('\n');
  assert.deepEqual(checkExplanation(['ls -ld /etc', 'cat a.txt | wc -l', 'pwd'], md), [
    'dòng `ls -ld /etc`: chưa giải thích chữ `-ld`',
    'chưa có mục giải thích dòng `pwd`',
  ]);
});

test('only "Phần" tables count: comparison tables do not explain a word', () => {
  const md = [
    '## 1. `ls -ld /etc`', '', '| Phần | Ý nghĩa | Học ở |', '|---|---|---|', '| `ls` | Liệt kê | |', '| `/etc` | Cấu hình | |', '',
    '| Lệnh | Kết quả |', '|---|---|', '| `ls -ld /etc` | Một dòng |',
  ].join('\n');
  assert.deepEqual(checkExplanation(['ls -ld /etc'], md), ['dòng `ls -ld /etc`: chưa giải thích chữ `-ld`']);
});
