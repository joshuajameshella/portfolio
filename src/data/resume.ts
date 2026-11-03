// src/data/resume.ts
//
// Everything the resume says. The PDF that the about page's "Download resume"
// button serves is printed from src/pages/print/resume.astro, which lays out
// whatever is here and works out the lengths of the roles; the about page
// reads the opening lines and the email address too. Edit this file to change
// the resume.
//
// After changing it, run `npm run resume:pdf` (with the dev server running) to
// make the downloadable PDF again.
//
// Where it comes from: the profile exported from LinkedIn in October 2026,
// with two small corrections to its wording (a missing word at Huler, and the
// Definition Health summary put in the past tense now that the role has
// ended). The profile says nothing of the work at Wellnourish, so its
// summary and the Google Cloud skills are drawn from the Wellnourish
// repositories themselves; add points to it as there is work to show. A
// role can carry a short tag after its title (`engagement`): Wellnourish
// was a short, informal engagement to get the app on to the app stores, so
// it is marked as a contract. The website link is the site's own;
// links to social profiles are deliberately left off.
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
				'Building a female health app from the ground up, supporting women through every stage of life, from their first period to post-menopause. Backend services in Go on Google Cloud (Cloud Run, Pub/Sub, Cloud SQL and Firestore), with the infrastructure defined as code in Pulumi.',
			skills: ['Go', 'Cloud Run', 'Pub/Sub', 'Cloud SQL', 'Firestore', 'Pulumi'],
			points: [],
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
				'At Definition Health, I worked on LifeBox, a pre-operative assessment tool designed to streamline patient evaluations, support clinical decision-making, and deliver personalised care across NHS and private healthcare settings.',
			points: [
				{
					text: 'Improved platform security and user experience by leading the development of new user management features and integrating Single Sign-On (SSO), enhancing account protection and simplifying access across healthcare systems.',
					skills: ['Single Sign-On'],
				},
				{
					text: 'Accelerated system maintainability and scalability by advocating and contributing to a Hexagonal Architecture approach, enabling more modular, testable, and reusable code across services.',
					skills: ['Hexagonal architecture'],
				},
				{
					text: 'Designed and implemented a robust patient integration service, enabling seamless interoperability with NHS and private Electronic Patient Records (EPRs) through support for HL7 and FHIR standards.',
					skills: ['HL7', 'FHIR'],
				},
				{
					text: 'Collaborated directly with clinical staff and IT teams, ensuring the platform met hospital needs while adhering to interoperability protocols and privacy standards.',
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
				'Worked as part of a focused backend team to deliver new features and improve system architecture across a modern, serverless product stack.',
			skills: ['Serverless'],
			points: [
				{
					text: 'Improved performance and cost-efficiency by designing and implementing single-table structures in DynamoDB, reducing read/write latency and optimising for scale.',
					skills: ['DynamoDB', 'AWS'],
				},
				{
					text: 'Delivered greenfield features as part of a test-driven development (TDD) process, working closely with stakeholders to ensure business goals were met.',
					skills: ['Test-driven development'],
				},
				{
					text: 'Developed backend services in Go, using AWS Lambda, API Gateway, and other serverless tools to support scalable, event-driven workflows.',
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
				'Joined during the early startup phase and contributed to growth in both user acquisition and partner engagement in the form of rapid feature delivery.',
			points: [
				{
					text: 'Expanded travel partner integrations, working with well-known brands like EasyJet, Lastminute, and OnTheBeach, by delivering low-latency REST APIs in Go, hosted on EC2.',
					skills: ['Go', 'REST APIs', 'AWS', 'EC2'],
				},
				{
					text: 'Increased application responsiveness by introducing a data caching layer, reducing load times and improving the user experience.',
				},
				{
					text: 'Built and launched an internal CMS tool, enabling real-time ad bidding from partners, which directly supported revenue generation and brand visibility.',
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
				'Worked in an agile team environment to deliver two core initiatives: a data compression engine and a public outreach application.',
			points: [
				{
					text: 'Delivered a high-throughput data ingestion pipeline using Kafka and Go, capable of processing thousands of packets per second. This included designing a compression engine to reduce storage costs and support real-time analysis.',
					skills: ['Kafka', 'Go'],
				},
				{
					text: 'Led the development of a public-facing MERN stack application to support outreach programs, allowing external users to interact with internal datasets and services.',
					skills: ['MERN stack'],
				},
				{
					text: 'Applied Go concurrency patterns to ensure reliable and efficient data handling in production systems.',
					skills: ['Go'],
				},
			],
		},
	],
	// Every skill here is named in the profile, either in its list of top
	// skills (Amazon Cognito, Kafka, RabbitMQ) or in the description of a
	// role, or is used in the Wellnourish repositories (the Google Cloud
	// group; Pulumi is how that infrastructure is defined), or is my own word
	// (React and Next.js). Some are named as recruiters search for them:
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
		{ name: 'AWS', skills: ['Lambda', 'API Gateway', 'DynamoDB', 'EC2', 'Cognito'] },
		{
			name: 'Architecture',
			skills: ['Serverless', 'REST APIs', 'Event-driven systems', 'Kafka', 'RabbitMQ', 'Hexagonal architecture'],
		},
		{
			name: 'Delivery',
			skills: ['Pulumi (IaC)', 'TDD', 'Agile', 'Single Sign-On'],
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
