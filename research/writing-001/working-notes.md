# Working notes for writing #001

Moved out of src/content/writing/001.md when the article was published.

WORKING NOTES FOR WRITING #001. Hidden from readers (an HTML comment), but it
still ships in the page source: delete this block before the article goes live.
Last updated 3 December 2026.

STATUS
- Lives on the branch writing-001-terrorism only. main keeps the #001 placeholder.
- This file is VERSION 2 (3 December 2026). Version 1, as it stood before the
  restructure and including Josh's own edits of 2 to 3 December, is saved as
  001-v1.md (draft: true, so hidden from the index but served at
  /writing/001-v1). Delete 001-v1.md before the article goes live.
- v2 structure: an opening part Josh asked to keep as it was (the opening,
  "The Warning", "The Richter Scale of Death", "Above the Line", "The Usual
  Suspects"), then one chapter per reason in "The Usual Suspects", each a ##
  heading followed by a blockquote repeating that reason word for word:
  Chapter 1: They Can't; Chapter 2: They Don't Want To; Chapter 3: We're
  Stopping Them; Chapter 4: They Haven't Yet; then "Conclusion: The Next 25
  Years" and "Sources".
- Sub-titles were renamed on 3 December 2026 because Josh found them boring.
  Old to new: The Warning = Something Worse Is Coming; Above the Line =
  Right Number, Wrong Culprit; Tokyo, 1995 = A Doomsday Cult With a Budget;
  Trying and Failing = Spout Like a Whale; Guns and Bombs = One Attack in
  500; Theatre = A Telling Off From Head Office; Does It Work? = A Terrible
  Career Choice; The Craziness Factor = The Bond Villain Problem; The 100ml
  Rule = Shoes Off, Laptop Out; Driving Instead = The Safer Choice; The
  Bill = $8 Trillion Later; The Scorecard = Marking the Experts' Homework;
  The Thing That Did Cross the Line = Mother Nature, Terrorist; The Next
  Step Down = The Swimming Teacher. Unchanged: The Richter Scale of Death,
  The Usual Suspects. Other notes below still use the old names.
- Two charts added on 3 December 2026, with a sentence or two of text each:
  CHART 7 jordan-bin-laden.html (in "A Telling Off From Head Office"): Pew,
  Muslims in Jordan with confidence in bin Laden: 2003 56, 2005 61, 2006 24,
  2009 28, 2010 14, 2011 13, as quoted in Pew's reports of 2 December 2010
  and 30 April 2012. No figure found for 2004, 2007 or 2008 (the chart says
  so). CHART 8 genome-cost.html (in "The Swimming Teacher"): NHGRI
  Sequencing_Cost_Data_Table_May2022.xls, cost per genome, $95,263,072 in
  September 2001 to $525 in May 2022 (181,000 times). It is the cost of
  READING DNA, used as a stand-in for biology getting cheaper; the text and
  the chart note both say so. Still not built: the largest attack each year
  against 9/11 (needs the incident-level GTD download).
- What v2 changed beyond headings: chapter 3 was reordered so the airport
  (the direct answer to its reason) comes first and the step-back paragraphs
  close the chapter; "The Next Step Down" uses the reworded version built
  around AI lowering the barrier; each chapter ends on a verdict for its
  suspect; the conclusion answers all four reasons; a dangling "hold that
  thought" reference was removed (Josh had cut both plants); two typos fixed
  ("bare with me", "it's finest").
- The conclusion is "Conclusion: The Next 25 Years" (3 December 2026). Josh
  asked for two parts: briefly why no attack has passed the record, then
  what the next 25 years may hold now that AI and COVID are factors. He
  rejected two earlier endings: the duck-and-cover one (too much Myhrvold,
  who must stay out of the ending) and a suspect-by-suspect recap ("even
  worse"). He likes the last two lines ("Then my mum drove me home.
  Statistically, that was the dangerous bit.") and wants them kept.
- 3 December 2026, later: (1) The writing page shows one book per written
  article and nothing else; this article's book is chosen by the `cover`
  field in the frontmatter above (cream jacket, rings, condensed type).
  Placeholder pieces (#002, #003) have no book until they are written.
  (2) The PDF is laid out after the Myhrvold paper: type-only title page,
  contents with page numbers, each chapter on a new page under a condensed
  sans heading, two columns of serif, page number and copyright at the
  foot, A4, no cover painting. Print styles are in
  src/pages/writing/[slug].astro; scripts/writing-pdf.mjs numbers the
  contents (needs pdftotext) and swaps in the white-paper charts.
  (3) All charts now have transparent backgrounds. render-chart.sh makes
  two sets: src/assets/writing (site) and research/writing-001/print (PDF,
  white haloes, no side margins). Re-run it, then npm run writing:pdf,
  after changing any chart.
- Josh has been editing the text himself since 2 December. Keep his wording.
- "The 100ml Rule" has no personal story in it: nothing was invented for
  Josh. He may want to add his own airport moment after "like evidence".
- Old text of "Closer to Home" and "Over the Line" is saved in
  research/writing-001/cut-from-chapter-1.md.
- Before publishing: remove this comment, delete 001-v1.md, and run
  npm run writing:pdf.

THE PLAN (agreed with Josh)
Title: "Why Don't Terrorists Kill More People?" About 4,000 to 5,000 words,
five or six charts built by us, in the Smallcap chart style.
1. Counting the zeros (done): Myhrvold's M-scale rebuilt with 2026 data. No
   single attack has ever reached M5; 9/11 (M3.5) is still the record.
2. Cheap to imagine, hard to do: open on the Tokyo subway (20 March 1995).
   Aum Shinrikyo had laboratories, scientists and years, and still mostly
   failed. Use the Danzig report. Chart: the largest attack each year, with a
   line at 9/11. Share of attacks that used chemical, biological or nuclear
   means (close to zero).
3. Terrorism mostly doesn't work: Abrahms, "Why Terrorism Does Not Work"
   (2006); RAND, "How Terrorist Groups End" (2008). Then Myhrvold's
   counterpoint, his "craziness factor". Chart: how the groups ended.
4. The damage we do to ourselves: Gigerenzer's extra US road deaths after 9/11
   (rebuild from NHTSA FARS data), the cost of the wars that followed (Brown
   University Costs of War), airport security as cost per life saved
   (Mueller and Stewart). Myhrvold's own "grandma's hand lotion" line fits here.
5. Wrong, or just early? Score his predictions: right about Boston, no nuclear
   terrorism, COVID landed at M6.9 (his table gave a natural pandemic M6 to
   M8). AI as the reason to keep worrying: Gates's August 2026 essay.
Ending: his duck-and-cover passage (the feared nuclear war never came, partly
because people feared it), then Josh's own version of "Or we could start now".

DECISIONS
- Voice: Josh's own, as in the Smallcap chapters. British English, curly
  quotes and apostrophes, no em-dashes, short punchy lines, light humour.
- Do not echo the source paper. Josh asked for a rewrite after the first draft
  opened like the paper did, and later asked for The Warning to lean on
  Myhrvold less. It now presents the warning as a consensus (9/11 Commission
  2004, Graham Allison 2004, the Graham-Talent WMD commission 2008), with
  Myhrvold as one voice: his 100,000 to one million prediction is
  paraphrased, no direct quotes. The count-the-zeros scale is his idea and
  still needs a credit (footnote or notes); the chart's dashed line and alt
  text name him; his bronze sword, Manhattan Project and "Or we could start now"
  framing stay out (the last may return, reworked, for the ending).
- The opening hook is ours: 9/11 is still the deadliest attack in history,
  25 years on. Tokyo was moved to open chapter 2.
- Chart style: editorial, not dashboard. The page's cream background (#f1eee7),
  Iowan Old Style titles, Charter text, italic annotations with thin leaders,
  rust #C24A1F for terrorism and slate #6F8497 for everything else. No
  capitalised kicker and no row of big stat tiles: Josh found that look AI
  generated. The scale chart is a dot plot and includes the Second World War
  (about 75 million, M7.9; estimates run 70 to 85 million).
- No operational detail about weapons or methods, ever. Failures and what
  they tell us, not how anything is done.
- 7 October attack included in the chart and text because it is one of the
  three largest attacks since 2013 and leaving it out would mislead. Josh to
  confirm he is happy with that.
- Wherever two counts differ (GTD and the Global Terrorism Index), say so.

MATERIALS
- Source paper: Nathan Myhrvold, "Strategic Terrorism: A Call to Action",
  Lawfare Research Paper Series No. 2, July 2013, 33 pages.
  papers.ssrn.com/sol3/papers.cfm?abstract_id=2290382. Josh's copy is
  ~/Documents/ssrn-2290382.pdf (not committed: copyright). SSRN, Lawfare and
  DocumentCloud refuse automated downloads; read the local copy with pdftotext.
- What makes the paper good (for reference, not to copy): one big idea early;
  an invented scale (M); comparisons that reframe (9/11 against a month of US
  road deaths); real cases told as near misses; everyday analogies (start-ups
  against incumbents, "who's the CFO?", windscreen against rear-view mirror);
  a clear arc from threat to plan to hope; a punchy last line.
- Danzig et al., "Aum Shinrikyo: Insights Into How Terrorists Develop
  Biological and Chemical Weapons", CNAS, second edition, December 2012.
  files.ethz.ch/isn/156879/CNAS_AumShinrikyo_SecondEdition_English.pdf
  It says 13 died in Tokyo and about 6,000 sought hospital treatment. It does
  NOT contain the often-quoted "about $1bn" of cult assets: find another source
  or drop it.
- Gates, "The turbulent AI era is here. The choices we make now are critical",
  GatesNotes, 26 August 2026. gatesnotes.com blocks automated fetches: read it
  in a browser. MIT Technology Review interview the same day: Gates says "we've
  crossed the bioterrorism threshold" and promised a separate "bio memo" by the
  end of 2026.
- research/writing-001/ in this repo: chart sources (terror-richter-scale.html,
  terror-deaths-per-year.html, a single GTD line, 1970 to 2021. Josh wanted
  one line from before 2001 to today, but no single source covers that: the
  GTD stops at 2021 and the Global Terrorism Index starts in 2007 and counts
  differently (within about 1.4x of the GTD until 2012, then 2 to 4.4x lower),
  so they must never be joined. He chose the GTD alone. The Index series is
  saved in gti-2026-deaths-per-year.csv (2015, 2023, 2024 and 2025 stated in
  the report, other years read from the vector data of its Figure 2.1 and
  checked against those four). terror-deaths-per-year-gtd.html is an unused
  bar-chart version),
  render-chart.sh (headless Chrome, outputs the PNGs at 2640px wide), the Our
  World in Data download of GTD terrorism deaths by country and year, and the
  latest COVID totals.
- Chart colours: terrorism #F07333, everything else #2A7DE1 (passed the
  dataviz palette validator; orange is below 3:1 contrast so values are always
  labelled).

CHAPTER 2 SOURCES (checked 2 December 2026)
- Everything about Aum is from the Danzig report (page text read from the
  PDF): 13 dead, 6,000 sought hospital treatment (those seriously affected
  "probably only in the hundreds"); biological agents against six targets and
  chemical against 11; 20 to 40 botulinum releases in 1990, unnoticed; 1993
  anthrax from the Kameido building, sprayer "spout like a whale", neighbours'
  complaints, perfume, vaccine strain, members inhaled it unharmed; sprayer
  built in-house to avoid a two-month wait; Tsuchiya's helpers outranked him;
  Endo a virologist; Murai left the space agency after a month; Satyan 7 cost
  $30m (UN estimate) and employed 100; about 4,000 members by late 1989;
  Asahara 1,783 votes of half a million in 1990; subway attack planned on
  18 March ahead of a raid due on 22 March; the "Russian roulette" warning.
  From general knowledge, not Danzig: the 8am rush-hour timing, five trains,
  commuters' symptoms. Josh to check these.
- CHART 3 (terror-weapons.html): Tin, Margus and Ciottone (Harvard Medical
  School), "Half-a-Century of Terrorist Attacks", Prehospital and Disaster
  Medicine 36(5), 2021, doi 10.1017/S1049023X21000868. Abstract only (the
  full paper is behind a login): 168,003 GTD attacks 1970 to 2019; explosives
  48.78%, firearms 26.77%, chemical/biological/radiological/nuclear 0.2%; mean
  2.14 deaths per attack. "Everything else, about 24%" is our remainder, and
  its description (fire, knives, vehicles, unknown) comes from the GTD's
  weapon categories, not the paper's table. The raw GTD download would let us
  rebuild this exactly. Our World in Data only has attacks by method
  (bombing, armed assault and so on), not by weapon.
- Conversions: 100,000 / 2,977 = 34 attacks the size of 9/11; 100,000 / 22 =
  4,545 Manchesters; 2,977 / 13 = 229; 100,000 / 13 = 7,692. UK: 70 deaths in
  eight years is 8.75 a year, about two days of road deaths at 4.4 a day.

FIGURES USED (retrieved 1 December 2026)
- GTD via Our World in Data (covers 1970 to 2020, 1993 missing, 2021 partial):
  1970 to 2012 total 242,746 (M5.4); 1970 to 2020 total 476,897 (M5.7);
  2013 to 2020 total 234,151; worst year 2014, 44,581. Afghanistan 55,725,
  Iraq 51,673, Nigeria 25,737 (2013 to 2020, together 57%). UK 2013 to 2020: 70.
- Global Terrorism Index 2026: 5,582 deaths in 2025, down 28%, lowest in a
  decade; 2,944 attacks.
- Attacks: 9/11 2,977 victims (2,996 with the hijackers). Camp Speicher,
  12 to 14 June 2014, about 1,700 (UNITAD; other counts 1,095 to 1,700).
  7 October 2023, about 1,200 (Israeli government; social security count
  1,139, AFP 1,163). Mogadishu, 14 October 2017, 587 (Somali government
  committee, March 2018). Manchester Arena, 22 May 2017, 22. Tokyo, 13.
- Roads: Great Britain 2024 final, 1,602 (Department for Transport, September
  2025). United States 2024, 39,254 (NHTSA). World, about 1.19 million a year
  (WHO Global Status Report on Road Safety 2023, 2021 figure).
- COVID-19 confirmed deaths to 8 November 2026 (WHO via Our World in Data):
  world 7,118,264; United States 1,240,795; United Kingdom 232,652.
- Myhrvold's claims checked: "a single M5.0 event would kill more people than
  were killed cumulatively in all terrorist actions by all parties throughout
  history" is contradicted by the GTD (M5.4 by 2012). His prediction: "a
  strategic-terror attack in the next decade or so will kill between 100,000
  and one million Americans."

CHAPTERS 3 TO 5 SOURCES (checked 2 December 2026)
- Zawahiri letter, 9 July 2005, released by the US DNI on 11 October 2005
  (irp.fas.org/news/2005/10/dni101105.html). "More than half of this battle
  is taking place in the battlefield of the media" as quoted by the
  Washington Times and CBS. Al-Qaeda called it a fake (Al Jazeera, 13 October
  2005).
- Jenkins: the short form "a lot of people watching, not a lot of people
  dead" and his revision ("many of today's terrorists want a lot of people
  watching and a lot of people dead") are both in his own RAND reprint
  RP-1215, "The New Age of Terrorism" (2006). The 1975 date (Will Terrorists
  Go Nuclear?) is the usual attribution; the scan could not be read to
  confirm it.
- Pew: Jordanian confidence in bin Laden 61% in 2005 (60% in another Pew
  release), 24% in 2006.
- Abrahms (2006): 28 groups, 42 objectives, 3 achieved (7%), 22 "maximalist"
  objectives of which none achieved. Via Stanford and Belfer abstracts.
- RAND research brief RB9351: 648 groups, 268 ended, 136 splintered, 244
  active; 43% politics, 40% policing, 10% victory, 7% military force; no
  religious group achieved victory.
- CHART 4 terror-groups-end.html. CHART 5 road-deaths-after-911.html: counted
  by us from the FARS national CSV downloads for 1996 to 2002 (ACCIDENT file,
  FATALS summed by MONTH). Annual totals match NHTSA (2001: 42,196). Baseline
  is the same month's average over 1996 to 2000. October 2000 to September
  2001: 464 below. October 2001 to September 2002: 43,575 against 41,848,
  1,727 above, 11 of 12 months above (August 2002 is 17 below). Caveat kept
  in the text: 2002 (43,005) and 2003 (42,884) stayed high, and Su et al. and
  Ayton et al. dispute that driving instead of flying explains it.
  Gigerenzer's own abstract says "an estimated 1,500"; 1,595 is how a later
  critique reports his figure.
- CHART 6 terror-response-scale.html: Costs of War overview 2026: more than
  $8 trillion; 905,000 to 940,000 direct deaths as of 2023, of which 408,749
  to 432,093 civilians; 3.6 to 3.8 million indirect; 4.5 to 4.7 million in
  all; more than 7,053 US service members.
- Mueller and Stewart (2011): more than one trillion dollars of extra
  domestic security spending in the decade after 9/11; 1,667 Times-Square
  type attacks a year, "more than four per day".
- MI5: 43 late-stage plots disrupted since March 2017 (Ken McCallum, 8
  October 2024). May have been updated since.
- 100ml: Heathrow dropped it in January 2026 after a GBP 1bn scanner
  programme; 19 UK airports still had it in August 2026 (Express and Star).
- Scorecard: Allison's "on the current path ... more likely than not" and
  World at Risk's "Unless the world community acts decisively and with great
  urgency, it is more likely than not ..." (Senate hearing record). Islamic
  State chemical attacks: 37 (CTC West Point) to 52 (IHS), "a handful of
  confirmed deaths".
- Gates: MIT Technology Review interview, 26 August 2026, read in full: "We've
  crossed the threshold in terms of [AI's] bio-capabilities ..." and "I view
  bioterrorism risk, versus a natural pandemic, as about 50 times more scary".
- Myhrvold: duck-and-cover drills, "it didn't occur precisely because we took
  it seriously", "craziness factor", and Table 2's natural virus pandemic at
  M6.0 to M8.0 are all in the paper.
- Conversions: 1,727 / 246 = 7.0 and 1,500 / 246 = 6.1; 1,727 / 2,977 = 58%;
  log10(1,727) = 3.24; 7,053 / 2,977 = 2.4; 905,000 / 2,977 = 304.

STILL TO CHECK
- The Warning, written from memory by Josh: the 9/11 Commission's
  greatest-danger line on WMD. (Allison and World at Risk are now checked.)
- Written from general knowledge, not from a source read this session:
  the Amman hotel bombings of 9 November 2005 (three hotels, around 60 dead,
  a wedding party among them); the Islamic State losing its last territory in
  March 2019; 246 passengers and crew on the four planes (265 with the 19
  hijackers); the August 2006 liquid-explosives plot (several transatlantic
  flights, stopped by arrests) and that it was "on the scale of 9/11"; the
  war in Afghanistan starting on 7 October 2001; no attack in America since
  2013 killing more than 60 (Las Vegas 2017, 60; Orlando 2016, 49); Zarqawi
  bombing mosques and beheading hostages on camera.
- United States confirmed COVID deaths passing one million within ten years
  of July 2013 (from memory: May 2022).
- That Bill Gates recommended the Myhrvold paper (from Josh's memory).
- Tokyo death toll: 13 per Danzig; Myhrvold says 12.
