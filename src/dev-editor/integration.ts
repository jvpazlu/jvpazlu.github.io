import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { getCollection, type CollectionDef, type Field } from './collections.ts';
import { slugify, toMarkdown, type FrontmatterValue } from './serialize.ts';

const BODY_LIMIT = 1024 * 1024;

class PayloadTooLargeError extends Error {
	status = 413;
	constructor() {
		super('payload muito grande');
	}
}

function send(res: ServerResponse, status: number, payload: Record<string, unknown>): void {
	res.statusCode = status;
	res.setHeader('content-type', 'application/json; charset=utf-8');
	res.end(JSON.stringify(payload));
}

function isLocalHost(host = ''): boolean {
	const name = host.split(':')[0];
	return name === 'localhost' || name === '127.0.0.1' || name === '::1' || name === '[::1]';
}

function readBody(req: IncomingMessage): Promise<string> {
	return new Promise((resolve, reject) => {
		let size = 0;
		const chunks: Buffer[] = [];
		req.on('data', (chunk: Buffer | string) => {
			const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
			size += buf.length;
			if (size > BODY_LIMIT) {
				reject(new PayloadTooLargeError());
				req.destroy();
				return;
			}
			chunks.push(buf);
		});
		req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
		req.on('error', reject);
	});
}

function isEmpty(value: unknown): value is null | undefined | '' | [] {
	return (
		value === null ||
		value === undefined ||
		value === '' ||
		(Array.isArray(value) && value.length === 0)
	);
}

function coerce(field: Field, raw: unknown): string | number | string[] | null {
	if (raw === null || raw === undefined) return field.type === 'tags' ? [] : null;
	switch (field.type) {
		case 'number': {
			if (raw === '') return null;
			return Number(raw);
		}
		case 'tags': {
			const list = Array.isArray(raw) ? raw : String(raw).split(',');
			return list.map((item) => String(item).trim()).filter(Boolean);
		}
		default:
			return String(raw).trim();
	}
}

function prepare(collection: CollectionDef, input: Record<string, unknown>) {
	const errors: string[] = [];
	const frontmatter: Record<string, FrontmatterValue> = { type: collection.type };

	for (const field of collection.fields) {
		if (field.inFrontmatter === false) continue;
		const value = coerce(field, input[field.name]);

		if (field.required && isEmpty(value)) {
			errors.push(`${field.label} é obrigatório`);
			continue;
		}
		if (value === null || isEmpty(value)) continue;

		if (field.type === 'date' && (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))) {
			errors.push(`${field.label} inválida (use AAAA-MM-DD)`);
			continue;
		}
		if (field.type === 'number' && (typeof value !== 'number' || !Number.isFinite(value))) {
			errors.push(`${field.label} deve ser um número`);
			continue;
		}
		if (field.type === 'url' && (typeof value !== 'string' || !/^https?:\/\/\S+$/.test(value))) {
			errors.push(`${field.label} deve ser uma URL http(s)`);
			continue;
		}

		frontmatter[field.name] = value;
	}

	const bodyField = collection.fields.find((field) => field.inFrontmatter === false);
	const body = bodyField ? String(input[bodyField.name] ?? '') : '';

	return { errors, frontmatter, body };
}

async function uniqueSlug(dir: string, requested: string): Promise<string> {
	const base = requested || 'sem-titulo';
	let candidate = base;
	let n = 2;
	while (true) {
		try {
			await fs.access(path.join(dir, `${candidate}.md`));
			candidate = `${base}-${n++}`;
		} catch {
			return candidate;
		}
	}
}

export function devEditor(): AstroIntegration {
	let projectRoot = process.cwd();

	return {
		name: 'dev-editor',
		hooks: {
			'astro:config:setup': ({ config, command, injectRoute }) => {
				projectRoot = fileURLToPath(config.root);
				if (command !== 'dev') return;
				injectRoute({
					pattern: '/editor',
					entrypoint: new URL('./Editor.astro', import.meta.url),
					prerender: false,
				});
			},
			'astro:server:setup': ({ server, refreshContent }) => {
				server.middlewares.use('/api/dev-editor', async (req, res) => {
					try {
						if (!isLocalHost(req.headers.host)) {
							return send(res, 403, { ok: false, error: 'host não permitido' });
						}

						const key = decodeURIComponent(
							(req.url || '').split('?')[0].replace(/^\/+|\/+$/g, ''),
						);
						const collection = getCollection(key);
						if (!collection) {
							return send(res, 404, { ok: false, error: `coleção "${key}" desconhecida` });
						}

						if (req.method !== 'POST') {
							res.setHeader('allow', 'POST');
							return send(res, 405, { ok: false, error: 'método não permitido' });
						}
						const contentType = String(req.headers['content-type'] || '');
						if (!contentType.includes('application/json')) {
							return send(res, 415, {
								ok: false,
								error: 'content-type deve ser application/json',
							});
						}

						const raw = await readBody(req);
						let parsed: unknown;
						try {
							parsed = JSON.parse(raw);
						} catch {
							return send(res, 400, { ok: false, error: 'JSON inválido' });
						}
						if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
							return send(res, 400, { ok: false, error: 'JSON inválido' });
						}
						const input = parsed as Record<string, unknown>;

						const { errors, frontmatter, body } = prepare(collection, input);
						if (errors.length) {
							return send(res, 422, { ok: false, error: errors.join('; ') });
						}

						const dir = path.join(projectRoot, collection.dir);
						await fs.mkdir(dir, { recursive: true });

						const requested = slugify(input.slug || frontmatter[collection.slugFrom]);
						const slug = await uniqueSlug(dir, requested);
						const filePath = path.join(dir, `${slug}.md`);
						const tmpPath = `${filePath}.tmp`;

						await fs.writeFile(tmpPath, toMarkdown(frontmatter, body), 'utf8');
						await fs.rename(tmpPath, filePath);

						try {
							await refreshContent?.({});
						} catch (error) {
							console.warn('[dev-editor] falha ao recarregar conteúdo:', error);
						}

						return send(res, 200, {
							ok: true,
							collection: key,
							slug,
							path: path.relative(projectRoot, filePath),
						});
					} catch (error) {
						console.error('[dev-editor]', error);
						const status = error instanceof PayloadTooLargeError ? error.status : 500;
						return send(res, status, {
							ok: false,
							error: status === 413 ? 'payload muito grande' : 'falha ao salvar o conteúdo',
						});
					}
				});
			},
		},
	};
}

export default devEditor;
