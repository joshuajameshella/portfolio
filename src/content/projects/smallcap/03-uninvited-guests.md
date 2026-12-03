---
title: Uninvited Guests
date: 2026-12-01
---

In the space of four days, Smallcap’s traffic more than tripled. Unfortunately, almost none of the new visitors were human.

### Too Good to Be True

4am on Sunday 29th November - I wake up and instinctively grab my phone. I can’t say if grabbing my phone was to check the time, or simply inbuilt muscle memory at this point. Either way, I see an email from Cloudflare with the title “[WARNING]”.

Apparently, Smallcap had used 76% of its daily allowance. The free plan covers 100,000 requests a day. If we go over this limit, every visitor gets an error page until midnight.

Had Smallcap gone viral overnight? Sadly not...

The logs showed 71,000 requests reaching the website on 28 November, and more than 55,000 of them came from one very dedicated reader - a scraping farm.

Thousands of addresses across China, Hong Kong and Singapore, each asking for only a handful of pages, and between them working through almost every company on the site.

![Stacked bar chart of requests a day reaching smallcap.finance from 24 to 30 November 2026, split into the scraping farm and everything else. The total rose from 19,903 on 24 November to 71,141 on 28 November, when 55,473 requests (78%) came from the farm. Everything else stayed between about 14,000 and 23,000 a day.](../../../assets/projects/smallcap/farm-traffic-by-day.png)

Ten years of figures, copied in a day.

Unfortunately, when creating the rules around the website, I had failed to put myself in the mindset of a bot data scraping farm. I had just assumed each user would just use their own IP address to access the website. Since that’s what I would do!

In reality, the limits counted requests per address, and the scraping farm spread each request across hundreds of IP addresses.

### Friend or Foe?

Just blocking them wouldn’t work, unfortunately…

Lock the door too tightly, and I’d be turning away the very people Smallcap is for. So the job was a little more delicate:

- **Stay online:** keep the site up for real readers, and well clear of that 100,000 limit.
- **Protect the figures:** they took the Mac months to read, and they’re the whole point of Smallcap.
- **Don’t punish the innocent:** people, Google and the AI search engines that send readers my way should barely notice.
- **Spend nothing:** it’s still a side project!
- **No person in the loop:** the golden rule again. I’m not spending my evenings banning addresses one at a time. That is a losing battle.

### Speak Friend and Enter

The really cool readers amongst you will recognise that quote from the masterpiece that is The Lord of the Rings. But it’s true here too. How do you tell who is a friendly visitor, and who is a computer designed to look like a friendly visitor?

First, measure. Before blocking anything, I pulled a week of logs and sorted every request by who sent it: the farm, real browsers, search engines, AI crawlers and so on.

The first fix was quick. Cloudflare can put a browser check in front of any visitor, so I added one for the places the farm came from. Only 2% of those checks were ever passed. So… job done?

Not quite. Within a day, the same traffic all hopped on a plane from Asia to North America. What a coincidence!

The same reading habits turned up from perfectly ordinary addresses in the US and Canada, at around 400 pages an hour, round the clock. And these weren’t simple scripts. They were real copies of Chrome, which pass a check once and then carry on reading.

At this point, about one request in eleven was still getting through.

Sort one farm, and another pops up. So I stopped chasing where the farm came from, and changed what it could take:

- **Accounts:** whole reports now need a free account, with a daily limit.
- **Allowances:** every visitor gets their own, so one greedy guest can’t slow the site down for everybody else.
- **A check where it matters:** the pages that hold the figures now check every visitor, wherever they’re from. It takes a few seconds, with nothing to click. Google, Bing and the AI search engines are verified by Cloudflare, and walk straight through.
- **Behaviour:** Cloudflare now watches how a visitor acts, not just where they’re from. A real person scrolls, pauses and gets distracted. A bot reading annual reports at 3am, without ever stopping for a cup of tea, is a little easier to spot.

![Line chart of requests an hour from the scraping farm that reached the website, 27 November to 1 December 2026. The farm arrives at 16:00 on 27 November, at 3,000 to 5,000 requests an hour for 24 hours. After a first browser check on 30 November it comes back at about 5,000 an hour, until whole reports are put behind a free account that evening. About 400 an hour then carry on until a check goes onto the pages that hold the figures at 15:55 on 1 December, after which 13 arrive in the next hour.](../../../assets/projects/smallcap/farm-hour-by-hour.png)

Each change was tested from the outside before I trusted it: as a script, as the farm, as a real browser, and as Smallcap’s own pipeline.

Going back over the code for a second look also turned up a hole of my own creation - nothing to do with the farm: a badly formed address could trick the website’s front door into fetching a page from somebody else’s site. It was fixed the same evening.

Sometimes an attack is the best code review you’ll get.

Cloudflare also has a wonderfully devious option called AI Labyrinth: links no person will ever see, which lead badly behaved bots into an endless maze of AI-written pages.

This option is my favourite. Blocking a bot farm from accessing your website isn’t as fun. They need to suffer, too. I’m using one AI to waste another AI’s time.

### Peace and Quiet

So, did it work?

![Bar chart of requests from the scraping farm that reached the website in each hour, from 26 November to 08:40 on 2 December 2026. A few dozen an hour until the farm arrives at 16:00 on 27 November, then 3,000 to 5,000 an hour for 24 hours. A second burst of about 5,000 an hour on 30 November, between the first browser check at 12:56 and the website release at 20:37, with 5,144 in the busiest hour. About 410 an hour on 1 December until the checks went in at 15:55, and about 24 an hour since.](../../../assets/projects/smallcap/farm-traffic-week.png)

On 1 December, before the last changes went in, the farm was still getting through about 410 times an hour. Since then, it has managed about 24.

From a peak of 5,144 in a single hour, I’ll take that!

Zoom in on the afternoon itself, and you can see the exact moment the check was switched on:

![Line chart of requests reaching the website on 1 December 2026 between 13:00 and 17:20, as an hourly rate. Requests under a browser’s name, four in five of them the farm, run at about 550 an hour until the browser check is switched on at 15:55, then fall to 36 an hour. Requests from named crawlers carry on at about 130 an hour. On the pages that hold the figures, 379 an hour becomes 6.](../../../assets/projects/smallcap/farm-check-goes-in.png)

In the two hours before, about 550 requests an hour were arriving from browsers, four in five of them the farm’s. In the first half hour after: 38. On the pages that hold the figures, 380 an hour became 8.

Real readers see a few seconds of “checking your browser” the first time they open one of those pages. Google, Bing and the AI search engines never noticed. And being the frugal Yorkshireman that I am, it didn’t cost a penny!

Has the farm given up and gone home? Sadly not…

It’s still knocking, and almost never from the same address twice. In one half hour, 1,270 requests were stopped at the browser check, from more than 25 countries.

![Bar chart of the 1,270 requests stopped at the browser check between 16:20 and 16:50 on 1 December 2026, by country of address. The United Kingdom 270, the United States 182, Brazil 108, the Netherlands 91, Bangladesh 50, Iraq 43, Argentina 40, Pakistan 37, Turkey 27, India 24, and about 400 from everywhere else. 98 requests in 100 came from a different address, across more than 25 countries.](../../../assets/projects/smallcap/farm-addresses-by-country.png)

The difference is that the door now stays shut. Of everything that arrived in that half hour, 92% was turned away. Just 110 requests got through, and only 9 of those were the farm’s (on pages with no figures to take).

![Chart of everything that arrived at smallcap.finance between 16:20 and 16:50 on 1 December 2026. Of about 1,380 requests, 1,270 (92%) were stopped at the browser check and 110 were let through: Smallcap’s own status check 32, ExaSearchBot 23, Amzn-SearchBot 13, DotBot 12, KeenableBot 10, the farm 9 (on pages with no figures), Meta link previews 7, MJ12bot 2 and a probe looking for WordPress 2.](../../../assets/projects/smallcap/farm-at-the-door.png)

Of course, that’s 17 hours of data, not 17 days, so I’m not celebrating just yet. Will the farm find another way in?

Almost certainly.

And I’m actually excited to see if and how they manage to get past these defences. This side project in finance has turned into a side project on security, and I’m having a lot of fun. It’s like a digital game of chess.

There’s some irony in all this. A few weeks ago, Smallcap itself was turned away by the Internet Archive for pretending to be a web browser. The difference is that Smallcap then introduced itself honestly. I’m still waiting for the farm to do the same…
