// integrations/live-edit.mjs
//
// Live editing for the dev server: click a paragraph, heading or list item on
// any page built from Markdown, retype it, and the change is written straight
// back into the Markdown file. Dev only. Under `astro build` this integration
// does nothing, so none of it reaches the live site.
//
// How it fits together:
// 1. A rehype plugin marks every block of plain text (a paragraph, heading or
//    list item with no images or nested blocks inside) with the file it came
//    from and the exact Markdown it was made from.
// 2. A script on every page makes those blocks editable while edit mode is on,
//    and on leaving one turns its HTML back into Markdown and posts it.
// 3. A middleware on the dev server finds that exact Markdown in the file and
//    swaps in the new text, touching nothing else. The file change makes the
//    page reload with fresh markings.
// British English throughout. No em-dashes.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ENDPOINT = '/__live-edit';
const EDITABLE = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li']);
// Inline elements the editor can turn back into Markdown. A block holding
// anything else (an image, a nested list, raw HTML) is left alone.
const INLINE = new Set(['em', 'strong', 'a', 'code', 'br']);

function canEdit(node) {
	return (node.children ?? []).every(
		(child) =>
			child.type === 'text' ||
			(child.type === 'element' && INLINE.has(child.tagName) && canEdit(child)),
	);
}

// Hast plugin for Sätteri, Astro 7's Markdown processor: mark each editable
// block with the file it came from and the Markdown it was made from.
const markSource = {
	name: 'live-edit-mark-source',
	element: {
		filter: [...EDITABLE],
		visit(node, ctx) {
			if (!ctx.fileURL || !ctx.source || !canEdit(node)) return;
			const kids = node.children ?? [];
			const first = kids[0]?.position?.start?.offset;
			const last = kids.at(-1)?.position?.end?.offset;
			if (!kids.length || first == null || last == null || last <= first) return;
			ctx.setProperty(node, 'dataEditFile', fileURLToPath(ctx.fileURL));
			ctx.setProperty(node, 'dataEditOffset', String(first));
			ctx.setProperty(node, 'dataEditSource', ctx.source.slice(first, last));
		},
	},
};

// Straight quotes typed in the browser become curly ones, as in the rest of
// the writing.
function curlQuotes(text) {
	return text
		.replace(/(^|[\s([{“‘—-])'/g, '$1‘')
		.replace(/'/g, '’')
		.replace(/(^|[\s([{‘—-])"/g, '$1“')
		.replace(/"/g, '”');
}

function readBody(req) {
	return new Promise((resolve, reject) => {
		let data = '';
		req.on('data', (chunk) => (data += chunk));
		req.on('end', () => resolve(data));
		req.on('error', reject);
	});
}

function middleware(root) {
	const contentDir = path.join(root, 'src', 'content') + path.sep;

	return async (req, res, next) => {
		if (req.url !== ENDPOINT || req.method !== 'POST') return next();

		const reply = (status, body) => {
			res.statusCode = status;
			res.setHeader('Content-Type', 'application/json');
			res.end(JSON.stringify(body));
		};

		try {
			// `parts` is the block's new text, one entry per paragraph: pressing
			// Enter while editing splits a block in two.
			const { file, source, offset, parts } = JSON.parse(await readBody(req));
			const target = path.resolve(file);

			// Only Markdown files under src/content can be written.
			if (!target.startsWith(contentDir) || !target.endsWith('.md')) {
				return reply(403, { error: 'Only Markdown files in src/content can be edited.' });
			}
			if (typeof source !== 'string' || !source || !Array.isArray(parts)) {
				return reply(400, { error: 'Nothing to save.' });
			}

			const texts = parts
				.map((part) => curlQuotes(String(part).replace(/\s+/g, ' ').trim()))
				.filter(Boolean);

			const content = await readFile(target, 'utf8');

			// Find the block's Markdown in the file. Only a whole block counts:
			// nothing but Markdown markup (#, >, - or 1.) before it on its line,
			// and the line ending straight after it. Without this a short block
			// such as "d" would match the letter d inside any word. The offset
			// counts from the start of the body, after the frontmatter, so it is
			// only a hint: if the block appears more than once, take the
			// occurrence nearest it.
			const lineStartOf = (at) => content.lastIndexOf('\n', at - 1) + 1;
			const hits = [];
			for (let at = content.indexOf(source); at !== -1; at = content.indexOf(source, at + 1)) {
				const before = content.slice(lineStartOf(at), at);
				const after = content.slice(at + source.length);
				if (/^[\s>#*+\-\d.)]*$/.test(before) && /^[ \t]*(\n|$)/.test(after)) hits.push(at);
			}
			if (!hits.length) {
				return reply(409, { error: 'The file has changed since this page loaded. Reload and try again.' });
			}
			const bodyStart = content.startsWith('---')
				? content.indexOf('\n', content.indexOf('\n---', 3) + 1) + 1
				: 0;
			const hint = bodyStart + Number(offset || 0);
			const at = hits.reduce((best, hit) => (Math.abs(hit - hint) < Math.abs(best - hint) ? hit : best));
			const lineStart = lineStartOf(at);

			// A block left empty is deleted: its whole line goes (with its #, >
			// or - markup), along with the blank line that separated it.
			if (!texts.length) {
				let before = content.slice(0, lineStart);
				let after = content.slice(at + source.length).replace(/^[ \t]*\n?/, '');
				if (/\n\n$/.test(before) || before === '') after = after.replace(/^\n+/, '');
				if (after === '') before = before.replace(/\n+$/, '\n');
				await writeFile(target, before + after, 'utf8');
				return reply(200, { ok: true, deleted: true, markdown: '' });
			}

			// New paragraphs take the same form as the block they split from:
			// the text before the block on its line says what that is.
			const prefix = content.slice(lineStart, at);
			let joiner = '\n\n';
			if (/^\s*#+\s*$/.test(prefix)) joiner = ' '; // a heading stays one line
			else if (/^\s*>/.test(prefix)) joiner = '\n' + prefix.trimEnd() + '\n' + prefix; // a quote
			else if (/^\s*([-*+]|\d+[.)])\s+$/.test(prefix)) joiner = '\n' + prefix; // a list item
			const text = texts.join(joiner);

			const updated = content.slice(0, at) + text + content.slice(at + source.length);
			if (updated !== content) await writeFile(target, updated, 'utf8');
			return reply(200, { ok: true, markdown: text });
		} catch (error) {
			return reply(500, { error: String(error?.message ?? error) });
		}
	};
}

const clientScript = `
const ENDPOINT = ${JSON.stringify(ENDPOINT)};
const KEY = 'live-edit:on';

// HTML back to Markdown, for the inline elements the plugin allows.
function toMarkdown(node) {
	let out = '';
	for (const child of node.childNodes) {
		if (child.nodeType === Node.TEXT_NODE) {
			out += child.textContent.replace(/([*_\\[\\]\`\\\\])/g, '\\\\$1');
		} else if (child.nodeType === Node.ELEMENT_NODE) {
			const inner = toMarkdown(child);
			const tag = child.tagName.toLowerCase();
			if (!inner.trim() && tag !== 'br') continue;
			if (tag === 'em' || tag === 'i') out += '*' + inner + '*';
			else if (tag === 'strong' || tag === 'b') out += '**' + inner + '**';
			else if (tag === 'a') out += '[' + inner + '](' + child.getAttribute('href') + ')';
			else if (tag === 'code') out += '\`' + child.textContent + '\`';
			else if (tag === 'br') out += ' ';
			else out += inner;
		}
	}
	return out;
}

function toast(message, ok) {
	const el = document.createElement('div');
	el.className = 'le-toast' + (ok ? '' : ' le-error');
	el.textContent = message;
	document.body.appendChild(el);
	setTimeout(() => el.remove(), ok ? 1800 : 6000);
}

const style = document.createElement('style');
style.textContent = \`
	.le-pill { position: fixed; left: 16px; bottom: 16px; z-index: 10000; font: 600 13px/1 system-ui, sans-serif;
		padding: 10px 14px; border-radius: 999px; border: 1px solid #0002; background: #fff; color: #1a1a1a;
		box-shadow: 0 2px 10px #0002; cursor: pointer; }
	.le-pill.le-on { background: #2A7DE1; color: #fff; border-color: #2A7DE1; }
	body.le-editing :is([data-edit-source], .le-new) { outline: 1px dashed #2A7DE155; outline-offset: 4px; border-radius: 2px; cursor: text; }
	body.le-editing :is([data-edit-source], .le-new):hover { outline-color: #2A7DE1; }
	body.le-editing :is([data-edit-source], .le-new):focus { outline: 2px solid #2A7DE1; background: #2A7DE10d; }
	.le-new { min-height: 1.5em; }
	.le-saving { opacity: 0.6; }
	.le-toast { position: fixed; left: 16px; bottom: 64px; z-index: 10000; font: 500 13px/1.4 system-ui, sans-serif;
		padding: 10px 14px; border-radius: 8px; background: #1a1a1a; color: #fff; max-width: 360px; }
	.le-toast.le-error { background: #b3261e; }
\`;
document.head.appendChild(style);

const blocks = () => document.querySelectorAll('[data-edit-source]');

if (blocks().length) {
	const pill = document.createElement('button');
	pill.type = 'button';
	pill.className = 'le-pill';
	document.body.appendChild(pill);

	const setMode = (on) => {
		try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
		document.body.classList.toggle('le-editing', on);
		pill.classList.toggle('le-on', on);
		pill.textContent = on ? 'Editing: click any text' : 'Edit text';
		for (const el of blocks()) {
			if (on) el.setAttribute('contenteditable', 'true');
			else el.removeAttribute('contenteditable');
		}
	};
	let saved = false;
	try { saved = localStorage.getItem(KEY) === '1'; } catch {}
	pill.addEventListener('click', () => setMode(!document.body.classList.contains('le-editing')));
	setMode(saved);

	// Each marked block is a group: the block itself plus any paragraphs made
	// by pressing Enter inside it. The group saves as one when the cursor
	// leaves it, replacing the block's Markdown with all of its paragraphs.
	const caretAtStart = (el) => {
		const sel = getSelection();
		if (!sel.rangeCount || !sel.isCollapsed) return false;
		const range = document.createRange();
		range.selectNodeContents(el);
		range.setEnd(sel.getRangeAt(0).startContainer, sel.getRangeAt(0).startOffset);
		return range.toString() === '';
	};
	const placeCaret = (el, atEnd) => {
		const range = document.createRange();
		range.selectNodeContents(el);
		range.collapse(!atEnd);
		const sel = getSelection();
		sel.removeAllRanges();
		sel.addRange(range);
	};

	// Every group with unsaved changes, so they can be sent off if the page
	// reloads (another block's save reloads it) before they are saved.
	const groups = [];
	addEventListener('pagehide', () => {
		for (const group of groups) {
			const payload = group.payload();
			if (payload) navigator.sendBeacon(ENDPOINT, JSON.stringify(payload));
		}
	});

	const all = [...blocks()];
	for (const root of all) {
		const group = { parts: [root], before: '', active: false, saving: false, gone: false };
		groups.push(group);
		const isHeading = /^H[1-6]$/.test(root.tagName);

		// What to send, or null when there is nothing new.
		group.payload = () => {
			if (group.gone || group.saving) return null;
			const changed = group.parts.length > 1 || root.innerHTML !== group.before;
			if (!group.active || !changed) return null;
			return {
				file: root.dataset.editFile,
				source: root.dataset.editSource,
				offset: root.dataset.editOffset,
				parts: group.parts.map(toMarkdown),
			};
		};

		const save = async () => {
			const payload = group.payload();
			group.active = false;
			if (!payload) return;
			group.saving = true;
			for (const part of group.parts) part.classList.add('le-saving');
			try {
				const res = await fetch(ENDPOINT, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload),
				});
				const result = await res.json();
				if (!res.ok) throw new Error(result.error || 'Save failed');
				// The page reloads with the new text shortly. Until it does, this
				// group stands for what was just written, so a second edit
				// replaces that rather than the old text.
				if (result.deleted) {
					group.gone = true;
					for (const part of group.parts) part.remove();
					toast('Deleted', true);
				} else {
					root.dataset.editSource = result.markdown;
					toast('Saved', true);
				}
			} catch (error) {
				for (const part of group.parts.slice(1)) part.remove();
				group.parts = [root];
				root.innerHTML = group.before;
				toast(error.message, false);
			} finally {
				group.saving = false;
				for (const part of group.parts) part.classList.remove('le-saving');
			}
		};

		const wire = (el) => {
			el.addEventListener('focus', () => {
				if (!group.active) { group.active = true; group.before = root.innerHTML; }
			});
			el.addEventListener('blur', () => {
				// Moving between the group's own paragraphs is not leaving it.
				setTimeout(() => { if (!group.parts.includes(document.activeElement)) save(); }, 0);
			});
			el.addEventListener('paste', (event) => {
				event.preventDefault();
				document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
			});
			el.addEventListener('keydown', (event) => {
				if (event.key === 'Escape') {
					for (const part of group.parts.slice(1)) part.remove();
					group.parts = [root];
					root.innerHTML = group.before;
					group.active = false;
					root.blur();
					return;
				}
				if (event.key === 'Enter') {
					event.preventDefault();
					if (isHeading) { el.blur(); return; } // a heading is one line
					// Split at the cursor: everything after it moves to a new
					// paragraph (or list item) just below.
					const sel = getSelection();
					const range = sel.getRangeAt(0);
					range.deleteContents();
					const tail = document.createRange();
					tail.selectNodeContents(el);
					tail.setStart(range.startContainer, range.startOffset);
					const next = document.createElement(el.tagName === 'LI' ? 'li' : 'p');
					next.className = 'le-new';
					next.setAttribute('contenteditable', 'true');
					next.appendChild(tail.extractContents());
					el.after(next);
					group.parts.splice(group.parts.indexOf(el) + 1, 0, next);
					wire(next);
					next.focus();
					placeCaret(next, false);
					return;
				}
				// Backspace in an empty block deletes it, and the cursor moves to
				// the end of the block above.
				const empty = (part) => !part.textContent.trim();
				if (event.key === 'Backspace' && el === root && group.parts.every(empty)) {
					event.preventDefault();
					for (const part of group.parts) part.innerHTML = '';
					const prev = all.slice(0, all.indexOf(root)).reverse().find((b) => b.isConnected);
					if (prev) { prev.focus(); placeCaret(prev, true); }
					else root.blur();
					return;
				}
				// Backspace at the very start of a new paragraph joins it back
				// onto the one above.
				if (event.key === 'Backspace' && el !== root && caretAtStart(el)) {
					event.preventDefault();
					const prev = group.parts[group.parts.indexOf(el) - 1];
					prev.focus();
					placeCaret(prev, true);
					const marker = getSelection().getRangeAt(0);
					while (el.firstChild) prev.appendChild(el.firstChild);
					group.parts.splice(group.parts.indexOf(el), 1);
					el.remove();
					const sel = getSelection();
					sel.removeAllRanges();
					sel.addRange(marker);
				}
			});
		};
		wire(root);
	}
}
`;

export default function liveEdit() {
	return {
		name: 'live-edit',
		hooks: {
			'astro:config:setup': ({ command, config, updateConfig, injectScript }) => {
				if (command !== 'dev') return;
				const root = fileURLToPath(config.root);
				// Sätteri reads its plugin list when it renders, so adding to it
				// here is enough. Any other processor is left alone.
				const processor = config.markdown?.processor;
				if (processor?.name !== 'satteri') return;
				processor.options.hastPlugins.push(markSource);
				updateConfig({
					vite: {
						plugins: [
							{
								name: 'live-edit-endpoint',
								configureServer(server) {
									server.middlewares.use(middleware(root));
								},
							},
						],
					},
				});
				injectScript('page', clientScript);
			},
		},
	};
}
