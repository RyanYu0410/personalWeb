export type SpineItem = {
  title: string;
  outcome: string;
  role: string;
  href: string;
};

export type CaseStudy = {
  id: string;
  title: string;
  role: string;
  link: string;
  problem: string;
  constraints: string[];
  approach: string[];
  iterations: string[];
};

export type InteractiveProject = {
  id: string;
  title: string;
  chapter: 'Browser Lab' | 'Unity / AR';
  purpose: string;
  tests: string;
  inputsOutputs: string[];
  interaction: string;
  buildNotes: string[];
  implementation: string[];
  links: { demo: string; repo: string };
};

export type ResearchEntry = {
  id: string;
  date: string;
  title: string;
  summary: string;
  body: string[];
  tags: string[];
  links: { label: string; href: string }[];
};

export const sectionMeta = [
  { id: 'page-00', label: 'Home' },
  { id: 'page-01', label: 'About' },
  { id: 'page-03', label: 'UI Systems' },
  { id: 'page-03a', label: 'UI Case' },
  { id: 'page-housing', label: 'Housing' },
  { id: 'page-train', label: 'Train UI' },
  { id: 'page-poker', label: 'AR Poker' },
  { id: 'page-mirror', label: 'Mirror' },
  { id: 'page-noteblock', label: 'NoteBlock' },
  { id: 'page-pullback', label: 'PullBack' },
  { id: 'page-electronbot', label: 'Electronbot' },
  { id: 'page-mendloop', label: 'Mend Loop' },
  { id: 'page-feelway', label: 'FeelWay' },
  { id: 'page-04', label: 'Interactive' },
  { id: 'page-04a', label: 'Int Project' },
  { id: 'page-05', label: 'Research' },
  { id: 'page-06', label: 'Spatial' },
  { id: 'page-06a', label: 'Study' },
  { id: 'page-08', label: 'Resume' },
] as const;

export const home = {
  name: 'Ryan Yu',
  descriptor: 'UI systems, interactive prototypes, spatial studies.',
  pathStart: 'Follow the folding path to unfold projects and notes.',
  featuredSpines: ['UI Systems', 'Interactive Systems', 'Research Log'],
};

export const about = {
  bio: [
    'I design and build interface systems that are precise, testable, and readable.',
    'My work connects product UI thinking with experimental interaction prototypes.',
    'I use structured process, constrained visual language, and measurable outcomes.',
    'Current practice spans browser labs, Unity/AR studies, and spatial coding.',
  ],
  focus: [
    'Design-system-first UI architecture',
    'Interaction model prototyping in browser and AR',
    'Tooling and reusable component logic',
    'Documentation for handoff and evaluation',
  ],
  tools: ['Figma', 'React', 'Houdini', 'Unity', 'p5.js', 'ml5.js', 'TouchDesigner'],
  links: [
    { label: 'Resume', href: '#page-08' },
    { label: 'Email', href: 'mailto:hryanyu@gmail.com' },
    { label: 'YouTube', href: 'https://www.youtube.com/@hryanyu' },
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
  fold: {
    education: 'PRATT BFA Digital Arts Art & Technology focused on creative technology and interaction systems.',
    exhibitions: '',
    paperReport: 'Published and in-progress papers, reports, and written documentation.',
    otherWorks: [
      {
        title: 'Speed of Time',
        summary: 'A low-poly 3D garden you paint by clicking, then walk through as one full day.',
        repo: 'https://github.com/RyanYu0410/Speed-of-time',
        watch: 'https://www.youtube.com/watch?v=aWeUETX6g7M',
        still: 'https://i.ytimg.com/vi/aWeUETX6g7M/maxresdefault.jpg',
      },
      {
        title: 'Pocket Memory',
        summary: 'A performance where a black puffer coat becomes a portable archive of everyday objects.',
        repo: 'https://github.com/RyanYu0410/Pocket-Memory',
        watch: 'https://www.youtube.com/watch?v=6iLmZUhB4qQ',
        still: 'https://i.ytimg.com/vi/6iLmZUhB4qQ/maxresdefault.jpg',
      },
    ],
  },
};

export const workIndex = {
  ui: [
    { title: 'PullBack', outcome: 'A virtual study room where a simple pull resets focus and small wins grow a garden.', role: 'UI/UX · Vibe Coding', href: '#page-pullback', thumb: './cards/pullback.jpg', featured: true, outcomeZh: '一个虚拟自习室：轻轻一拉，重新专注；点滴进步长成一座花园。', roleZh: 'UI/UX · 氛围编程' },
    { title: 'MTA Live Arrivals', outcome: 'Real-time transit data visualization for NYC subway riders.', role: 'UI System + Data Viz', href: '#page-train', thumb: './cards/train.jpg', featured: true, outcomeZh: '为纽约地铁乘客做的实时到站数据可视化。', roleZh: 'UI 系统 + 数据可视化' },
    { title: 'Housing Solutions', outcome: 'Tools and Insights for a Smoother Housing Searching Experiences', role: 'UI System + UX', href: '#page-housing', thumb: './housing-hero.png', featured: true, outcomeZh: '让找房更顺利的工具与洞察。', roleZh: 'UI 系统 + UX' },
  ],
  interactive: [
    { title: 'Unstable Mirror', outcome: 'A browser mirror that turns a live portrait into a botanical AI reflection.', role: 'Interactive / AI', href: '#page-mirror', thumb: './cards/mirror.jpg', featured: true, outcomeZh: '一面浏览器镜子，把实时肖像变成植物般的 AI 倒影。', roleZh: '交互 / AI' },
    { title: 'NoteBlock', outcome: 'A clock-table instrument where colored fruits play Euclidean rhythms.', role: 'p5.js + Tone.js', href: '#page-noteblock', thumb: './cards/noteblock.jpg', featured: true, outcomeZh: '一张时钟桌面乐器，彩色水果弹奏欧几里得节奏。', roleZh: 'p5.js + Tone.js' },
    { title: 'Electronbot', outcome: 'A shoulder-worn robot that speaks first when two people are ready to talk.', role: 'Social Robotics · Fabrication', href: '#page-electronbot', thumb: './cards/electronbot.jpg', featured: true, outcomeZh: '一个肩上机器人，在两个人都准备好时替你说出第一句话。', roleZh: '社交机器人 · 制作' },
    { title: 'Mend Loop', outcome: 'A co-op VR game where everyday objects become parts that repair a shared world.', role: 'VR · Unity · Blender', href: '#page-mendloop', thumb: './cards/mendloop.jpg', featured: true, outcomeZh: '一款合作式 VR 游戏，日常物件变成零件，修复共享的世界。', roleZh: 'VR · Unity · Blender' },
    { title: 'FeelWay', outcome: 'A haptic cart and tactile shelf that help visually impaired shoppers find and confirm products.', role: 'Inclusive · Industrial Design', href: '#page-feelway', thumb: './cards/feelway.jpg', featured: true, outcomeZh: '触觉购物车和触觉货架，帮助视障购物者找到并确认商品。', roleZh: '包容性设计 · 工业设计' },
    { title: 'Zero-kit AR Poker', outcome: 'Face-to-face multiplayer AR poker on shared table.', role: 'Unity/AR', href: '#page-poker', thumb: './cards/poker.jpg', featured: true, outcomeZh: '在共享桌面上面对面玩的多人 AR 扑克。', roleZh: 'Unity/AR' },
  ],
  research: [
  ],
};

export const uiCaseStudies: CaseStudy[] = [
  {
    id: 'ui-a',
    title: 'MTA Live Arrivals',
    role: 'UI System + Data Visualization',
    link: '#page-train',
    problem: 'NYC subway riders lacked a unified, real-time view of arrivals, crowding, and service alerts across all lines.',
    constraints: ['MTA GTFS-RT feed latency', 'Cross-line data normalization', '22 train lines with unique schedules'],
    approach: ['Horizontal route map with live status', 'Station-level crowd prediction', 'Adaptive light/dark + color/B&W modes'],
    iterations: ['v1 table-only arrivals', 'v2 added route map visualization', 'v3 integrated crowd & alert overlays'],
  },
  {
    id: 'ui-b',
    title: 'Control Panel IA',
    role: 'UX Architecture',
    link: '#page-03a',
    problem: 'Operators needed faster anomaly scanning and clearer system status cues.',
    constraints: ['Dense data tables', 'Multiple user roles', 'Desktop-first environment'],
    approach: ['Priority mapping by severity', 'Two-level fold hierarchy', 'Single visual accent policy'],
    iterations: ['Merged duplicate metrics', 'Promoted alert lineage', 'Added keyboard-first actions'],
  },
  {
    id: 'ui-c',
    title: 'Portfolio Spine System',
    role: 'Design Engineering',
    link: '#page-03a',
    problem: 'Portfolio content lacked a coherent, low-noise browsing model.',
    constraints: ['Mixed project types', 'Mobile readability', 'Small maintenance overhead'],
    approach: ['Spine navigation model', 'Accordion disclosure logic', 'Section-by-section narrative'],
    iterations: ['Adjusted fold timing', 'Reduced decorative motion', 'Added active-section indexing'],
  },
];

export const interactiveProjects: InteractiveProject[] = [
  {
    id: 'int-a',
    title: 'Gesture Type Lab',
    chapter: 'Browser Lab',
    purpose: 'Test whether body pose data can drive legible typographic transitions.',
    tests: 'Real-time pose confidence and mapping stability under camera noise.',
    inputsOutputs: ['Input: webcam pose landmarks', 'Output: variable font axis + layout shift'],
    interaction: 'Three-state mapping: idle, reach, hold.',
    buildNotes: ['ml5 pose stream smoothing', 'State machine for jitter control', 'Frame budget under 16ms'],
    implementation: ['ml5.js pose model', 'Canvas render pipeline', 'Event-batched state updates'],
    links: { demo: '#', repo: '#' },
  },
  {
    id: 'int-b',
    title: 'AR Wayfinding Mock',
    chapter: 'Unity / AR',
    purpose: 'Evaluate spatial marker readability while users move in constrained corridors.',
    tests: 'Label occlusion, depth cue legibility, and route confidence.',
    inputsOutputs: ['Input: camera pose + anchor plane', 'Output: route markers + confidence states'],
    interaction: 'Directional arrows adapt by distance and heading delta.',
    buildNotes: ['AR Foundation anchors', 'Distance-based opacity', 'Fallback for low-light tracking'],
    implementation: ['Unity XR stack', 'C# marker controller', 'Stateful route graph'],
    links: { demo: '#', repo: '#' },
  },
  {
    id: 'int-c',
    title: 'Proxy Material Console',
    chapter: 'Browser Lab',
    purpose: 'Prototype tactile-feeling UI controls with strict visual restraint.',
    tests: 'Input latency and perceived control precision.',
    inputsOutputs: ['Input: pointer drag + key shortcuts', 'Output: shader and motion parameter changes'],
    interaction: 'Fine-grained slider control with snap states.',
    buildNotes: ['WebGL shader uniforms', 'Debounced controls', 'Preset serialization'],
    implementation: ['Three.js scene setup', 'Tokenized UI wrappers', 'State snapshot utility'],
    links: { demo: '#', repo: '#' },
  },
];

export const researchEntries: ResearchEntry[] = [
  {
    id: 'log-a',
    date: '2026-03-01',
    title: 'Fold Path Navigation Rules',
    summary: 'Defined one-open disclosure behavior and section progression constraints.',
    body: [
      'Tested three disclosure patterns; one-open model had the best scan performance.',
      'Added active section tracking with intersection thresholds.',
      'Reduced animation amplitude to protect readability.',
    ],
    tags: ['UI', 'Notes'],
    links: [{ label: 'Related: Work Index', href: '#page-02' }],
  },
  {
    id: 'log-b',
    date: '2026-02-18',
    title: 'Unity Marker Contrast Tests',
    summary: 'Compared marker visibility across neutral and noisy spatial backgrounds.',
    body: [
      'Orange accent remained visible without overwhelming scene context.',
      'Added minimum stroke width and opacity floor for distance states.',
      'Documented failures in over-bright surfaces.',
    ],
    tags: ['Unity', 'AR'],
    links: [{ label: 'Related: AR Wayfinding Mock', href: '#page-04a' }],
  },
  {
    id: 'log-c',
    date: '2026-01-20',
    title: 'Token Spacing Audit',
    summary: 'Validated 8px baseline and reduced exceptions across pages.',
    body: [
      'Removed ad-hoc spacing values and normalized section rhythm.',
      'Kept mobile reductions proportional to baseline changes.',
      'Created final spacing map for future additions.',
    ],
    tags: ['UI', 'Hardware'],
    links: [{ label: 'Related: About', href: '#page-01' }],
  },
];

export const housingProject = {
  title: 'Housing Solutions',
  subtitle: 'Tools and Insights for a Smoother Housing Searching Experience',
  year: '2025 Oct. to Dec.',
  role: 'UI System + UX Research',
  team: ['Ryan Yu', 'Donald Zhang'],
  institution: '',
  program: '',
  summary:
    'A research-driven design project addressing friction in the housing search process. Through user interviews, competitive analysis, and iterative prototyping, the project delivers a set of interface tools that help renters compare listings, understand neighborhoods, and make confident decisions with less cognitive load.',
  problemSpace: [
    'Overwhelming volume of listings across fragmented platforms',
    'Lack of structured comparison tools for non-expert renters',
    'Hidden costs and inconsistent listing quality erode trust',
    'Emotional stress and time pressure in housing decisions',
    'Poor mobile experiences for on-the-go searching',
  ],
  designGoals: [
    'Reduce cognitive load during listing comparison',
    'Surface neighborhood context alongside unit details',
    'Build trust through transparent data presentation',
    'Support mobile-first search workflows',
    'Create a calm, non-overwhelming visual experience',
  ],
  solutionDescription:
    'The system introduces a structured comparison view, neighborhood insight cards, and a personalized shortlist that syncs across devices. Each feature was designed to reduce decision fatigue and bring relevant context forward at the moment of need.',
  interactionPrinciples: [
    'Progressive disclosure of listing details',
    'Side-by-side comparison with highlighted differences',
    'Map-integrated neighborhood context',
    'Saved search with smart notification thresholds',
    'Accessible, high-contrast interface components',
  ],
  processSteps: [
    'User interviews & pain-point mapping',
    'Competitive audit of 8 housing platforms',
    'Information architecture & flow diagrams',
    'Low-fidelity wireframes & concept testing',
    'High-fidelity prototypes in Figma',
    'Usability testing with 5 participants',
  ],
  experienceScenarios: [
    'A first-time renter filters by commute time and compares three shortlisted apartments side by side.',
    'A relocating professional reviews neighborhood safety scores and nearby amenities before scheduling tours.',
    'A couple collaborates on a shared shortlist, each adding notes and ratings from their own device.',
  ],
  credits: {
    team: ['Ryan Yu', 'Donald Zhang'],
    role: 'UI System + UX Research',
    year: '2025 Oct. to Dec.',
    tools: ['Figma', 'React', 'User Interviews', 'Usability Testing'],
  },
  galleryCount: 6,
};

export const trainProject = {
  title: 'MTA Live Arrivals',
  subtitle: 'Real-Time Transit Data Visualization for NYC Subway Riders',
  year: '2025',
  role: 'UI System + Data Visualization',
  team: ['Ryan Yu', 'Yanchen Guo'],
  summary:
    'A station board and a rider view for the NYC subway. Platform screens usually show only the next train. This one adds crowd and delay on the same display, and feeds the same live GTFS-RT data into a route map across 22 lines.',
  features: [
    {
      label: 'Live Arrivals',
      desc: 'Real-time arrival and departure data for every station, refreshed from the MTA GTFS-RT feed with predicted hourly ridership.',
    },
    {
      label: 'Route Map',
      desc: 'Horizontal visual spec of the G line (Church Av to Court Sq) with station nodes, crowd density, service alerts, and light/dark + color/B&W toggles.',
    },
    {
      label: 'Station Finder',
      desc: 'Map-based station search with route planning, nearby station discovery, and quick-access train detail links.',
    },
    {
      label: 'Service Status',
      desc: 'Live service alerts with severity tiers (Good Service / Delays / Major Issues) and crowd thresholds per station.',
    },
  ],
  credits: {
    team: ['Ryan Yu', 'Yanchen Guo'],
    role: 'UI System + Data Visualization',
    year: '2025',
    tools: ['React', 'MTA GTFS-RT API', 'Mapbox', 'Node.js'],
  },
  liveUrl: 'https://trainui.onrender.com/Gtrain-roadmap.html',
  youtubeUrl: 'https://youtu.be/oKeX4DFnOfk',
};

export const pokerProject = {
  title: 'Zero-kit AR Poker',
  subtitle: 'Face-to-Face Multiplayer AR Texas Hold\u2019em',
  year: '2025',
  role: 'Interaction Design + Unity/AR Development',
  team: ['Ryan Yu'],
  summary:
    'A local multiplayer AR poker game where 2\u20136 friends gather, scan a surface, and share a virtual felt table rendered in augmented reality. Each player sees private hands on their own device while the shared table \u2014 community cards, chips, and pot \u2014 appears anchored in the room. Built with ARKit, RealityKit, and MultipeerConnectivity for under-30-second setup and zero infrastructure.',
  features: [
    { label: 'AR Table Placement', desc: 'Scan a flat surface to anchor a shared felt table in the room. All players see the same table from their own vantage point via relocalized AR anchors.' },
    { label: 'Private Hands', desc: 'Each device receives encrypted private cards \u2014 only you see your hole cards. Community cards, pot, and chip stacks render on the shared AR table.' },
    { label: 'Auto Judge', desc: 'A built-in rules engine validates every bet, call, and fold in real-time. Hand ranking and winner determination happen automatically at showdown.' },
    { label: 'QR / Nearby Join', desc: 'Players join via QR code scan or iOS Nearby Interaction. No server, no account \u2014 peer-to-peer connectivity gets everyone in under 30 seconds.' },
  ],
  gameplay: {
    actions: 'Bet \u00b7 Check \u00b7 Call \u00b7 Fold',
    flow: 'Texas Hold\u2019em (no cash) \u2014 validate rules \u2192 update table state \u2192 score + share at round end.',
    players: '2\u20136 players, local only',
  },
  techStack: ['Unity', 'ARKit + RealityKit', 'MultipeerConnectivity', 'C#', 'iOS'],
  credits: {
    team: ['Ryan Yu'],
    role: 'Interaction Design + Unity/AR Development',
    year: '2025',
    tools: ['Unity', 'ARKit', 'RealityKit', 'MultipeerConnectivity', 'C#'],
  },
  youtubeUrl: 'https://youtu.be/dX3YE3JLDgw',
};

export const spatialStudies = {
  installation: [
    {
      title: 'Ambient Signal Room',
      intent: 'Translate live sensor data into restrained light and type behaviors.',
      medium: 'Projection + sensor array',
      tools: 'TouchDesigner, Arduino',
    },
    {
      title: 'Path Resonance',
      intent: 'Explore movement traces as structured spatial notation.',
      medium: 'Interactive projection',
      tools: 'Unity, OSC',
    },
  ],
  coding: [
    {
      title: 'Fold Grammar Engine',
      intent: 'Generate compositional path variants with fixed readability constraints.',
      medium: 'Browser sketch',
      tools: 'p5.js, Houdini',
    },
    {
      title: 'Receipt Log Renderer',
      intent: 'Render timestamped process records as expandable strips.',
      medium: 'Web app component',
      tools: 'React, CSS',
    },
  ],
};
