// src/data/resume.ts
//
// Everything the resume says. The PDF that the about page's "Download resume"
// button serves is printed from src/pages/print/resume.astro, which lays out
// whatever is here; the about page reads the email address too. Roles carry
// the months they began and ended, and the sheet prints those as they are
// (no lengths), so the PDF only needs making again when this file changes. Edit this file to change
// the resume.
//
// After changing it, run `npm run resume:pdf` (with the dev server running) to
// make the downloadable PDF again.
//
// Where it comes from: the profile exported from LinkedIn in October 2026,
// with two small corrections to its wording (a missing word at Huler, and the
// Definition Health summary put in the past tense now that the role has
// ended). The profile says nothing of the work at Wellnourish, so its
// points are my own account of it (December 2026), and the Google Cloud
// skills are drawn from the Wellnourish repositories. The few figures in the
// points (latency halved at Huler, load times at Ice Travel Group, storage
// at the Civil Service) are my own rough recollections, not measurements. A
// role can carry a short tag after its title (`engagement`): Wellnourish
// was a short, informal engagement to get the app on to the app stores, so
// it is marked as a contract. The website link is the site's own;
// links to social profiles are deliberately left off.
//
// How the points are written: each opens with what was done or what came of
// it, in the active voice, says the result plainly, and names the technology
// last. That is what recruiters and hiring managers ask for (outcomes over
// duties, then the tools). Where a real figure is known (a percentage, a
// count, a saving), put it in the point; none is made up here.
//
// Each role carries its employer's logo, the same files as the about page's
// timeline (src/assets/logos).
// British English throughout. No em-dashes.

import type { ImageMetadata } from 'astro';
import wellnourishLogo from '../assets/logos/wellnourish.png';
import definitionHealthLogo from '../assets/logos/definition-health.svg';
import hulerLogo from '../assets/logos/huler.png';
import iceTravelGroupLogo from '../assets/logos/ice-travel-group.png';
import ministryOfDefenceLogo from '../assets/logos/ministry-of-defence.png';

export interface Contact {
	label: string; // what is printed
	href?: string; // where it leads, if anywhere
}

export interface Point {
	text: string;
	// The skills this point is evidence of, by the names used in `skills`
	// below. (Kept for the roles' record; the PDF does not show them.)
	skills?: string[];
}

export interface Logo {
	image: ImageMetadata;
	height: number; // in millimetres on the resume, set by eye per logo
	// True when the logo spells out the company's name, so it can stand in
	// for the name; a crest or symbol goes beside the name instead.
	wordmark: boolean;
}

export interface Role {
	id: string; // used in the page's addresses, example "definition-health"
	company: string;
	logo?: Logo;
	title: string;
	engagement?: string; // a short tag after the title, example "Contract"
	start: string; // year and month, example "2022-05"
	end?: string; // left out for the present role
	location?: string; // left out where the profile gives none
	summary?: string;
	skills?: string[]; // skills the summary is evidence of
	points: Point[];
}

export interface SkillGroup {
	name: string;
	skills: string[];
}

export interface Study {
	place: string;
	course: string;
	dates: string;
}

export interface Resume {
	firstName: string;
	lastName: string;
	title: string;
	employer: string;
	location: string;
	lede: string; // the opening line
	focus: string; // the line beneath it
	contact: Contact[];
	roles: Role[]; // newest first
	skills: SkillGroup[];
	education: Study[];
}

export const RESUME: Resume = {
	firstName: 'Josh',
	lastName: 'Hellawell',
	title: 'Senior Software Engineer',
	employer: 'Wellnourish',
	location: 'Leeds, England',
	lede: 'Backend software engineer, with a focus on supporting the growth of startups.',
	focus: 'Go · Serverless · Event-driven systems · Google Cloud & AWS',
	contact: [
		{ label: 'josh@hellawell.co.uk', href: 'mailto:josh@hellawell.co.uk' },
		{ label: 'joshuajameshell.co.uk', href: 'https://joshuajameshell.co.uk' },
	],
	roles: [
		{
			id: 'wellnourish',
			company: 'Wellnourish',
			logo: { image: wellnourishLogo, height: 3.6, wordmark: true },
			title: 'Senior Software Engineer',
			engagement: 'Contract',
			start: '2026-05',
			location: 'Fareham, England',
			summary:
				'Part of the backend team behind a female health app, live on the App Store and Google Play, building Go services on Google Cloud (Cloud Run, Pub/Sub, Cloud SQL and Firestore).',
			skills: ['Go', 'Cloud Run', 'Pub/Sub', 'Cloud SQL', 'Firestore'],
			points: [
				{
					text: 'Built a zero-knowledge pairing service that lets users move and share their health data between devices: it is encrypted on the phone and delivered over Pub/Sub, so the server can never read it.',
					skills: ['Go', 'Pub/Sub'],
				},
				{
					text: 'Built the entitlements service, giving each user one account across both iOS and Android.',
				},
				{
					text: 'Built the referral service that supports the app’s growth.',
				},
				{
					text: 'Defined their infrastructure as code in Pulumi, and set up the API’s release pipeline.',
					skills: ['Pulumi'],
				},
			],
		},
		{
			id: 'definition-health',
			company: 'Definition Health',
			logo: { image: definitionHealthLogo, height: 5.4, wordmark: true },
			title: 'Backend Software Engineer',
			start: '2022-05',
			end: '2026-05',
			location: 'Brighton, England',
			summary:
				'Worked on LifeBox, a pre-operative assessment platform that streamlines patient evaluations and supports clinical decisions across NHS and private healthcare settings.',
			points: [
				{
					text: 'Designed and built the patient integration service that connects LifeBox to NHS and private Electronic Patient Records (EPRs), using the HL7 and FHIR standards.',
					skills: ['HL7', 'FHIR'],
				},
				{
					text: 'Led the development of new user management features and Single Sign-On (SSO), strengthening account protection and simplifying access across healthcare systems.',
					skills: ['Single Sign-On'],
				},
				{
					text: 'Made the case for Hexagonal Architecture and helped move services to it, making code more modular, testable and reusable.',
					skills: ['Hexagonal architecture'],
				},
				{
					text: 'Worked directly with clinical staff and hospital IT teams, so the platform met each hospital’s needs, interoperability protocols and privacy standards.',
				},
			],
		},
		{
			id: 'huler',
			company: 'Huler',
			logo: { image: hulerLogo, height: 4.4, wordmark: true },
			title: 'Backend Software Engineer',
			start: '2021-05',
			end: '2022-05',
			location: 'Stoke-on-Trent, England',
			summary:
				'Delivered features and improved the architecture of a serverless product, in a small backend team.',
			skills: ['Serverless'],
			points: [
				{
					text: 'Roughly halved read and write latency, and lowered running costs, by designing single-table structures in DynamoDB that were built for scale.',
					skills: ['DynamoDB', 'AWS'],
				},
				{
					text: 'Delivered greenfield features test-first (TDD), working closely with business stakeholders.',
					skills: ['Test-driven development'],
				},
				{
					text: 'Built scalable, event-driven backend services in Go on AWS Lambda and API Gateway.',
					skills: ['Go', 'AWS', 'AWS Lambda', 'API Gateway', 'Serverless'],
				},
			],
		},
		{
			id: 'ice-travel-group',
			company: 'Ice Travel Group',
			logo: { image: iceTravelGroupLogo, height: 7, wordmark: true },
			title: 'Backend Software Engineer',
			start: '2019-09',
			end: '2021-05',
			location: 'Greater Leeds Area',
			summary:
				'Joined an early-stage startup and helped grow users and partners through rapid feature delivery.',
			points: [
				{
					text: 'Expanded partner integrations to brands including EasyJet, Lastminute and OnTheBeach, by delivering low-latency REST APIs in Go on EC2.',
					skills: ['Go', 'REST APIs', 'AWS', 'EC2'],
				},
				{
					text: 'Cut load times from seconds to under a second by introducing a data caching layer.',
				},
				{
					text: 'Launched an internal CMS that let partners bid for adverts in real time, supporting revenue.',
				},
			],
		},
		{
			id: 'uk-civil-service',
			company: 'UK Civil Service',
			// The work was for the Ministry of Defence, whose crest this is.
			logo: { image: ministryOfDefenceLogo, height: 6, wordmark: false },
			title: 'Software Engineer',
			start: '2017-08',
			end: '2019-08',
			summary:
				'In an agile team, delivered a data compression engine and a public outreach application.',
			points: [
				{
					text: 'Delivered a Go and Kafka ingestion pipeline handling thousands of packets per second, with a compression engine that cut storage by well over half and supported real-time analysis.',
					skills: ['Kafka', 'Go'],
				},
				{
					text: 'Led the development of a public-facing application that opened internal datasets and services to external users for outreach programmes, on the MERN stack.',
					skills: ['MERN stack'],
				},
				{
					text: 'Kept data handling in production reliable and efficient by applying Go concurrency patterns.',
					skills: ['Go'],
				},
			],
		},
	],
	// Every skill here is named in the profile, either in its list of top
	// skills (Amazon Cognito, Kafka, RabbitMQ) or in the description of a
	// role, or is used in the Wellnourish repositories (the Google Cloud
	// group; Pulumi is how that infrastructure is defined), or is my own word
	// (React and Next.js; S3, CloudFormation and GraphQL, added December 2026). Some are named as recruiters search for them:
	// "Golang" and "GCP" beside the plain names, event-driven systems from
	// Huler, Agile from the Civil Service. The groups run from the most
	// asked-for down; within a group, the order packs the tags into as few
	// rows as the sidebar allows.
	skills: [
		{ name: 'Languages and frameworks', skills: ['Go (Golang)', 'React', 'Next.js'] },
		{
			name: 'Google Cloud (GCP)',
			skills: ['Cloud Run', 'Pub/Sub', 'Cloud SQL', 'Firestore', 'BigQuery', 'Cloud Storage', 'Secret Manager'],
		},
		{ name: 'AWS', skills: ['Lambda', 'DynamoDB', 'S3', 'API Gateway', 'EC2', 'Cognito'] },
		{
			name: 'Architecture',
			skills: ['Serverless', 'REST APIs', 'GraphQL', 'Kafka', 'RabbitMQ', 'Event-driven systems', 'Hexagonal architecture'],
		},
		{
			name: 'Infrastructure and delivery',
			skills: ['Pulumi', 'CloudFormation', 'TDD', 'Agile', 'Single Sign-On'],
		},
		{ name: 'Healthcare interoperability', skills: ['HL7', 'FHIR'] },
	],
	education: [
		{
			place: 'University of York',
			course: 'Bachelor’s degree, Electrical and Electronics Engineering',
			dates: '2014 to 2017',
		},
	],
};
