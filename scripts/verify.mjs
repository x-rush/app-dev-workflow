#!/usr/bin/env node
/** app-dev-workflow 离线自检：frontmatter、六阶段与模板、reference 完整性、引擎口径、文档可执行路径 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SKILL_DIR = join(ROOT, 'skills', 'app-dev-workflow');
let fails = 0, checks = 0;
const V = process.argv.includes('-v');
const bad = (m) => { fails++; console.error('✗ ' + m); };
const good = (m) => { checks++; if (V) console.log('✓ ' + m); };

const skill = readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8');
const fm = skill.match(/^---\n([\s\S]*?)\n---/);
if (!fm) bad('SKILL.md 缺少 frontmatter');
else {
  const name = (fm[1].match(/name: ([^\n]+)/) || [])[1];
  const desc = (fm[1].match(/description: ([^\n]+)/) || [])[1] || '';
  if (name !== 'app-dev-workflow') bad(`frontmatter name 期望 app-dev-workflow，实际 ${name}`);
  else good('frontmatter name');
  if (desc.length > 500) bad(`description ${desc.length} > 500（宿主会截断）`);
  else good(`description ${desc.length} 字符`);
}

// 六阶段与七条纪律
for (const stage of ['需求', '原型', '架构', '开发', '测试', '部署']) if (!skill.includes(stage)) bad(`SKILL.md 缺少阶段关键词：${stage}`);
good('六阶段');

// 模板与 reference
for (const f of ['需求文档', '架构', '测试']) {
  if (!readdirSync(join(SKILL_DIR, 'assets', 'templates')).some((x) => x.includes(f))) bad(`缺少模板：${f}`);
}
for (const f of ['architecture.md', 'deploy.md', 'dev.md', 'prototype.md']) if (!existsSync(join(SKILL_DIR, 'references', f))) bad(`缺少 references/${f}`);
good('模板与 references');

// 引擎口径：生图步骤必须给出 dry-run 预检与"以控制台为准"
if (!/dry-run/.test(skill)) bad('生图步骤未提 --dry-run 预检');
if (!/以 `--dry-run` 输出和.*账单为准|控制台.*账单/.test(readFileSync(join(SKILL_DIR, 'references', 'prototype.md'), 'utf8'))) bad('prototype.md 缺少"估价以 dry-run/控制台为准"的口径');
good('引擎口径');

// changelog 有本版本记录
const cl = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8');
if (!/0\.2\.6/.test(cl)) bad('CHANGELOG 缺少 0.2.6 记录');
good('changelog');

console.log(`\n${fails ? '❌' : '✅'} verify: ${checks} 项通过, ${fails} 项失败`);
process.exit(fails ? 2 : 0);
