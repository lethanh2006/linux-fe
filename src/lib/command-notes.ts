import type { CommandInfo, CommandOption, OperatorInfo } from "../content/commands";

/**
 * Giải thích từng chữ trong câu lệnh.
 *
 * Với mỗi khối ```bash trong bài, tìm tên lệnh, lệnh con (`systemctl restart`) và tuỳ chọn (`-p`, `-3`,
 * `--no-pager`) mà bài chưa giải thích ở phần chữ (trước khối lệnh, hoặc ngay sau nó, trước khối code kế
 * tiếp). Thứ nào có trong bộ từ điển (src/content/commands.ts) thì thêm một dòng vào bảng
 * "| Phần | Ý nghĩa |" ngay dưới khối lệnh: dùng bảng có sẵn nếu có, không thì tạo bảng mới. Mỗi thứ chỉ
 * giải thích một lần trong bài, kèm link tới bài đã dạy nó. Thứ không có trong từ điển được trả về trong
 * `missing` để bước kiểm tra nội dung báo lỗi.
 *
 * File này không import gì ngoài kiểu, để `node` chạy thẳng được trong scripts/check-content.mjs.
 */

type LessonRef = { slug: string; label: string };

export type CommandDictionary = {
  commands: CommandInfo[];
  options: CommandOption[];
  /** Ký hiệu của shell: `|`, `>`, `2>&1`, `&&`, `$( )`... */
  operators: OperatorInfo[];
  /** Chữ đứng đầu câu lệnh nhưng không phải lệnh: tên ví dụ, lệnh gõ sai cố ý... */
  ignore: string[];
};

export type ParsedCommand = { cmd: string; sub?: string; opts: string[] };

/** Chữ đứng trước tên lệnh thật: từ khoá của shell. */
const LEADING = new Set(["if", "then", "else", "elif", "do", "while", "until", "!", "time", "exec", "{", "}", "nohup"]);
/** Từ khoá cú pháp, không phải lệnh. */
const SYNTAX = new Set(["for", "select", "case", "in", "esac", "done", "fi", "function", "]", "]]"]);
/** Lệnh có lệnh con: chữ đầu tiên không phải tuỳ chọn là lệnh con (`systemctl restart`, `apt install`). */
const SUBCOMMANDS = new Set([
  "systemctl", "apt", "apt-get", "apt-cache", "apt-mark", "dnf", "ip", "ufw", "resolvectl", "timedatectl",
  "hostnamectl", "localectl", "netplan", "nmcli", "networkctl", "fail2ban-client", "docker", "kubectl",
]);
/** Lệnh "bọc" chạy một lệnh khác. Giá trị là các tuỳ chọn cần thêm một chữ đi kèm. */
const WRAPPERS: Record<string, string[]> = {
  sudo: ["-u", "-g"],
  nice: ["-n"],
  xargs: ["-I", "-n", "-d", "-P", "-L"],
  watch: ["-n"],
  timeout: ["-s", "-k"],
  env: ["-u"],
};

/** Vị trí đóng ngoặc tương ứng với dấu mở ở `start` (dấu mở là `(`). */
function closing(line: string, start: number) {
  let depth = 0;
  for (let j = start; j < line.length; j++) {
    if (line[j] === "(") depth++;
    else if (line[j] === ")" && --depth === 0) return j;
  }
  return line.length - 1;
}

/** Tách một dòng lệnh thành các câu lệnh (ngăn bởi | ; & && || và $( )), mỗi câu lệnh là danh sách chữ. */
export function splitCommands(line: string): string[][] {
  const commands: string[][] = [];
  let words: string[] = [];
  let word = "";
  let quote: string | null = null;
  const endWord = () => {
    if (word) words.push(word);
    word = "";
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push(words);
    words = [];
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote === "'") {
      if (c === "'") quote = null;
      else word += c;
      continue;
    }
    if (c === "\\") {
      word += line[i + 1] ?? "";
      i++;
      continue;
    }
    // $(( )) và (( )): phép tính, không có lệnh bên trong.
    if ((c === "$" && line.startsWith("((", i + 1)) || (quote === null && line.startsWith("((", i))) {
      const open = c === "$" ? i + 1 : i;
      word += "X";
      i = closing(line, open);
      continue;
    }
    // ten=( ... ): gán mảng, phần trong ngoặc là giá trị, không phải lệnh.
    if (c === "(" && word.endsWith("=")) {
      word += "X";
      i = closing(line, i);
      continue;
    }
    // $( ): lệnh bên trong là một câu lệnh riêng.
    if (c === "$" && line[i + 1] === "(") {
      const end = closing(line, i + 1);
      commands.push(...splitCommands(line.slice(i + 2, end)));
      word += "X";
      i = end;
      continue;
    }
    if (quote === '"') {
      if (c === '"') quote = null;
      else word += c;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "#" && !word) break;
    if (/\s/.test(c)) endWord();
    else if ("|;&()`".includes(c)) endCommand();
    else word += c;
  }
  endCommand();
  return commands;
}

const isOption = (w: string) => /^--?[A-Za-z0-9]/.test(w);

/**
 * Tên lệnh, lệnh con và các tuỳ chọn của một câu lệnh. Bỏ từ khoá shell và gán biến đứng trước.
 * Lệnh bọc như `sudo -u deploy ls -l` cho hai kết quả: `sudo -u` và `ls -l`.
 */
export function parseCommand(words: string[]): ParsedCommand[] {
  let i = 0;
  while (i < words.length && (LEADING.has(words[i]) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i]))) i++;
  const cmd = words[i];
  if (!cmd || SYNTAX.has(cmd) || cmd.startsWith("-")) return [];
  if (cmd.startsWith("./") || cmd.startsWith("/") || cmd.startsWith("~")) return [];

  const wrapped = WRAPPERS[cmd];
  if (wrapped) {
    const opts: string[] = [];
    let j = i + 1;
    while (j < words.length && words[j].startsWith("-")) {
      opts.push(words[j]);
      j += wrapped.includes(words[j]) ? 2 : 1;
    }
    if (cmd === "timeout") j++;
    while (cmd === "env" && j < words.length && words[j].includes("=")) j++;
    return [{ cmd, opts }, ...parseCommand(words.slice(j))];
  }

  const opts: string[] = [];
  const inner: ParsedCommand[] = [];
  let sub: string | undefined;
  const rest = words.slice(i + 1);
  for (let k = 0; k < rest.length; k++) {
    const w = rest[k];
    // find ... -exec lệnh {} \;  : phần sau -exec là một lệnh khác.
    if (cmd === "find" && (w === "-exec" || w === "-execdir")) {
      opts.push(w);
      let end = k + 1;
      while (end < rest.length && rest[end] !== ";" && rest[end] !== "+") end++;
      inner.push(...parseCommand(rest.slice(k + 1, end).filter((x) => x !== "{}")));
      k = end;
      continue;
    }
    if (!isOption(w)) {
      if (SUBCOMMANDS.has(cmd) && sub === undefined) sub = w;
      continue;
    }
    // Số đứng ngay sau một tuỳ chọn là giá trị của tuỳ chọn đó: `-perm -4000`, `-mtime -7`.
    if (/^-\d+$/.test(w) && k > 0 && /^--?[A-Za-z]/.test(rest[k - 1])) continue;
    opts.push(w);
  }
  const name = cmd === "[[" || cmd === "test" ? "[" : cmd;
  return [{ cmd: name, sub, opts }, ...inner];
}

/** Phần tên của một tuỳ chọn: `--type=service` → `--type`, `-f1` → `-f`, `-F:` → `-F`. */
export function optionKey(token: string) {
  if (token.startsWith("--")) return token.split("=")[0];
  if (/^-\d+$/.test(token)) return token;
  const letters = /^-([A-Za-z]+)/.exec(token)?.[1] ?? "";
  return letters ? `-${letters}` : token;
}

/** Ký hiệu nhiều chữ, xét trước ký hiệu một chữ. */
const MULTI_OPERATORS = ["2>&1", ">&2", "&>", "2>", ">>", "&&", "||", "<<"];

export type Operator = { key: string; text: string };

/** Tên chung của một ký hiệu: `$(date)` → `$( )`, `{1..10}` → `{..}`, `<<EOF` → `<<`. */
export function operatorKey(token: string) {
  if (token.startsWith("$((")) return "$(( ))";
  if (token.startsWith("$(")) return "$( )";
  if (token.startsWith("((")) return "(( ))";
  if (/^\{(\d+\.\.\d+|[a-z]\.\.[a-z])\}$/.test(token)) return "{..}";
  if (token.startsWith("<<")) return "<<";
  return token;
}

/** Các ký hiệu của shell trong một dòng lệnh, ngoài dấu nháy và chú thích. */
export function lineOperators(line: string): Operator[] {
  const found: Operator[] = [];
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    const rest = line.slice(i);
    if (quote === "'") {
      if (c === "'") quote = null;
      continue;
    }
    if (c === "\\") {
      i++;
      continue;
    }
    if (rest.startsWith("$((") || (quote === null && rest.startsWith("(("))) {
      const key = c === "$" ? "$(( ))" : "(( ))";
      found.push({ key, text: key });
      i = closing(line, c === "$" ? i + 1 : i);
      continue;
    }
    if (rest.startsWith("$(")) {
      found.push({ key: "$( )", text: "$( )" });
      i++;
      continue;
    }
    if (quote === '"') {
      if (c === '"') quote = null;
      continue;
    }
    if (c === "'" || c === '"') {
      quote = c;
      continue;
    }
    if (c === "#" && (i === 0 || /\s/.test(line[i - 1]))) break;
    const multi = MULTI_OPERATORS.find((op) => rest.startsWith(op));
    if (multi) {
      found.push({ key: multi, text: multi });
      i += multi.length - 1;
      continue;
    }
    const brace = /^\{(\d+\.\.\d+|[a-z]\.\.[a-z])\}/.exec(rest);
    if (brace) {
      found.push({ key: "{..}", text: brace[0] });
      i += brace[0].length - 1;
      continue;
    }
    if ("|><;&".includes(c)) found.push({ key: c, text: c });
  }
  return found;
}

/** Các câu lệnh và ký hiệu trong một khối bash, bỏ qua nội dung heredoc, nối dòng kết thúc bằng `\`. */
export function blockCommands(lines: string[]): ParsedCommand[] {
  return parseBlock(lines).commands;
}

function parseBlock(lines: string[]) {
  const out: ParsedCommand[] = [];
  const operators: Operator[] = [];
  let heredoc: string | null = null;
  let pending = "";
  let caseDepth = 0;
  for (const raw of lines) {
    if (heredoc !== null) {
      if (raw.trim() === heredoc) heredoc = null;
      continue;
    }
    if (raw.trimEnd().endsWith("\\")) {
      pending += raw.trimEnd().slice(0, -1) + " ";
      continue;
    }
    let line = pending + raw;
    pending = "";
    // Trong `case ... esac`, bỏ phần mẫu đứng trước `)` (`start)`, `-h|--help)`): đó không phải lệnh.
    if (/\bcase\b.*\bin\b/.test(line)) caseDepth++;
    if (caseDepth > 0) line = line.replace(/^\s*\(?[^()"']*\)/, " ");
    if (/\besac\b/.test(line)) caseDepth = Math.max(0, caseDepth - 1);
    const doc = /<<-?\s*(['"]?)([A-Za-z_]+)\1/.exec(line);
    if (doc) heredoc = doc[2];
    for (const words of splitCommands(line)) out.push(...parseCommand(words));
    operators.push(...lineOperators(line));
  }
  return { commands: out, operators };
}

const isBash = (fence: string) => /^```(bash|sh|shell)\s*$/.test(fence.trim());

/** Tên các hàm Bash mà chính bài tự định nghĩa (`ten() {`), để không coi là lệnh lạ. */
function definedFunctions(lines: string[]) {
  const names = new Set<string>();
  for (const line of lines) {
    const m = /^\s*(?:function\s+)?([A-Za-z_][A-Za-z0-9_-]*)\s*\(\)/.exec(line);
    if (m) names.add(m[1]);
    for (const a of line.matchAll(/\balias\s+([A-Za-z_][A-Za-z0-9_-]*)=/g)) names.add(a[1]);
  }
  return names;
}

/**
 * Chữ trong `code` ở phần chữ của bài, kèm dòng đầu tiên chữ đó xuất hiện.
 * `words`: mọi chữ (để biết tuỳ chọn đã được giải thích chưa); `names`: chữ đứng đầu mỗi `code` (tên lệnh).
 */
function proseTokens(lines: string[]) {
  const words = new Map<string, number>();
  const names = new Map<string, number>();
  const add = (map: Map<string, number>, key: string, index: number) => {
    if (key && !map.has(key)) map.set(key, index);
  };
  let inFence = false;
  lines.forEach((line, index) => {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    const spans = [...line.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
    for (const m of line.matchAll(/<code>([^<]+)<\/code>/g)) spans.push(m[1].replace(/&#124;/g, "|"));
    for (const span of spans) {
      const tokens = span.trim().split(/[\s,]+/);
      for (const token of tokens) for (const t of [token, token.split("=")[0], optionKey(token), operatorKey(token)]) add(words, t, index);
      const first = tokens[0] === "sudo" && tokens[1] ? tokens[1] : tokens[0];
      add(names, first, index);
      add(names, tokens[0], index);
    }
  });
  return { words, names };
}

function cell(text: string) {
  return text.replace(/\|/g, "\\|");
}

type Part = { label: string; def: string; taught?: string; token: string };

export type CommandNotes = { body: string; missing: string[] };

/**
 * Thêm giải thích cho tên lệnh, lệnh con và tuỳ chọn chưa được giải thích trong bài.
 * `slug` là bài đang xem (null với trang không phải bài học, như trang Ôn tập);
 * `order` là thứ tự các bài trong lộ trình, dùng để ghi "học ở bài nào";
 * `after`: trang nằm ngay sau bài này (trang tóm tắt chặng). Không có thì coi như nằm sau mọi bài.
 */
export function addCommandNotes(body: string, slug: string | null, dict: CommandDictionary, order: LessonRef[], after?: string): CommandNotes {
  const lines = body.split("\n");
  const { words, names } = proseTokens(lines);
  const ignore = new Set([...dict.ignore, ...definedFunctions(lines)]);
  const position = (s: string) => order.findIndex((lesson) => lesson.slug === s);
  const here = slug ? position(slug) : after ? position(after) + 1 : order.length;
  const explained = (token: string, before: number) => (words.get(token) ?? Infinity) < before;
  const nameExplained = (name: string, before: number) => (names.get(name) ?? Infinity) < before;
  const findCommand = (name: string) => dict.commands.find((c) => c.name === name);
  const findOption = (cmd: string, key: string) => {
    const numeric = /^-\d+$/.test(key);
    return dict.options.find((o) => o.cmd === cmd && (o.opt === key || (numeric && o.opt === "-N")));
  };
  const where = (taught?: string, token?: string) => {
    const at = taught ? position(taught) : -1;
    if (at < 0) return "";
    const link = `[${order[at].label.replace(/ /g, "\u00a0")}](/bai/${taught})`;
    // Bài này dạy nó ở phần sau: chỉ ghi "xem phần dưới" khi phía dưới thật sự có giải thích.
    if (taught === slug) return token && (words.has(token) || names.has(token)) ? " (xem phần dưới)" : "";
    return at < here ? ` (${link})` : ` (học kỹ ở ${link})`;
  };

  const done = new Set<string>();
  const missing: string[] = [];
  /** Chỗ chèn → các dòng bảng; `table` là true khi chèn vào cuối bảng có sẵn. */
  const inserts = new Map<number, { table: boolean; indent: string; rows: string[] }>();

  const fenceEnd = (start: number) => {
    let j = start + 1;
    while (j < lines.length && !lines[j].trimStart().startsWith("```")) j++;
    return j;
  };
  const nextFilled = (start: number) => {
    let j = start;
    while (j < lines.length && lines[j].trim() === "") j++;
    return j;
  };

  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].trimStart();
    if (!open.startsWith("```")) continue;
    const end = fenceEnd(i);
    if (!isBash(open)) {
      i = end;
      continue;
    }

    // Chỗ chèn: sau khối kết quả (nếu có) và sau bảng "| Phần |" (nếu có).
    let indent = /^\s*/.exec(lines[i])![0];
    let at = end + 1;
    let table = false;
    let next = nextFilled(at);
    if (/^```(text)?\s*$/.test(lines[next]?.trim() ?? "-")) {
      at = fenceEnd(next) + 1;
      next = nextFilled(at);
    }
    if (/^\s*\| *Phần *\| *Ý nghĩa *\|\s*$/.test(lines[next] ?? "")) {
      indent = /^\s*/.exec(lines[next])![0];
      let t = next;
      while (t < lines.length && lines[t].trimStart().startsWith("|")) t++;
      at = t;
      table = true;
    }
    // Phần chữ ngay sau khối lệnh (trước khối code kế tiếp) cũng tính là đã giải thích.
    let limit = at;
    while (limit < lines.length && !lines[limit].trimStart().startsWith("```")) limit++;

    const rows: string[] = [];
    const block = parseBlock(lines.slice(i + 1, end));
    for (const { cmd, sub, opts } of block.commands) {
      // Mỗi chữ chưa được giải thích là một dòng riêng trong bảng: `ps`, `ps -p`, `ps -o`.
      const parts: Part[] = [];
      const label = (word: string) => (cmd === "[" ? `[ ${word} ]` : `${cmd} ${word}`);

      if (!done.has(cmd) && !ignore.has(cmd) && !nameExplained(cmd, limit)) {
        done.add(cmd);
        const info = findCommand(cmd);
        if (info) parts.push({ label: cmd === "[" ? "[ ]" : cmd, def: info.def, taught: info.taught, token: cmd });
        else if (/^[a-z][a-z0-9._+-]*$/.test(cmd)) missing.push(cmd);
      }
      if (ignore.has(cmd)) continue;

      if (sub) {
        const id = `${cmd} ${sub}`;
        if (!done.has(id) && !explained(sub, limit)) {
          done.add(id);
          const info = findOption(cmd, sub);
          if (info) parts.push({ label: label(sub), def: info.def, taught: info.taught, token: sub });
          else if (/^[a-z][a-z0-9-]*$/.test(sub)) missing.push(id);
        }
      }

      for (const token of opts) {
        const key = optionKey(token);
        const id = `${cmd} ${key}`;
        if (done.has(id) || explained(token, limit) || explained(key, limit)) continue;
        // `-tln` khi bài đã giải thích riêng `-t`, `-l`, `-n` (trừ khi đó là một tuỳ chọn nhiều chữ như `-name`).
        const letters = /^-[A-Za-z]{2,}$/.test(key) ? [...key.slice(1)].map((ch) => `-${ch}`) : [];
        const whole = findOption(cmd, token) ?? findOption(cmd, key);
        if (!whole && letters.length && letters.every((part) => explained(part, limit))) continue;
        done.add(id);
        if (whole) {
          const def = whole.opt === "-N" ? whole.def.replace(/\bN\b/g, key.slice(1)) : whole.def;
          parts.push({ label: label(whole.opt === "-N" ? key : whole.opt === token ? token : key), def, taught: whole.taught, token: key });
          continue;
        }
        const pieces = letters.filter((part) => !explained(part, limit)).map((part) => ({ part, info: findOption(cmd, part) }));
        if (pieces.length && pieces.every((p) => p.info)) {
          for (const { part, info } of pieces) parts.push({ label: label(part), def: info!.def, taught: info!.taught, token: part });
        } else missing.push(id);
      }

      for (const p of parts) rows.push(`${indent}| \`${cell(p.label)}\` | ${cell(p.def + where(p.taught, p.token))} |`);
    }
    for (const { key, text } of block.operators) {
      const id = `op ${key}`;
      if (done.has(id) || explained(key, limit)) continue;
      done.add(id);
      const info = dict.operators.find((o) => o.op === key);
      if (!info) {
        missing.push(key);
        continue;
      }
      rows.push(`${indent}| \`${cell(text)}\` | ${cell(info.def + where(info.taught, key))} |`);
    }
    if (rows.length) {
      const prev = inserts.get(at);
      if (prev) prev.rows.push(...rows);
      else inserts.set(at, { table, indent, rows });
    }
    i = end;
  }

  if (!inserts.size) return { body, missing };
  const out: string[] = [];
  for (let i = 0; i <= lines.length; i++) {
    const add = inserts.get(i);
    if (add) {
      if (add.table) out.push(...add.rows);
      else out.push("", `${add.indent}| Phần | Ý nghĩa |`, `${add.indent}|---|---|`, ...add.rows, "");
    }
    if (i < lines.length) out.push(lines[i]);
  }
  return { body: out.join("\n"), missing };
}
