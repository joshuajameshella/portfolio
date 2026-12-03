// scripts/lib/chrome.mjs
//
// Opens a page in a copy of Chrome with no window and lets a script look at
// it and print it to a PDF. Used by writing-pdf.mjs; resume-pdf.mjs predates
// it and still drives Chrome itself.
//
// Chrome must be installed. If it is not in the usual place, give its path in
// CHROME_PATH.
// British English throughout. No em-dashes.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function findChrome() {
	return [
		process.env.CHROME_PATH,
		'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
		'/Applications/Chromium.app/Contents/MacOS/Chromium',
		'/usr/bin/google-chrome',
		'/usr/bin/chromium',
	].find((path) => path && existsSync(path));
}

// Starts Chrome and hands `work` a function that opens a page. Chrome is shut
// and its profile removed afterwards, however `work` ends.
export async function withChrome(work) {
	const chrome = findChrome();
	if (!chrome) throw new Error('Chrome was not found. Set CHROME_PATH to where it is installed.');

	const port = 9300 + Math.floor(Math.random() * 500);
	const profile = mkdtempSync(join(tmpdir(), 'site-pdf-'));
	// On a CI machine (the monthly GitHub Action), Chrome's sandbox may not be
	// allowed to start; it only ever opens the site's own pages there.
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

		const page = {
			// Opens the address and waits for it to load, with its fonts and
			// pictures in.
			async open(url, { width, height } = {}) {
				if (width) {
					await send('Emulation.setDeviceMetricsOverride', {
						width,
						height: height ?? 900,
						deviceScaleFactor: 1,
						mobile: false,
					});
				}
				const loaded = once('Page.loadEventFired');
				const { errorText } = await send('Page.navigate', { url });
				if (errorText) throw new Error(`${url} could not be opened (${errorText}). Is the site running?`);
				await loaded;
				// Pictures lower down a long page load lazily, so each is asked to
				// load now. A picture that never settles is given up on after a while
				// rather than holding the print forever.
				await page.evaluate(
					`document.fonts.ready.then(() => Promise.race([
						Promise.all([...document.images].map((image) => {
							image.loading = 'eager';
							return image.decode().catch(() => undefined);
						})),
						new Promise((resolve) => setTimeout(resolve, 15000)),
					]))`
				);
			},
			// Runs an expression in the page and returns its value.
			async evaluate(expression) {
				const { result, exceptionDetails } = await send('Runtime.evaluate', {
					expression,
					awaitPromise: true,
					returnByValue: true,
				});
				if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
				return result.value;
			},
			// Lays the page out as it will print, so that type and pictures used
			// only in print are fetched before the PDF is made.
			async forPrint() {
				await send('Emulation.setEmulatedMedia', { media: 'print' });
				await page.evaluate(
					`Promise.all([...document.fonts].map((font) => font.load().catch(() => undefined)))
						.then(() => document.fonts.ready)
						.then(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
						.then(() => true)`
				);
			},
			// The page printed as its print styles lay it out.
			async pdf() {
				const { data } = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
				return Buffer.from(data, 'base64');
			},
		};

		const result = await work(page);
		socket.close();
		return result;
	} catch (error) {
		if (chromeSaid) error.message += `\nChrome said:\n${chromeSaid}`;
		throw error;
	} finally {
		browser.kill();
		await sleep(300);
		rmSync(profile, { recursive: true, force: true });
	}
}

// How many pages a PDF has.
export function pageCount(pdf) {
	return (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
}
