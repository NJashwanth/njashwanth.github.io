/**
 * All site copy lives here. Edit text, links and lists in this file;
 * src/render.ts only reads from it. No em dashes in copy (see DESIGN.md).
 */

export const site = {
  url: 'https://jneela.dev',
  title: 'Jashwanth Neela, Full Stack Engineer building toward AI',
  description:
    'Jashwanth Neela builds web and mobile products end to end, and open-source developer tools, including a test harness for AI-generated interfaces.',
};

export const person = {
  name: 'Jashwanth Neela',
  handle: 'jneela.dev',
  role: 'Full Stack Engineer',
  direction: 'Full Stack → AI Engineering',
};

export const links = {
  // Published on the public site, as on the previous version.
  email: 'jashwanthn066@gmail.com',
  github: 'https://github.com/NJashwanth',
  linkedin: 'https://www.linkedin.com/in/jashwanth-neela-software-engineer/',
  pubDev: 'https://pub.dev/publishers/jneela.dev/packages',
};

export type ViewId = 'projects' | 'experience' | 'open-source' | 'about';

/**
 * The four workspace views, in sidebar order. `marker` and `title` fill the topbar,
 * `status` is the companion's line while the view is open. `count` is filled in by render.ts.
 */
export const views: { id: ViewId; label: string; marker: string; title: string; status: string }[] = [
  { id: 'projects', label: 'Projects', marker: 'Work', title: 'Selected Systems & Architecture', status: 'Tinkering with gears' },
  { id: 'experience', label: 'Experience', marker: 'Experience', title: '6 Years · Startups to Product Teams', status: 'Coding at desk' },
  { id: 'open-source', label: 'Open Source', marker: 'Open Source', title: 'Packages & Developer Tools', status: 'Shipping packages' },
  { id: 'about', label: 'About', marker: 'About', title: 'Full Stack Engineer Building Toward AI', status: 'Reading notes' },
];

/** The companion's line while the contact dialog is open. */
export const contactStatus = 'Waving hello';

export type Link = { label: string; href: string };

export type FilterId = 'ai' | 'fullstack' | 'systems';

/** Only filters with at least one project. "All" is added by render.ts. */
export const filters: { id: FilterId; label: string }[] = [
  { id: 'ai', label: 'AI / LLM' },
  { id: 'fullstack', label: 'Full Stack' },
  { id: 'systems', label: 'Systems' },
];

export type Project = {
  id: string;
  name: string;
  filter: FilterId;
  /** What it is, shown in the card footer. */
  type: string;
  description: string;
  /** Leave empty when the real stack is not confirmed: no tags render. */
  tags: string[];
  /** Inspector rows. */
  status: string;
  architecture: string;
  role: string;
  /** Leave empty for projects without a public link: no arrow and no Links row render. Never use '#'. */
  links: Link[];
};

export const projects: Project[] = [
  {
    id: 'token-meter',
    name: 'Token Meter',
    filter: 'ai',
    type: 'VS Code extension',
    description:
      'See what each Anthropic API call costs while you build: a local proxy reads token usage from every response and shows it live in VS Code.',
    tags: ['TypeScript', 'VS Code API', 'Anthropic API'],
    status: 'Released',
    architecture: 'Local proxy on localhost:3847 between your code and api.anthropic.com, with token counts shown live in VS Code',
    role: 'Creator & Maintainer',
    links: [
      { label: 'Marketplace', href: 'https://marketplace.visualstudio.com/items?itemName=JashwanthNeela.token-meter' },
      { label: 'Source', href: 'https://github.com/NJashwanth/token_meter' },
    ],
  },
  {
    id: 'genui-mock',
    name: 'genui_mock',
    filter: 'ai',
    type: 'pub.dev package',
    description:
      'Test AI-generated interfaces with no network or API key: record a GenUI stream once, replay it in widget tests, review re-records as a diff.',
    tags: ['Dart', 'Flutter', 'GenUI', 'Testing'],
    status: 'Published',
    architecture: 'Records GenUI stream chunks to a JSON fixture, then replays them at their recorded delays in widget tests',
    role: 'Creator & Maintainer',
    links: [
      { label: 'pub.dev', href: 'https://pub.dev/packages/genui_mock' },
      { label: 'Source', href: 'https://github.com/NJashwanth/genui_mock' },
    ],
  },
  {
    id: 'chrome-new-tab',
    name: 'Chrome New Tab',
    filter: 'fullstack',
    type: 'Chrome extension',
    description: 'A custom new tab extension with bookmarks, quick links, weather, tasks and notes. Published on the Chrome Web Store.',
    tags: [],
    status: 'Published',
    architecture: 'Chrome extension that replaces the new tab page',
    role: 'Creator',
    // TODO: add the Chrome Web Store link, e.g. { label: 'Chrome Web Store', href: 'https://chromewebstore.google.com/detail/…' }
    links: [],
  },
  {
    id: 'barcode-cart',
    name: 'Barcode Cart',
    filter: 'systems',
    type: 'Flutter app',
    description:
      'A billing app for small shops: scan items with the phone camera, check out with GST applied, then print or share a PDF tax invoice. Works offline.',
    tags: ['Flutter', 'Riverpod', 'SQLite', 'PDF printing'],
    status: 'Open Source',
    architecture: 'Flutter and Riverpod, products and sales in on-device SQLite, PDF invoices through the printing package',
    role: 'Creator',
    links: [{ label: 'Source', href: 'https://github.com/NJashwanth/barcode_cart' }],
  },
];

/** The 3D stack, top layer first. The first layer is selected on load. */
export const stack = [
  { id: 'ai', label: 'AI / LLM', badge: 'ACTIVE', items: ['LLM APIs', 'Anthropic API', 'Prompt engineering', 'Agents', 'RAG', 'GenUI and A2UI testing'] },
  { id: 'frontend', label: 'Frontend', badge: 'WEB', items: ['React', 'TypeScript', 'JavaScript', 'Flutter Web', 'Dart'] },
  {
    id: 'backend',
    label: 'Backend',
    badge: 'API',
    items: ['Node.js', 'Spring Boot', 'Django', 'Python', 'Java', 'REST', 'GraphQL', 'MongoDB', 'Firebase', 'SQL'],
  },
  {
    id: 'cloud',
    label: 'Cloud & Infra',
    badge: 'OPS',
    items: ['GCP', 'Azure', 'GitHub Actions', 'Jenkins', 'CI/CD', 'Release pipelines', 'Observability'],
  },
  { id: 'mobile', label: 'Mobile', badge: 'CROSS', items: ['Flutter', 'Dart', 'Android', 'iOS', 'MVVM', 'State management', 'MQTT', 'Widget testing'] },
];

export type Role = {
  company: string;
  title: string;
  /** 'YYYY-MM'. */
  start: string;
  /** 'YYYY-MM', or omit for a current role ("Present", computed from today). */
  end?: string;
  location: string;
  /** Optional lead sentence before the summary. */
  note?: string;
  summary: string;
};

/** Newest first. */
export const roles: Role[] = [
  {
    company: 'Whisker',
    title: 'Senior Software Engineer',
    start: '2025-02',
    location: 'Auburn Hills, MI',
    note: 'Promoted from Software Engineer within the first year.',
    summary: 'Android and iOS apps in Flutter. MVVM architecture, MQTT device communication, observability and CI/CD release workflows.',
  },
  {
    company: 'SafetyIQ',
    title: 'Senior Developer',
    start: '2024-03',
    end: '2024-06',
    location: 'Remote',
    summary: 'Scalable Flutter apps for Android, iOS and the web. Led feature delivery and mentored developers on Dart and state management.',
  },
  {
    company: 'IDEXX',
    title: 'Software Developer Intern',
    start: '2023-06',
    end: '2023-08',
    location: 'Remote',
    summary: 'Features built from reusable widgets and package integrations, Azure APIs and GraphQL, widget testing and CI.',
  },
  {
    company: 'Gridlex',
    title: 'Software Engineer, Mobile Team Lead',
    start: '2021-06',
    end: '2022-12',
    location: 'Hyderabad',
    summary: 'Joined as a software engineer and led the mobile team. Node.js and Django services for high-traffic apps, Flutter apps and CI/CD.',
  },
  {
    company: 'Lemon Insurance / LINQ Pay',
    title: 'Software Engineer',
    start: '2020-10',
    end: '2021-06',
    location: 'Hyderabad',
    summary: 'Cross-platform Android and iOS apps, CI/CD with Jenkins, and services on GCP.',
  },
  {
    company: 'Ballebaaz',
    title: 'Founding Engineer',
    start: '2018-06',
    end: '2020-09',
    location: 'Hyderabad',
    summary: 'First engineer. Led mobile development and Node.js and Spring Boot integrations, and set up CI/CD and test-driven practice.',
  },
];

/** `stats` looks figures up in src/data/stats.json: a pub.dev package name or a Marketplace `publisher.extension` id. */
export type StatsRef = { registry: 'pub'; id: string } | { registry: 'vscode'; id: string };

export type Package = {
  name: string;
  description: string;
  href: string;
  stats: StatsRef;
  /** Grid columns to span (the last card spans 2 so the grid closes flat). */
  span?: 2;
};

export const packages: Package[] = [
  {
    name: 'feature_flag_audit',
    description: 'Audit tool for feature flag usage across large Flutter codebases, checked against Firebase Remote Config.',
    href: 'https://pub.dev/packages/feature_flag_audit',
    stats: { registry: 'pub', id: 'feature_flag_audit' },
  },
  {
    name: 'flutter_mock_server',
    description: 'Create REST API mocks in minutes from one YAML file, without boilerplate code.',
    href: 'https://pub.dev/packages/flutter_mock_server',
    stats: { registry: 'pub', id: 'flutter_mock_server' },
  },
  {
    name: 'lifecycle_logger',
    description: 'Track app, route and widget lifecycles and debug build/dispose calls.',
    href: 'https://pub.dev/packages/lifecycle_logger',
    stats: { registry: 'pub', id: 'lifecycle_logger' },
  },
  {
    name: 'Log Sight',
    description: 'VS Code extension: a filterable log panel for debug sessions, with structured, color-coded lines.',
    href: 'https://marketplace.visualstudio.com/items?itemName=JashwanthNeela.log-sight',
    stats: { registry: 'vscode', id: 'JashwanthNeela.log-sight' },
  },
  {
    name: 'Flutter Folder Lens',
    description: 'VS Code file icon theme that knows Flutter projects: shape-coded folders for screens, widgets, models, state and tests.',
    href: 'https://marketplace.visualstudio.com/items?itemName=JashwanthNeela.flutter-folder-lens',
    stats: { registry: 'vscode', id: 'JashwanthNeela.flutter-folder-lens' },
    span: 2,
  },
];

export const about = {
  paragraphs: [
    'Senior Software Engineer with 6+ years of experience building full stack, mobile, and AI-powered products. Started as the founding engineer at Ballebaaz and shipped across early-stage and product companies.',
    'Currently Senior Software Engineer at Whisker, focused on clean architecture, developer experience, and moving deeper into applied AI engineering.',
  ],
  facts: [
    ['Role', 'Senior Software Engineer @ Whisker'],
    ['Experience', '6+ Years · Founding Engineer roots'],
    ['Direction', 'Full Stack · AI Engineering'],
  ] as [string, string][],
  /** The "About" nav count. */
  count: '6Y',
};

export const contact = {
  title: 'Let’s Build Something Great',
  rows: [
    { label: 'Email', value: links.email, href: `mailto:${links.email}` },
    { label: 'GitHub', value: 'github.com/NJashwanth', href: links.github },
    { label: 'LinkedIn', value: 'in/jashwanth-neela-software-engineer', href: links.linkedin },
    { label: 'Packages', value: 'pub.dev/publishers/jneela.dev', href: links.pubDev },
  ],
};
