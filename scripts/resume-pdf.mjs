// scripts/resume-pdf.mjs
//
// Makes the downloadable resume: prints /print/resume (the resume laid out on
// one sheet of A4; see src/pages/print/resume.astro) to a PDF, and saves it in
// public/ where the about page's "Download resume" button points.
//
// It drives a copy of Chrome with no window, so Chrome must be installed, and
// the site must be running for it to print. With the dev server up:
//
//   npm run resume:pdf
//
// To print from somewhere else, pass the address of the page:
//
//   npm run resume:pdf -- https://joshuajameshell.co.uk/print/resume
//
// If Chrome is not in the usual place, give its path in CHROME_PATH. Once a
// month, .github/workflows/resume-pdf.yml runs this on GitHub and commits the
// result.
// British English throughout. No em-dashes.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const url = process.argv[2] ?? 'http://localhost:4321/print/resume';
const output = fileURLToPath(new URL('../public/josh-hellawell-resume.pdf', import.meta.url));

const chrome = [
	process.env.CHROME_PATH,
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/Applications/Chromium.app/Contents/MacOS/Chromium',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium',
].find((path) => path && existsSync(path));
if (!chrome) {
	console.error('Chrome was not found. Set CHROME_PATH to where it is installed.');
	process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), 'resume-pdf-'));
// On a CI machine (the monthly GitHub Action), Chrome's sandbox may not be
// allowed to start; it only ever opens the resume page there.
const flags = ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run'];
if (process.env.CI) flags.push('--no-sandbox');
// On CI, what Chrome says about itself is kept, to show if printing fails.
const browser = spawn(chrome, [...flags, 'about:blank'], {
	stdio: ['ignore', 'ignore', process.env.CI ? 'pipe' : 'ignore'],
});
let chromeSaid = '';
browser.stderr?.on('data', (chunk) => (chromeSaid = (chromeSaid + chunk).slice(-6000)));

try {
	// Wait for Chrome to come up, then talk to its one page.
	let target;
	for (let tries = 0; tries < 50 && !target; tries++) {
		await sleep(200);
		try {
			const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
			target = pages.find((page) => page.type === 'page');
		} catch {
			// Not listening yet.
		}
	}
	if (!target) throw new Error('Chrome did not start.');

	const socket = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise((resolve) => (socket.onopen = resolve));
	let id = 0;
	const pending = new Map();
	const waiting = new Map(); // events being waited for
	socket.onmessage = (event) => {
		const message = JSON.parse(event.data);
		if (message.id && pending.has(message.id)) {
			const { resolve, reject } = pending.get(message.id);
			pending.delete(message.id);
			if (message.error) reject(new Error([message.error.message, message.error.data].filter(Boolean).join(': ')));
			else resolve(message.result);
		} else if (waiting.has(message.method)) {
			waiting.get(message.method)(message.params);
			waiting.delete(message.method);
		}
	};
	const send = (method, params = {}) =>
		new Promise((resolve, reject) => {
			pending.set(++id, { resolve, reject });
			socket.send(JSON.stringify({ id, method, params }));
		});
	const once = (method) => new Promise((resolve) => waiting.set(method, resolve));

	await send('Page.enable');
	const loaded = once('Page.loadEventFired');
	const { errorText } = await send('Page.navigate', { url });
	if (errorText) throw new Error(`${url} could not be opened (${errorText}). Is the site running?`);
	await loaded;
	// The page must be the resume, with its fonts and photograph in.
	const { result } = await send('Runtime.evaluate', {
		expression: `document.fonts.ready.then(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)))).then(() => !!document.querySelector('[data-resume]'))`,
		awaitPromise: true,
		returnByValue: true,
	});
	if (!result.value) throw new Error(`${url} is not the resume page.`);

	const { data } = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
	const pdf = Buffer.from(data, 'base64');
	writeFileSync(output, pdf);
	const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
	console.log(`Saved ${output} (${Math.round(pdf.length / 1024)} KB, ${pages} page${pages === 1 ? '' : 's'}).`);
	socket.close();
} catch (error) {
	console.error(error.message);
	if (chromeSaid) console.error(`Chrome said:\n${chromeSaid}`);
	process.exitCode = 1;
} finally {
	browser.kill();
	await sleep(300);
	rmSync(profile, { recursive: true, force: true });
}
