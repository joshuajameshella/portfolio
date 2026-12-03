// scripts/writing-pdf.mjs
//
// Makes the downloadable PDF of each piece of writing: prints /writing/<slug>
// (laid out for print by the page's own print styles; see
// src/pages/writing/[slug].astro) and saves it as public/writing/<slug>.pdf,
// where the article's "Download PDF" button points. The button shows only
// once the PDF exists. An article's slug, its address on the site, is the
// "slug" in its frontmatter, or its file's name if it has none.
//
// Chrome must be installed (see scripts/lib/chrome.mjs), and the site must be
// running for it to print. With the dev server up, every finished article:
//
//   npm run writing:pdf
//
// Or only some, by the names of their files:
//
//   npm run writing:pdf -- 001
//
// Run it again after changing an article, so its PDF keeps up. To print from
// somewhere else, give the site's address in SITE_URL.
//
// Two things are done to the page before it is printed. Charts that have a
// version drawn for white paper (research/writing-<file>/print/<name>.png,
// made by that folder's render-chart.sh) are swapped for it. And the contents
// page is given its page numbers: the article is printed once, the page each
// chapter starts on is read back out of that PDF with pdftotext (part of
// Poppler: brew install poppler), and it is printed again with the numbers
// in. Without pdftotext the contents page lists the chapters with no numbers.
// British English throughout. No em-dashes.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pageCount, withChrome } from './lib/chrome.mjs';

const site = (process.env.SITE_URL ?? 'http://localhost:4321').replace(/\/$/, '');
const content = new URL('../src/content/writing/', import.meta.url);
const output = new URL('../public/writing/', import.meta.url);

// The finished articles: not drafts, and not stand-ins yet to be written.
const finished = readdirSync(content)
	.filter((file) => file.endsWith('.md'))
	.filter((file) => {
		const frontmatter = readFileSync(new URL(file, content), 'utf8').split(/^---$/m)[1] ?? '';
		return !/^draft:\s*true/m.test(frontmatter) && !/^placeholder:\s*true/m.test(frontmatter);
	})
	.map((file) => file.slice(0, -'.md'.length));

// Where each is on the site.
const addressOf = (name) => {
	const frontmatter = readFileSync(new URL(`${name}.md`, content), 'utf8').split(/^---$/m)[1] ?? '';
	return frontmatter.match(/^slug:\s*["']?([^"'\s]+)/m)?.[1] ?? name;
};

const asked = process.argv.slice(2);
const names = asked.length ? asked : finished;
for (const name of asked) {
	if (!finished.includes(name)) {
		console.error(`There is no finished article called ${name}.`);
		process.exit(1);
	}
}

mkdirSync(output, { recursive: true });

// Swaps each chart for its white-paper version, if the article has any.
async function usePrintCharts(page, slug) {
	const folder = new URL(`../research/writing-${slug}/print/`, import.meta.url);
	if (!existsSync(folder)) return;
	const charts = Object.fromEntries(
		readdirSync(folder)
			.filter((file) => file.endsWith('.png'))
			.map((file) => [
				file.slice(0, -'.png'.length),
				`data:image/png;base64,${readFileSync(new URL(file, folder)).toString('base64')}`,
			])
	);
	await page.evaluate(`(() => {
		const charts = ${JSON.stringify(charts)};
		const swaps = [];
		for (const image of document.querySelectorAll('.post .body img')) {
			const from = decodeURIComponent(image.currentSrc || image.src);
			const name = Object.keys(charts).find((name) => from.includes('/' + name + '.'));
			if (!name) continue;
			image.removeAttribute('srcset');
			image.src = charts[name];
			swaps.push(image.decode().catch(() => undefined));
		}
		return Promise.all(swaps).then(() => swaps.length);
	})()`);
}

// The page each entry of the contents starts on, read from a printed PDF:
// every chapter starts a new page, so it is the first page after the
// contents whose text opens with the chapter's heading.
function startingPages(file, entries) {
	let text;
	try {
		text = execFileSync('pdftotext', [file, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
	} catch {
		console.warn('pdftotext was not found, so the contents page has no page numbers (brew install poppler).');
		return {};
	}
	const plain = (words) => words.toLowerCase().replace(/[^a-z0-9]+/g, '');
	const pages = text.split('\f').map(plain);
	const found = {};
	let from = 2; // after the title page and the contents
	for (const [key, heading] of entries) {
		const at = pages.findIndex((words, index) => index >= from && words.startsWith(plain(heading)));
		if (at < 0) continue;
		found[key] = at + 1;
		from = at + 1;
	}
	return found;
}

try {
	await withChrome(async (page) => {
		for (const name of names) {
			const slug = addressOf(name);
			const url = `${site}/writing/${slug}`;
			await page.open(url);
			if (!(await page.evaluate(`!!document.querySelector('.post .body')`))) {
				throw new Error(`${url} is not an article.`);
			}
			await usePrintCharts(page, name);
			await page.forPrint();
			const file = fileURLToPath(new URL(`${slug}.pdf`, output));
			writeFileSync(file, await page.pdf());

			// Again, with the contents page numbered.
			const entries = await page.evaluate(
				`[...document.querySelectorAll('[data-toc-page]')].map((cell) => [cell.dataset.tocPage, cell.previousElementSibling.textContent])`
			);
			const starts = startingPages(file, entries);
			await page.evaluate(`(() => {
				const starts = ${JSON.stringify(starts)};
				for (const cell of document.querySelectorAll('[data-toc-page]')) cell.textContent = starts[cell.dataset.tocPage] ?? '';
			})()`);
			const pdf = await page.pdf();
			writeFileSync(file, pdf);
			const pages = pageCount(pdf);
			console.log(`Saved ${file} (${Math.round(pdf.length / 1024)} KB, ${pages} page${pages === 1 ? '' : 's'}).`);
		}
	});
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
