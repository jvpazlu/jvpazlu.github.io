import { getCollection, type CollectionEntry } from 'astro:content';

export type ContentEntry = CollectionEntry<'conteudo'>;
export type PostEntry = ContentEntry & {
	data: Extract<ContentEntry['data'], { type: 'post' }>;
};
export type ProjectEntry = ContentEntry & {
	data: Extract<ContentEntry['data'], { type: 'project' }>;
};

export function isPost(entry: ContentEntry): entry is PostEntry {
	return entry.data.type === 'post';
}

export function isProject(entry: ContentEntry): entry is ProjectEntry {
	return entry.data.type === 'project';
}

export function entrySlug(entry: ContentEntry): string {
	return entry.id.split('/').pop() ?? entry.id;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function formatDate(date: Date): string {
	const dia = String(date.getUTCDate()).padStart(2, '0');
	return `${dia} ${MESES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export async function getPosts(): Promise<PostEntry[]> {
	return (await getCollection('conteudo'))
		.filter(isPost)
		.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getProjects(): Promise<ProjectEntry[]> {
	return (await getCollection('conteudo'))
		.filter(isProject)
		.sort((a, b) => b.data.year - a.data.year);
}
