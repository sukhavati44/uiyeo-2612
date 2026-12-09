// node ops/scaffold.mjs  — 반/모둠 폴더·접속 화면·registry.json 생성. 기존 파일은 덮어쓰지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLASSES = 7, TEAMS = 6;

const put = (p, s) => { if (!fs.existsSync(p)) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s, 'utf8'); console.log('+', path.relative(root, p)); } };
const page = (title, body) => `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f7fb;font-family:system-ui,"Malgun Gothic",sans-serif;color:#1f2a37;text-align:center}main{padding:32px}h1{font-size:2.2rem;margin:0 0 12px}p{font-size:1.2rem;margin:6px 0;color:#4b5563}a{display:inline-block;margin:6px;padding:10px 18px;border-radius:10px;background:#2563eb;color:#fff;text-decoration:none;font-size:1.1rem}</style>
</head><body><main>${body}</main></body></html>
`;

const links = (items) => items.map(([h, t]) => `<a href="${h}">${t}</a>`).join('');
put(path.join(root, 'index.html'), page('26 12월 의여', `<h1>26 12월 의여</h1><p>반을 선택하세요.</p>${links(Array.from({ length: CLASSES }, (_, i) => [`class${i + 1}/`, `${i + 1}반`]))}`));

const reg = path.join(root, 'ops', 'registry.json');
const registry = fs.existsSync(reg) ? JSON.parse(fs.readFileSync(reg, 'utf8')) : { account: null, repo: null, pagesBase: null, classes: {} };

for (let c = 1; c <= CLASSES; c++) {
  const dir = path.join(root, `class${c}`);
  put(path.join(dir, 'index.html'), page(`${c}반`, `<h1>${c}반</h1><p>모둠 주소를 선택하세요.</p>${links(Array.from({ length: TEAMS }, (_, i) => [`team${i + 1}/`, `${i + 1}모둠`]))}`));
  put(path.join(dir, 'notice.md'), `# ${c}반 안내\n\n(ops/notice-template.md를 복사해 채운다)\n`);
  for (let t = 1; t <= TEAMS; t++)
    put(path.join(dir, `team${t}`, 'index.html'), page(`${c}반 ${t}모둠 결과물`, `<h1>${c}반 ${t}모둠</h1><p>아직 시작 전입니다.</p><p>설계서를 올리고 선생님의 승인을 기다려 주세요.</p>`));
  registry.classes[c] ??= { shelf: { url: null, sections: {} }, teams: {} };
  for (let t = 1; t <= TEAMS; t++) registry.classes[c].teams[t] ??= { workspace: null, result: null, status: 'todo' };
}
fs.mkdirSync(path.dirname(reg), { recursive: true });
fs.writeFileSync(reg, JSON.stringify(registry, null, 2) + '\n', 'utf8');
console.log('registry:', Object.keys(registry.classes).length, '반');
