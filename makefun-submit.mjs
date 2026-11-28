import { spawnSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const competition = 'make-minecraft-01';
const usage = 'Usage: node makefun-submit.mjs REPO SEALED_RECORDING_ID TITLE KEYPAIR [--repo-url GITHUB_URL] [-- RUN_FACT_FLAGS...]';

function fail(message) {
  console.error(`makefun-submit: ${message}`);
  process.exit(2);
}

const argv = process.argv.slice(2);
if (argv.length === 1 && argv[0] === '--help') {
  console.log(usage);
  process.exit(0);
}

const [repoArg, recording, title, keypairArg, ...options] = argv;
if (!repoArg || !recording || !title?.trim() || !keypairArg) fail(usage);
if (recording.startsWith('-') || /[\s,<>]/u.test(recording)) {
  fail(`Provide the sealed recording ID issued by the kit for ${competition}.`);
}

let repoUrl;
if (options[0] === '--repo-url') {
  options.shift();
  repoUrl = options.shift();
  if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(repoUrl ?? '')) {
    fail('--repo-url must be a GitHub repository URL.');
  }
}
if (options.length && options.shift() !== '--') fail(usage);

const reserved = new Set([
  '--', '--competition', '--recording', '--recording_ids', '--recording-ids',
  '--source', '--repo', '--repo-url', '--commit', '--title', '--keypair', '--harness',
]);
for (const item of options) {
  const flag = item.split('=', 1)[0];
  if (reserved.has(flag) || flag.startsWith('--transcript')) {
    fail(`Do not override ${flag} in the run-fact arguments.`);
  }
}

const kit = dirname(fileURLToPath(import.meta.url));
const cli = resolve(kit, 'cli', 'makefun.mjs');
const repo = resolve(repoArg);
const keypair = resolve(keypairArg);
if (!statSync(cli, { throwIfNoEntry: false })?.isFile()) {
  fail('Save this helper in the unpacked kit root, alongside cli/.');
}
if (!statSync(keypair, { throwIfNoEntry: false })?.isFile()) {
  fail('KEYPAIR must name your make.fun signing keypair file.');
}

function git(...args) {
  const result = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
  if (result.error) fail(result.error.message);
  if (result.status !== 0) fail(result.stderr?.trim() || 'Could not inspect the entry repository.');
  return result.stdout.trim();
}

const commit = git('rev-parse', '--verify', 'HEAD^{commit}');
if (git('status', '--porcelain=v1', '--untracked-files=normal')) {
  fail('The entry checkout is not clean. Submit from the exact committed tree built in the sealed session.');
}

const source = repoUrl ? ['--repo-url', repoUrl, '--repo', repo] : ['--source', repo];
const result = spawnSync(process.execPath, [
  cli, 'submit', '--competition', competition, '--recording', recording,
  ...source, '--commit', commit, '--title', title, '--keypair', keypair,
  '--harness', 'freebuff', ...options,
], { cwd: kit, stdio: 'inherit' });

if (result.error) fail(result.error.message);
if (result.status === null) fail(`The make.fun CLI did not complete (${result.signal ?? 'no exit status'}).`);
process.exitCode = result.status;
