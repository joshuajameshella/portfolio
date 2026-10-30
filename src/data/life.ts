// src/data/life.ts
//
// The timeline of my life on the about page (src/pages/about.astro), oldest
// first. Two kinds of entry:
//
// - a moment: a year, what happened, a few lines about it, and any
//   photographs, which the page lays down beside it at an angle, like prints
//   dropped on a table;
// - an aside: a line on its own between moments, for the years in which
//   nothing much happened, with a photograph or two if there are any.
//
// A job's moment carries the employer's logo, and a project's its own (files
// in src/assets/logos). A project's moment also links to its page. Words in a
// moment's text between asterisks are set in italics, and a new line (\n)
// starts a new paragraph.
//
// The working years follow the resume (src/data/resume.ts) for what I did,
// told here in my own words; keep the two in step when either changes.
// British English throughout. No em-dashes.

import type { ImageMetadata } from 'astro';
import baby from '../assets/life/baby.jpg';
import coop from '../assets/life/coop.jpg';
import kenyaCamp from '../assets/life/kenya-camp.jpg';
import mountKenya from '../assets/life/mount-kenya.jpg';
import graduation from '../assets/life/graduation.jpg';
import bluePeter from '../assets/life/blue-peter.jpg';
import ministryOfDefence from '../assets/logos/ministry-of-defence.png';
import huler from '../assets/logos/huler.png';
import definitionHealth from '../assets/logos/definition-health.svg';
import wellnourish from '../assets/logos/wellnourish.png';
import iceTravelGroup from '../assets/logos/ice-travel-group.png';
import smallcap from '../assets/logos/smallcap-wordmark.svg';

export interface Photo {
	image: ImageMetadata;
	alt: string;
}

export interface Logo {
	image: ImageMetadata;
	height: number; // CSS pixels it is drawn at: a crest stands taller than a wordmark
}

export interface Link {
	href: string;
	label: string;
}

export interface Moment {
	kind: 'moment';
	year: string;
	title: string;
	detail?: string; // the role and the town, for the working years
	text: string; // *words* between asterisks in italics; \n for a new paragraph
	logo?: Logo;
	link?: Link; // somewhere to read more, after the text
	photos?: Photo[];
}

export interface Aside {
	kind: 'aside';
	text: string;
	photos?: Photo[];
}

export type Entry = Moment | Aside;

export const LIFE: Entry[] = [
	{
		kind: 'moment',
		year: '1996',
		title: 'Born',
		text: 'Big day for me, this one. I don’t remember much of it, but I was told that a midwife burst into tears when she first saw how beautiful and perfect I was…',
		photos: [{ image: baby, alt: 'Me as a toddler, fast asleep in a car seat' }],
	},
	{
		kind: 'aside',
		text: 'Not much happened here… Learning how to speak and walk were the real highlights.',
	},
	{
		kind: 'moment',
		year: '2005',
		title: 'First TV appearance',
		text: 'Continuing on my meteoric rise to success, I somehow managed to wrangle my way onto the TV show Blue Peter after coming third in a competition. But the real prize was flexing my Blue Peter badge in the school playground.',
		photos: [{ image: bluePeter, alt: 'The Blue Peter presenters and their pets in the studio' }],
	},
	{
		kind: 'aside',
		text: 'Fast forward a few years while I learn the necessities of life. Cooking, socialising, ceremoniously opening new Co-op stores…',
		photos: [{ image: coop, alt: 'Me and other children in school uniform cutting the ribbon to open a new Co-op store' }],
	},
	{
		kind: 'moment',
		year: '2013',
		title: 'Volunteering in Kenya',
		text: 'At 16 I decided to volunteer in Kenya for a month with Camps International. We spent the month planting trees, digging the foundations for a primary school and helping with animal conservation. We also spent a week climbing Mount Kenya.',
		photos: [
			{ image: kenyaCamp, alt: 'Me sitting on a fallen tree in Kenya, next to a young boy' },
			{ image: mountKenya, alt: 'Our group resting on a rocky slope of Mount Kenya, in the cloud' },
		],
	},
	{
		kind: 'moment',
		year: '2017',
		title: 'Graduated the University of York',
		detail: 'Electrical and Electronics Engineering',
		text: 'After discovering Arduino boards and building a few small robots in my free time, my physics teacher suggested I pursue electronic engineering at university. I spent three years learning about circuits and building them from scratch. It was only in the last few months, building my final year project, that I realised I preferred working with software…',
		photos: [{ image: graduation, alt: 'Me in my graduation gown and cap, holding my degree under a willow tree' }],
	},
	{
		kind: 'moment',
		year: '2017',
		title: 'Ministry of Defence',
		detail: 'Software Engineer',
		logo: { image: ministryOfDefence, height: 52 },
		text: 'Armed with a degree in electronics and a new-found love of software, I joined the Ministry of Defence as a software engineer. My main project was a data pipeline in Go and Kafka queue that processed thousands of data packets a second, with a compression engine I designed to keep the storage costs down. I also led the build of a public-facing web app for outreach programmes.',
	},
	{
		kind: 'moment',
		year: '2019',
		title: 'Ice Travel Group',
		detail: 'Backend Software Engineer, Leeds',
		logo: { image: iceTravelGroup, height: 40 },
		text: 'Next, a travel startup in Leeds, which I joined in its early days, when anything that needed building needed building there and then. I built the APIs that connected us to travel partners such as easyJet, lastminute.com and OnTheBeach, added a caching layer to make the whole thing quicker, and built an internal tool that let partners bid for ad space in real time. I left just before they merged with travelsupermarket.',
	},
	{
		kind: 'moment',
		year: '2020',
		title: 'Founded a property company',
		detail: 'Director',
		text: 'As Covid hit, a couple of beaten-up shops were available for sale in my local village. The price was too good to pass up, so I ended up buying them, and forming a company to operate under.\nYou might think that renovating them during a global pandemic would be the biggest challenge… But the biggest challenge was stripping the woodchip wallpaper off every square inch of wall.',
	},
	{
		kind: 'moment',
		year: '2021',
		title: 'Huler',
		detail: 'Backend Software Engineer, Stoke-on-Trent',
		logo: { image: huler, height: 26 },
		text: 'Then Huler, and my first proper go at serverless. As part of a small backend team I wrote services in Go on AWS Lambda and API Gateway, designed single-table structures in DynamoDB (more exciting than it sounds, honestly).',
	},
	{
		kind: 'moment',
		year: '2022',
		title: 'Definition Health',
		detail: 'Backend Software Engineer, Brighton',
		logo: { image: definitionHealth, height: 32 },
		text: 'Four years working on LifeBox - a tool that helps hospitals assess patients before surgery, across the NHS and private healthcare. I built the service that lets it talk to hospitals’ patient records in HL7 and FHIR, led the work on user management and single sign-on, advocated for a hexagonal architecture code structure, and worked directly with hospitals to build the tools they needed. I left once they were acquired by VitalHub in early 2026.',
	},
	{
		kind: 'moment',
		year: '2026',
		title: 'Smallcap',
		detail: 'Founder',
		logo: { image: smallcap, height: 26 },
		text: 'I’ve been fascinated by the stock market since I was 13, but next to bigger markets like the US, the UK has very few tools and very little coverage. A third of the companies on AIM, London’s market for smaller companies, have no analysts at all: *around 200 companies that nobody is paying attention to*. So I built Smallcap, which puts ever more capable AI models to work as their analyst, reading each company’s annual reports, watching for news and events, and giving the UK’s overlooked stocks some much-needed coverage.',
		link: { href: '/projects/smallcap', label: 'Read more about Smallcap' },
	},
	{
		kind: 'moment',
		year: '2026',
		title: 'Wellnourish',
		detail: 'Senior Software Engineer, Fareham',
		logo: { image: wellnourish, height: 24 },
		text: 'I’m now a senior software engineer at Wellnourish, helping to build a female health app that supports women through every stage of life, from their first period to post-menopause. You wear lots of hats working at any startup, but my main focus now is data security and encryption.',
	},
	{
		kind: 'aside',
		text: 'To be continued…',
	},
];
