"""Photograph each <section class="fig"> of figures.html as a PNG, 2640 px wide,
the same way the chapter's first five figures were made.

Usage: render.py FIGURES_HTML OUT_DIR
Run with a Python that has Playwright (the Smallcap pipeline's .venv) and the installed Chrome.
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

NAMES = {
    "fig-6": "farm-second-attempt",
    "fig-7": "farm-passing-the-check",
}

page_path, out_dir = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
out_dir.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1400, "height": 1200}, device_scale_factor=2)
    page.goto(page_path.as_uri())
    page.wait_for_timeout(400)
    for fig, name in NAMES.items():
        target = out_dir / (name + ".png")
        box = page.locator("#" + fig).bounding_box()
        page.locator("#" + fig).screenshot(path=str(target))
        print(name + ".png", int(box["width"] * 2), "x", int(box["height"] * 2))
    browser.close()
