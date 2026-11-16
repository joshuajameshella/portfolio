---
title: The Build
date: 2026-09-12
---

Every great tech company starts in a garage. Well, Smallcap gets to start its life in similar cramped, dusty conditions: on a Mac mini at home, with 8GB of memory and, as of a month ago, just 2.9GB of free disk space.

It began life with the name ‘AIM100’, with everything on that one Mac: the code, the reports, the database, even a test copy of the website. Fine for tinkering, but a website needs a proper home. So at the end of September, and after a week of getting sunburned in Greece, I wrote a plan to move it all to Google Cloud.

Five weeks on, the Mac is still doing most of the work, and this is where I keep track of how it all fits together. It changes most days, so don’t be surprised if some of this is out of date by the time you read it.

### Tools of the Trade

Under the hood, Smallcap is three projects: a pipeline that finds and reads the reports, an API that serves up what it’s learnt, and the website you actually see.

The pipeline is written in Python, split into ten small packages that each focus on one job: finding reports, reading them, building the database, and so on. Each one has its own tests, which cover 100% of its code. Overkill for a side project? Probably. But when the thing reading your accounts is an AI, I want to make sure it’s right.

The reading is done by Claude, Anthropic’s AI models, running through Claude Code on my own £180/month subscription. So I’m not paying per report. Instead, each company’s ten years of reports uses about 1% of my weekly allowance, so I’m capping it at 50 new companies a week. At that rate, I should have all AIM companies done by mid December.

![System architecture diagram: one Mac mini, three AI models and a few pounds of cloud. On the Mac mini at home, a scheduler (macOS launchd) wakes the Python pipeline at 9am and for four catch-up runs. The pipeline works with Claude Code, which runs the AI models on a £180 plan, and writes everything it learns to a SQLite database of about 415MB. Claude Code calls Anthropic’s three models: Haiku, the smallest, takes the first look at every file; Sonnet reads the figures and writes the briefs; Opus, the biggest, writes the 60-second summaries. The database is uploaded after every run to Google Cloud in London, where Cloud Storage holds the reports, snapshots and backups, an API on Cloud Run serves the database and report PDFs, and the website, built with Next.js, also runs on Cloud Run. Cloudflare is the only way in for readers.](../../../assets/projects/smallcap/smallcap-stack.png)

Each model has the job it’s best suited to. Haiku, the smallest and cheapest, takes the first look at every file. Sonnet reads the figures and writes a brief of each report. And Opus, the biggest, writes a 60-second report summary at the end.

Everything the pipeline learns goes into one SQLite database (only about 415MB so far), which gets uploaded to Google Cloud. The API and the website run there too. It’s costing a few pounds a month, and there’s an alert set in case it ever creeps up.

### Rise and Shine

Every morning at 9am, the Mac wakes up and works through the same routine:

![Diagram of the daily run: every morning at 9am, the Mac works through five steps, and a report that appears on a company’s website at 7am is usually on Smallcap by 10am. 1, Find: code watches the FCA’s feed for results published since the last run, then fetches the report from the company’s website first, then the FCA or Companies House. 2, Virus check: code applies PDF rules and an antivirus scan (ClamAV), then an AI model (Haiku, then Sonnet) says whose report it is and which year, and code checks the proof. 3, Read: Sonnet pulls out about 60 figures, each with the page it came from, and code checks the balance sheet, cash and earnings per share add up. 4, Explain: Sonnet writes a brief of the business, the year and the risks, and Opus writes a 60-second summary whose every number code checks. 5, Publish: code builds the SQLite database of figures, briefs, summaries and share prices, and sends it to Google Cloud after seven gates. Four catch-up runs later in the day add three new companies each.](../../../assets/projects/smallcap/daily-run.png)

1. **Find:** check the FCA’s feed of company announcements for any results just published, and fetch the reports from the company’s website, the FCA or Companies House.
2. **Virus Check:** scan every file for anything nasty, then make sure it really is the report it claims to be.
3. **Read:** pull about 60 figures out of each report, each with the page it came from, and check they add up.
4. **Explain:** write a brief of each report, and a 60-second summary.
5. **Publish:** build the database and send it to Google Cloud.

At the moment, a report that appears on a company’s website at 7am is usually on Smallcap by 10am.

All of it comes from free sources. Two weeks ago, I cut out paid sources altogether, including the London Stock Exchange’s news service. It costs an eye-watering £18,500 a year, and its terms don’t allow its text to be given to an AI anyway.

Quite the hurdle for a website whose whole job is giving text to an AI…

The rest of the day is spent catching up. Four more runs work through the backlog, adding three new companies at a time. As of today, 503 companies are live, and 122 are still waiting their turn. Once the last one is in, I’ll switch the extra runs off.

There’s one golden rule: no person in the loop. Not even me! With the rapid pace at which the process is working through reports, a human in the loop would be a bottleneck, and unsustainable.

The AI does the reading, and code checks everything it says. If it finds a missing report, code downloads it and checks the company name and year inside the file. If it writes a summary, code makes sure every number in it appears in the figures it was given. Anything that can’t be proved gets tried again later, rather than landing on my desk.

![Diagram: the AI does the work, and code checks its evidence. Every job, whether a report to find, a file to name or a summary to write, goes to an AI model, which does it and shows its evidence. Code checks the evidence: if it is proved, the result is accepted and goes on to the next step or the website; if not, it is tried again later on a schedule, days or weeks later. Nothing ever lands on my desk. Three examples: to find a missing report, the AI searches the web and suggests a link, and code downloads it and checks the company’s name and the year are inside the file, or searches again a week later. To name a new file, the AI reads it blind and quotes whose report it is, and code checks the quoted words really are in the file, or reads it again three days later. To write a summary, Opus writes 160 words from the figures, and code checks every number appears in the figures it was given, or sends it back to be written again.](../../../assets/projects/smallcap/no-person-in-the-loop.png)

Of course, it’s not all smooth sailing. The old reports are proving the hardest to find. Some companies have changed their names, and their old websites have disappeared with them. So, as of yesterday, Smallcap also searches the Internet Archive. It got turned away after a single download at first, because it was pretending to be a web browser. Once it introduced itself honestly, six years of one company’s reports came down in a single run. Honesty really is the best policy!

### Stranger Danger

Those security-conscious individuals among you may have spotted an issue... Every day, Smallcap downloads PDFs from websites I’ve never visited, and opens them on my own computer. Scary!

“Who would hide a virus in an annual report?” I hear you ask. Probably nobody. But PDFs aren’t as innocent as they look. They can carry JavaScript, hidden attachments, even instructions to launch other programs. So before anything reads a file, code takes it apart and looks for all of those. Then an antivirus scans it. Anything that fails, or can’t be checked, goes into quarantine, where nothing will ever open it.

Annual reports are turning out to be surprisingly heavy going for an antivirus. It scans every image, chart and font inside a PDF as a file of its own, and by default it gives up after 10,000. Last week, Plus500’s reports for 2020 and 2021 went straight past that, and both ended up in quarantine. The limit is now a million.

Next comes the AI’s check. Each file is handed over blind, named simply “report.pdf”, and the AI has to say whose report it is, what kind, which year, and quote the words that prove it. Code then makes sure those words really are in the file. The AI is only allowed to read, too, so a cleverly worded PDF can’t talk it into doing anything else. Nothing goes on the website unless it has passed both checks.

![Security diagram: every PDF is a stranger until it passes two checks. A PDF downloaded from a company’s website goes through four stages. 1, code takes it apart and looks for JavaScript, hidden attachments or instructions to launch programs. 2, an antivirus scan (ClamAV) checks every image, chart and font, up to a million in each file. A file that fails either goes into quarantine, where nothing will ever open it. 3, an AI model (Haiku, then Sonnet) is handed the file as “report.pdf”, allowed only to read, and says whose report it is, quoting the proof. 4, code checks the quoted words really are printed in the file. A file that fails either is held as unconfirmed, and nothing reads or publishes it. Only a file cleared by both checks is read and published to the website. In the cloud: every storage bucket is private, the API won’t talk to anyone without permission, Cloudflare is the only way in and slows down anyone hammering it, and there is no user data, because accounts live only in the website.](../../../assets/projects/smallcap/security-checks.png)

The cloud side is locked down too. Every storage bucket is private, the API won’t talk to anyone without permission, and the only way to reach the website is through Cloudflare, which also slows down anyone hammering it. And the pipeline knows nothing about Smallcap’s users at all. Accounts live only in the website, so there’s nothing personal in there to lose.

### Belt and Braces

Smallcap’s results used to live in git, right alongside the code. In fact, the first commit had 3 million lines of code.

![Screenshot from GitHub of the change’s summary: more than 3,000 files changed, with 3,037,986 lines added and 3,673,295 removed.](../../../assets/projects/smallcap/github-first-commit.jpg)

Since 9 October, nothing the pipeline writes goes anywhere near it. The Mac holds the data, and a daily backup holds a second copy.

Every morning, once the 9am run has published, the pipeline bundles up everything that can’t easily be recreated: the company list, the queue, every figure the AI has read, and every brief and summary. (The database can be rebuilt from those at any time, so it doesn’t need backing up.) That goes to its own bucket on Google Cloud, which keeps 30 days of versions. If the backup fails, the whole run counts as a failure.

If the worst does happen, the rule is to restore from the backup, never to re-run everything. Smallcap used to know companies by their ticker, but tickers change. Now every company gets its own permanent ID the first time Smallcap meets it. Starting again would hand out new ones, and every company would lose track of ten years of its own reports.

The website gets the same care. Every database the pipeline publishes is saved as a snapshot, and the newest 60 are kept. Not the last 60 days, the last 60 snapshots: if the pipeline ever stopped publishing, a rule based on age would quietly delete the one the website is still using!

Before a new snapshot goes live, it has to pass seven gates: no companies lost, no reports lost, no table shrinking by more than 2%, no share price more than four days old, and a few more. Fail one, and the website simply keeps yesterday’s data. And if something slips through anyway, rolling the website back to an earlier day takes seconds.

![Diagram of how it all fits together: how a report gets from a company’s website to yours. So far, 7,824 reports collected, 370,635 figures read, 503 companies live and £0 spent on data. The reports come from four free sources: company websites, where reports appear first; the FCA, the regulator’s archive; Companies House, with every company’s accounts; and the Internet Archive, for reports since removed. The Mac mini at home does the work every morning at 9am, in five steps: Find new reports from free sources only (Python); Check with a virus scan and an AI check that it is the right report (ClamAV and Haiku); Read about 60 figures from each report (Sonnet); Explain with a brief and a 60-second summary (Sonnet and Opus); and Build one database of everything learnt (SQLite). Google Cloud then checks, keeps and serves it: seven gates, where failing one keeps yesterday’s data; then a backup every morning, with 30 days of versions kept; storage of every report and the newest 60 snapshots, so the website can be rolled back to an earlier snapshot in seconds; an API on Cloud Run that hands the website what it asks for; and the website itself, built with Next.js. Cloudflare is the only way in, out to you in any web browser.](../../../assets/projects/smallcap/how-it-fits-together.png)

I don’t think that’s bad for a Mac that was down to its last 2.9GB a month ago.

What it doesn’t do yet is tell you what any of these companies are actually worth. For now, I’m running the valuations by hand. But that’s a story for a later chapter…
