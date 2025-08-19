import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.resolve(process.cwd(), 'public');

const contentTypeByExt = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'application/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.webp': 'image/webp',
	'.ico': 'image/x-icon'
};

function resolveFilePath(urlPath) {
	try {
		const decodedPath = decodeURI(urlPath.split('?')[0]);
		let filePath = path.join(publicDir, decodedPath);
		if (filePath.endsWith(path.sep)) {
			filePath = path.join(filePath, 'index.html');
		}
		// Prevent path traversal
		const normalized = path.normalize(filePath);
		if (!normalized.startsWith(publicDir)) {
			return null;
		}
		return normalized;
	} catch {
		return null;
	}
}

const server = http.createServer((req, res) => {
	const filePath = resolveFilePath(req.url === '/' ? '/index.html' : req.url);
	if (!filePath) {
		res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
		res.end('Bad Request');
		return;
	}

	fs.stat(filePath, (err, stats) => {
		if (err || !stats.isFile()) {
			res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
			res.end('Not Found');
			return;
		}
		const ext = path.extname(filePath).toLowerCase();
		const contentType = contentTypeByExt[ext] || 'application/octet-stream';
		res.writeHead(200, { 'Content-Type': contentType });
		fs.createReadStream(filePath).pipe(res);
	});
});

const port = Number(process.env.PORT || 3000);
server.listen(port, () => {
	console.log(`Static server running at http://localhost:${port}`);
	console.log(`Serving directory: ${publicDir}`);
}); 