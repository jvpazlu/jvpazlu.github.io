import { books, stack, tags } from './catalogs.ts';

const bookOptions: Array<[string, string]> = books.map(({ title, author, year }) => [
	title,
	`${title} — ${author} (${year})`,
]);

export type FieldType =
	| 'text'
	| 'date'
	| 'number'
	| 'url'
	| 'textarea'
	| 'markdown'
	| 'select'
	| 'tags';

export interface Field {
	name: string;
	label: string;
	type: FieldType;
	required?: boolean;
	default?: string | string[];
	options?: Array<string | [string, string]>;
	hint?: string;
	inFrontmatter?: boolean;
	when?: { field: string; equals: string };
}

export interface CollectionDef {
	type: 'post' | 'project';
	label: string;
	tab: string;
	dir: string;
	urlPrefix: string;
	slugFrom: string;
	fields: Field[];
}

export const collections = {
	post: {
		type: 'post',
		label: 'post',
		tab: 'posts',
		dir: 'src/content/posts',
		urlPrefix: 'blog',
		slugFrom: 'title',
		fields: [
			{ name: 'title', label: 'título', type: 'text', required: true },
			{ name: 'date', label: 'data', type: 'date', required: true, default: 'today' },
			{
				name: 'tags',
				label: 'tags',
				type: 'tags',
				options: tags,
			},
			{
				name: 'book',
				label: 'livro',
				type: 'select',
				options: bookOptions,
			},
			{ name: 'body', label: 'corpo (markdown)', type: 'markdown', inFrontmatter: false },
		],
	},
	project: {
		type: 'project',
		label: 'projeto',
		tab: 'projetos',
		dir: 'src/content/projetos',
		urlPrefix: 'projetos',
		slugFrom: 'name',
		fields: [
			{ name: 'name', label: 'nome', type: 'text', required: true },
			{ name: 'year', label: 'ano', type: 'number', required: true },
			{ name: 'description', label: 'descrição', type: 'textarea' },
			{
				name: 'stack',
				label: 'stack',
				type: 'tags',
				options: stack,
			},
			{ name: 'repo', label: 'repositório', type: 'url' },
			{ name: 'body', label: 'corpo (markdown)', type: 'markdown', inFrontmatter: false },
		],
	},
} satisfies Record<string, CollectionDef>;

export type CollectionKey = keyof typeof collections;

export function getCollection(key: string): CollectionDef | undefined {
	if (Object.hasOwn(collections, key)) {
		return collections[key as CollectionKey];
	}
	return undefined;
}
