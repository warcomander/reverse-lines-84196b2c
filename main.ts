// First to pass: reverse the lines of a file — exact byte reversal.
//
// A line ends at LF (U+000A, byte 0x0A) and nowhere else. The
// input is valid UTF-8, and no multibyte UTF-8 sequence contains
// the byte 0x0A, so scanning the raw bytes for LF finds exactly
// the line boundaries the brief means — while carriage returns,
// vertical tabs, form feeds, U+0085, U+2028, U+2029, NUL and
// other controls, spaces and tabs at either end, combining
// marks, characters outside the basic plane and U+FEFF (even as
// the file's first character) all stay inside their line,
// untouched, because nothing is ever decoded to text.
//
// One scan records where each line starts. A newline at the end
// of the file ends its last line, so no empty line follows it;
// a last line with no newline is a line all the same and gains
// one in the answer. The answer is then filled into a single
// pre-sized Buffer, last line first, each line's bytes copied
// verbatim and closed with one LF. An empty file gives an empty
// answer file, still written. O(n) time, no recursion, no
// per-line list or Buffer growth, one synchronous write.
const fs = require("node:fs");
const path = require("node:path");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const name = fs.readdirSync(inDir).find((n) => n.endsWith(".in"));
const data = fs.readFileSync(path.join(inDir, name));
const len = data.length;

let answer;
if (len === 0) {
  answer = Buffer.alloc(0);
} else {
  const starts = [0];
  for (let i = 0; i < len; i++) {
    if (data[i] === 0x0a && i + 1 < len) starts.push(i + 1);
  }
  const endsWithLf = data[len - 1] === 0x0a;
  // The answer holds every input byte exactly once, plus the LF
  // a final unterminated line gains; nothing else is added.
  answer = Buffer.alloc(endsWithLf ? len : len + 1);
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    const end =
      k + 1 < starts.length
        ? starts[k + 1] - 1
        : endsWithLf
          ? len - 1
          : len;
    data.copy(answer, pos, start, end);
    pos += end - start;
    answer[pos] = 0x0a;
    pos++;
  }
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, name.slice(0, -3) + ".out"), answer);
