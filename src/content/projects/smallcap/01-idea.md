---
title: The Idea
date: 2026-10-28
---

My bookcase is full of books by famous investors, and I have nobody to talk to about any of them.

Most of my friends don’t invest in stocks. And the ones who do, do so through a very safe (and very boring) workplace pension. You can imagine what terrible news that is for someone obsessed with the stock market.

I know exactly who to blame for that obsession: Owen.

At 15, I knew the stock market was interesting and almost nothing else about it. Owen knew far more. One day at school he asked whether I was more interested in the LSE or the NYSE. Not wanting to sound stupid, I confidently picked the LSE at random.

He then very kindly introduced me to an online game where you started with £10,000 and competed with strangers to make as much money as possible on the stock market. Little did he know this was like giving a child crack. We talked about it every day at school, and universities, jobs and mortgages later, the obsession has never left me.

Which brings us nicely back to my bookcase. Every author on those shelves has their own investing style. Buffett buys great businesses at sensible prices and holds them for decades. Greenblatt hunts spinoffs. And Klarman waits for other people to panic sell. But the result is the same: buy stocks that are on sale for less than they’re worth.

Thankfully, my ego isn’t too big to admit that I’m probably not smarter than every other investor reading the same accounts. More than 40 analysts follow Apple. By the time the news reaches us, the price has already changed.

So look where the analysts aren’t! After all, the hidden gems are, almost by definition, where nobody is looking.

### Location, Location, Location

As it happens, the market I picked at random is one of the most overlooked of the lot.

If you’d invested £100 in both the UK and US markets 20 years ago, your UK shares would now be worth £369, and your US shares £1,061.

![Line chart of £100 invested at the end of September 2006 with dividends reinvested, in pounds. By September 2026 it had grown to £1,061 in US shares (MSCI USA, 12.5% a year) and £369 in UK shares (MSCI United Kingdom, 6.7% a year).](../../../assets/projects/smallcap/uk-us-returns.png)

No wonder so few of us in the UK invest! By 2024, British individuals owned just 11.6% of the UK stock market. Investors in the US owned more than twice that.

![Line chart of who owns UK quoted shares, 1963 to 2024. UK individuals’ share fell from 54% to 11.6%, while overseas investors’ rose from 7% to 58.8%. In 2024 investors in the US held 27.4%, more than twice as much as British individuals.](../../../assets/projects/smallcap/uk-share-ownership.png)

I’m willing to bet most people you meet don’t know what AIM is. Maybe not even the FTSE! In contrast, ask a random American what the stock market is up to, and you’ll probably get a much better answer.

The UK stock market feels like a neglected sibling in comparison.

### Hidden Gems

![Bar chart of analyst coverage across the 594 companies quoted on AIM. 198 companies have no analyst and 203 have one, so two-thirds have one or none; only 31 have six or more. The mean is 1.54 analysts and the median 1.](../../../assets/projects/smallcap/aim-analyst-coverage-histogram.png)

The average AIM company is followed by 1.54 analysts, and a third have none at all. That’s 198 companies where nobody is paying attention…

“That’s interesting…” I’m sure you’re saying. “But why do fewer analysts matter?”

Well, about 120 years ago in Plymouth, around 800 fairgoers entered a contest to guess the weight of an ox. The guesses were all over the place, but their average was 1,197 pounds. The ox weighed 1,198. 800 people all guessed wrong, but together they got within a single pound!

That’s the Wisdom of the Crowds, one of my favourite ideas in all of statistics: the more independent estimates you have, the more accurate the average tends to be.

With 42 analysts and thousands of investors working out what Apple is worth, its share price is probably about right. With one analyst (or none) valuing a small AIM company, there’s a much higher chance the price is wrong.

### Out of Sight

A wrong price could just as easily be too high as too low, though. So do the companies nobody is watching actually do any better? Researchers have been asking that since the early 1980s.

In 1987, Steven Carvell and Paul Strebel split 865 companies on the New York Stock Exchange by how many analysts followed them.

![Bar chart of the average monthly return, with dividends, of 865 New York Stock Exchange companies from 1976 to 1981, grouped by how many analysts forecast their earnings. Companies with more than eight analysts returned 1.1% a month, those with three to eight 1.7%, and those with fewer than three 2.4%, more than double. After allowing for risk the gap remained: −0.15% a month against 1.1%.](../../../assets/projects/smallcap/neglected-firm-returns.png)

The most-watched companies returned 1.1% a month. The neglected ones returned 2.4%. More than double! And it wasn’t just because they were smaller or riskier: the gap held up after allowing for both.

To be fair, that was New York in the late 1970s, and a later study found the gap disappeared once you allowed for company size. Plenty of AIM companies are cheap for a very good reason. But when nobody is watching, a wrong price can stay wrong for a long time, and whoever is actually reading the accounts gets to spot it first.

And it won’t be the big funds. A £10bn fund putting just 1% of its money into one stock would need £100m of shares, more than the whole of a £50m company. Even a smaller stake moves the price against them, so they end up bidding against themselves.

So even if a stock is great value, they can’t buy it. Awful news for them, great news for us! This is where the individual investor has the edge.

### Mind the Gap

So why is nobody watching? Do people not invest in the UK because there are no resources, or are there no resources because nobody invests?

I think it’s mostly the second, and it comes down to money. Analysts are expensive, and somebody has to pay for them. Shares in the biggest companies trade by the billion every day, so plenty of fund managers will pay for an opinion on them. A £30m AIM company doesn’t trade anywhere near enough to pay anybody’s salary. Even when one does have an analyst, they often work for a firm the company itself pays. So I’m sure they’re all perfectly objective…

What’s changed is that the analyst doesn’t have to be a person any more. Today’s AI models can read a 150-page annual report in minutes, and they don’t mind whether the company is worth £30m or £30bn. Covering all 198 of those forgotten companies would take a small army of human analysts. An AI model can do it for a fraction of the cost.

And that’s where my idea sprouted.

There’s a gap in the UK stock market. And I’m a software developer who has access to tools to build a solution.

So I started building it…
