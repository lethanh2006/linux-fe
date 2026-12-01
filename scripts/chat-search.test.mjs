import assert from 'node:assert/strict';
import test from 'node:test';
import { buildIndex, fold, search, splitSections, stripFiller, tokenize } from '../src/lib/chat-search.ts';
import { takeSseData } from '../src/lib/sse.ts';

test('Vietnamese is matched without accents', () => {
  assert.equal(fold('Đổi nhóm sở hữu'), 'doi nhom so huu');
  assert.deepEqual(tokenize('đổi nhóm'), tokenize('doi nhom'));
});

test('commands, options and paths stay whole; adjacent words also form pairs', () => {
  const tokens = tokenize('chmod g+w -R /etc/passwd');
  for (const t of ['chmod', 'g+w', '-r', '/etc/passwd', 'etc', 'passwd']) assert.ok(tokens.includes(t), t);
  assert.ok(tokenize('đổi nhóm sở hữu').includes('so huu'));
  assert.ok(!tokenize('nhóm, sở').includes('nhom so'), 'no pair across punctuation');
  assert.ok(!tokenize('lệnh của file').includes('cua'), 'stop words dropped');
});

test('shell symbols are words too, but table column bars are not', () => {
  const tokens = tokenize('ls x 2>&1 >> f && cat f | wc -l');
  for (const t of ['2>&1', '>>', '&&', '|']) assert.ok(tokens.includes(t), t);
  const index = buildIndex([
    { label: 'T', title: 'Bảng', url: '/t', text: '| Ký hiệu | Nghĩa |\n|---|---|\n| `>` | ghi đè |' },
    { label: 'P', title: 'Ống', url: '/p', text: 'cat app.log | wc -l' },
  ]);
  assert.equal(search(index, 'dấu | dùng làm gì')[0].label, 'P');
  assert.equal(search(index, 'khác nhau giữa > và >>')[0].label, 'T');
});

test('search ranks the section that matches best, at most perPage per page', () => {
  const docs = [
    { label: 'A', title: 'Bài 31 › chmod', url: '/bai/q#chmod', text: 'chmod đổi quyền đọc ghi chạy của file' },
    { label: 'B', title: 'Bài 31 › chgrp', url: '/bai/q#chgrp', text: '`chgrp nhóm file` đổi nhóm sở hữu của file' },
    { label: 'C', title: 'Bài 12 › wc', url: '/bai/w#wc', text: 'wc -l đếm số dòng' },
    { label: 'D', title: 'Bài 31 › chown', url: '/bai/q#chown', text: 'chown đổi chủ sở hữu, `chown :nhóm` chỉ đổi nhóm' },
  ];
  const index = buildIndex(docs);
  assert.equal(search(index, 'doi nhom so huu cua file')[0].label, 'B');
  assert.equal(search(index, 'đếm số dòng')[0].label, 'C');
  assert.equal(search(index, 'đổi', 6, 2).filter((d) => d.url.startsWith('/bai/q')).length, 2);
  assert.deepEqual(search(index, 'của là'), []);
});

test('pages are split by ## and ### headings with the same ids as the web', () => {
  const md = ['Mở đầu.', '', '## Đổi nhóm: `chgrp`', 'chgrp …', '', '### Ví dụ', '```bash', '## không phải tiêu đề', '```', '', '## Đổi nhóm: `chgrp`', 'lần hai'].join('\n');
  const docs = splitSections(md, { url: '/bai/x', label: 'Bài 9', title: 'Bài 9. X', before: ['Khái niệm trong bài'] });
  assert.deepEqual(docs.map((d) => d.url), ['/bai/x', '/bai/x#đổi-nhóm-chgrp', '/bai/x#ví-dụ', '/bai/x#đổi-nhóm-chgrp-1']);
  assert.equal(docs[1].label, 'Bài 9 · Đổi nhóm: chgrp');
  assert.ok(docs[2].text.includes('## không phải tiêu đề'));
});

test('long sections are cut at blank lines outside code blocks', () => {
  const para = 'x'.repeat(60);
  const md = ['## Dài', para, '', para, '', '```bash', 'a', '', 'b', '```', '', para].join('\n');
  const docs = splitSections(md, { url: '/p', label: 'P', title: 'P' }, 100);
  assert.ok(docs.length >= 2);
  assert.ok(docs.every((d) => (d.text.match(/```/g) ?? []).length % 2 === 0), 'code blocks never split');
});

test('SSE data is taken event by event, keeping the unfinished tail', () => {
  const { data, rest } = takeSseData('data: {"a":1}\r\n\r\ndata: {"b":2}\n\ndata: {"c"');
  assert.deepEqual(data, ['{"a":1}', '{"b":2}']);
  assert.equal(rest, 'data: {"c"');
});

test('generic question phrases do not drive the search', () => {
  assert.equal(stripFiller('Khác nhau giữa > và >> là gì').trim().replace(/\s+/g, ' '), 'giua > va >>');
  const index = buildIndex([
    { label: 'A', title: 'Hai lệnh khác nhau', url: '/a', text: 'khác nhau giải thích nhiều thứ không liên quan' },
    { label: 'B', title: 'Chuyển hướng', url: '/b', text: '`>>` ghi thêm xuống cuối file, `>` ghi đè' },
  ]);
  assert.equal(search(index, 'khác nhau giữa > và >> là gì')[0].label, 'B');
});
