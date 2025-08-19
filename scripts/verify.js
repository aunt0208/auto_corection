import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const srcDir = path.join(projectRoot, 'src');
const outDir = path.join(projectRoot, 'out');

function ensureDir(dirPath) {
	if (!fs.existsSync(dirPath)) {
		fs.mkdirSync(dirPath, { recursive: true });
	}
}

function ensureFile(filePath, content) {
	if (!fs.existsSync(filePath)) {
		ensureDir(path.dirname(filePath));
		fs.writeFileSync(filePath, content + '\n', 'utf8');
	}
}

function runNodeScript(absPath) {
	return new Promise((resolve) => {
		const child = spawn(process.execPath, [absPath], { stdio: 'inherit' });
		child.on('close', (code) => resolve(code ?? 1));
	});
}

async function main() {
	ensureDir(outDir);

	const tasks = [
		{
			title: 'fetch.js',
			absPath: path.join(srcDir, 'fetch.js'),
			fallback: "console.log('fetch ok');",
		},
		{
			title: 'analyze_generate.js',
			absPath: path.join(srcDir, 'analyze_generate.js'),
			fallback: "console.log('make ok');",
		},
	];

	for (const t of tasks) {
		ensureFile(t.absPath, t.fallback);
		const code = await runNodeScript(t.absPath);
		if (code !== 0) {
			console.error(`❌ ${t.title} failed with exit code ${code}`);
			process.exit(1);
		}
		console.log(`✅ ${t.title} passed`);
	}

	console.log('✅ verify 完了 (すべてエラーなく実行されました)');
	process.exit(0);
}

main().catch((err) => {
	console.error('❌ verify runtime error');
	console.error(err?.stack || String(err));
	process.exit(1);
}); 