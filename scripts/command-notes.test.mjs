import assert from 'node:assert/strict';
import test from 'node:test';
import { addCommandNotes, blockCommands, lineOperators } from '../src/lib/command-notes.ts';

const order = [
  { slug: 'lenh-grep', label: 'Bài 14' },
  { slug: 'bai-dang-xem', label: 'Bài 20' },
  { slug: 'tien-trinh', label: 'Mở rộng 15' },
];
const dict = {
  commands: [
    { name: 'grep', def: 'Tìm dòng', taught: 'lenh-grep' },
    { name: 'ps', def: 'Xem tiến trình', taught: 'tien-trinh' },
    { name: 'sudo', def: 'Chạy bằng root' },
  ],
  options: [
    { cmd: 'grep', opt: '-v', def: 'Dòng không khớp', taught: 'lenh-grep' },
    { cmd: 'ps', opt: '-e', def: 'Mọi tiến trình', taught: 'tien-trinh' },
    { cmd: 'ps', opt: '-o', def: 'Chọn cột', taught: 'tien-trinh' },
  ],
  operators: [{ op: '|', def: 'Đường ống' }],
  ignore: [],
};

test('wrappers, -exec, case patterns and heredocs are parsed into the right commands', () => {
  assert.deepEqual(blockCommands(['sudo -u deploy ls -l /srv']), [
    { cmd: 'sudo', opts: ['-u'] },
    { cmd: 'ls', sub: undefined, opts: ['-l'] },
  ]);
  const find = blockCommands(['find /usr -perm -4000 -exec ls -l {} \\;']);
  assert.deepEqual(find.map((c) => [c.cmd, c.opts]), [['find', ['-perm', '-exec']], ['ls', ['-l']]]);
  const script = blockCommands(['case "$1" in', '  start|stop) echo ok ;;', 'esac', 'cat > f <<EOF', 'rm -rf /', 'EOF']);
  assert.deepEqual(script.map((c) => c.cmd), ['echo', 'cat']);
  assert.equal(blockCommands(['systemctl restart nginx'])[0].sub, 'restart');
});

test('operators are found outside quotes only', () => {
  assert.deepEqual(lineOperators('ls x 2>/dev/null | grep "a|b" && echo $(date)').map((o) => o.key), ['2>', '|', '&&', '$( )']);
});

test('unexplained parts get rows linked to the lesson that taught them; explained parts are skipped', () => {
  const body = ['Dùng `grep` để tìm.', '', '```bash', 'ps -eo pid | grep -v x', '```', '', 'Xong.'].join('\n');
  const { body: out, missing } = addCommandNotes(body, 'bai-dang-xem', dict, order);
  assert.deepEqual(missing, []);
  assert.match(out, /\| Phần \| Ý nghĩa \|/);
  assert.match(out, /`ps` \| Xem tiến trình \(học kỹ ở \[Mở\u00a0rộng\u00a015\]\(\/bai\/tien-trinh\)\)/);
  assert.match(out, /`ps -e` \| Mọi tiến trình/);
  assert.match(out, /`ps -o` \| Chọn cột/);
  assert.match(out, /`grep -v` \| Dòng không khớp \(\[Bài\u00a014\]\(\/bai\/lenh-grep\)\)/);
  assert.doesNotMatch(out, /`grep` \| Tìm dòng/);
  assert.match(out, /`\\\|` \| Đường ống/);
});

test('rows are appended to an existing "Phần" table and unknown words are reported', () => {
  const body = ['```bash', 'grep -v a f', 'lenhla -z', '```', '', '| Phần | Ý nghĩa |', '|---|---|', '| `f` | File |', '', 'Hết.'].join('\n');
  const { body: out, missing } = addCommandNotes(body, 'bai-dang-xem', dict, order);
  assert.deepEqual(missing, ['lenhla', 'lenhla -z']);
  const lines = out.split('\n');
  assert.equal(lines[lines.indexOf('| `f` | File |') + 1].startsWith('| `grep'), true);
});
