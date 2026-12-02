export function slugify(input: unknown): string {
	return String(input)
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export type FrontmatterValue = string | number | boolean | string[];

function serializeValue(value: FrontmatterValue): string {
	if (typeof value === 'number' || typeof value === 'boolean') return String(value);
	if (Array.isArray(value)) return `[${value.map(serializeValue).join(', ')}]`;
	return JSON.stringify(String(value));
}

export function toMarkdown(
	frontmatter: Record<string, FrontmatterValue>,
	body = '',
): string {
	const lines = ['---'];
	for (const [key, value] of Object.entries(frontmatter)) {
		lines.push(`${key}: ${serializeValue(value)}`);
	}
	lines.push('---');
	const normalized = String(body).replace(/\r\n/g, '\n').trim();
	return `${lines.join('\n')}\n\n${normalized}\n`;
}
