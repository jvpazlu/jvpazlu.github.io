export const tags: string[] = [
	'banco de dados',
	'arquitetura',
	'performance',
	'carreira',
	'livros',
	'dicas',
];

export interface Book {
	title: string;
	author: string;
	year: number;
}

export const books: Book[] = [
	{
		title: 'Designing Data-Intensive Applications',
		author: 'Martin Kleppmann',
		year: 2017,
	},
	{
		title: 'AI Engineering',
		author: 'Chip Huyen',
		year: 2025,
	},
];

export const stack: string[] = [
	'javascript',
	'typescript',
	'astro',
	'react',
	'postgres',
	'html',
	'css',
	'python',
];
