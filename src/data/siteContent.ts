export interface Pillar {
  code: string
  term: string
  gloss: string
  headline: string
  description: string
  principles: string[]
}

export interface LoopStage {
  step: string
  phase: string
  title: string
  summary: string
  deliverable: string
}

export interface GuildTrack {
  id: string
  category: 'Build' | 'Strategy' | 'Knowledge'
  code: string
  title: string
  summary: string
  focusAreas: string[]
  cadence: string
}

export interface ManualTenet {
  id: string
  index: string
  title: string
  doctrine: string
  practice: string
  example: string
}

export const TAGLINE_PILLARS: Pillar[] = [
  {
    code: 'UNIT // 01',
    term: 'A Team',
    gloss: 'Any Team',
    headline: 'Every ordinary group has the raw potential.',
    description:
      'Students, engineers, designers, founders, neighbors, or curious learners — you do not need elite credentials to begin. You need a shared mission and the will to learn what it takes.',
    principles: ['Zero gatekeeping', 'Mixed skill levels', 'Shared curiosity'],
  },
  {
    code: 'UNIT // 02',
    term: 'The A-Team',
    gloss: 'Defense Standard #1',
    headline: 'Discipline turns potential into precision.',
    description:
      'In defense terminology, the A-Team is the number one operational unit — trusted not because individuals know everything, but because they train rigorously, communicate clearly, and cover each other’s blind spots.',
    principles: ['Learn before leaping', 'Tight squad comms', 'Calm under pressure'],
  },
  {
    code: 'UNIT // 03',
    term: 'The Nest',
    gloss: 'Achieve Anything',
    headline: 'Build structures that shelter and endure.',
    description:
      'A nest is engineered twig by twig through patient teamwork. Here, we translate every learning sprint into real outcomes — shipped software, open playbooks, ventures, and resilient communities.',
    principles: ['Ship real artifacts', 'Document the path', 'Lift the next team'],
  },
]

export const OPERATING_LOOP: LoopStage[] = [
  {
    step: '01',
    phase: 'Scout',
    title: 'Define the mission clearly',
    summary:
      'Pick a meaningful challenge, map what you already know, and isolate the exact skills or knowledge gaps standing between your squad and the outcome.',
    deliverable: 'One-page Mission Brief & Skill Gap Map',
  },
  {
    step: '02',
    phase: 'Train',
    title: 'Learn the required things together',
    summary:
      'No endless passive tutorials. Squads run focused study bursts, peer walkthroughs, and hands-on drills tailored solely to what the mission demands.',
    deliverable: 'Shared Field Notes & Working Prototypes',
  },
  {
    step: '03',
    phase: 'Execute',
    title: 'Build side by side in tight cycles',
    summary:
      'Break work into crisp objectives, pair on hard blockers, review each other generously, and keep steady momentum until the thing actually exists in the world.',
    deliverable: 'Shipped Product, Research, or Release',
  },
  {
    step: '04',
    phase: 'Shelter',
    title: 'Turn experience into a stronger nest',
    summary:
      'Debrief honestly, package the lessons learned as open playbooks, and mentor the next incoming team so everyone starts higher than the last crew did.',
    deliverable: 'Open Playbook & Retrospective Log',
  },
]

export const GUILD_TRACKS: GuildTrack[] = [
  {
    id: 'systems',
    category: 'Build',
    code: 'SQD-01',
    title: 'Systems & Engineering',
    summary:
      'Full-stack web apps, cloud architecture, developer tooling, and reliable production habits learned through real builds.',
    focusAreas: ['TypeScript & React', 'APIs & Databases', 'CI/CD & Observability'],
    cadence: 'Weekly build sprints',
  },
  {
    id: 'ai-research',
    category: 'Knowledge',
    code: 'SQD-02',
    title: 'Applied AI & Research',
    summary:
      'Cut through hype by dissecting papers, evaluating models rigorously, and shipping grounded assistants that solve practical problems.',
    focusAreas: ['Paper Clubs', 'Evaluation Harnesses', 'Agent Workflows'],
    cadence: 'Bi-weekly lab reviews',
  },
  {
    id: 'product-design',
    category: 'Build',
    code: 'SQD-03',
    title: 'Product & Interface Craft',
    summary:
      'Turn fuzzy ideas into clear flows, accessible design systems, and crisp prototypes validated with real users.',
    focusAreas: ['UX Research', 'Design Systems', 'Accessibility'],
    cadence: 'Weekly critiques',
  },
  {
    id: 'strategy',
    category: 'Strategy',
    code: 'SQD-04',
    title: 'Operations & Leadership',
    summary:
      'Run teams that stay calm, aligned, and high-trust — from crisp written specs to async decision frameworks.',
    focusAreas: ['Mission Briefs', 'Async Comms', 'Risk & Retrospectives'],
    cadence: 'Monthly tabletop drills',
  },
  {
    id: 'open-source',
    category: 'Knowledge',
    code: 'SQD-05',
    title: 'Open Knowledge & Playbooks',
    summary:
      'Curate field guides, starter templates, and annotated learning roadmaps so no team wastes months reinventing basics.',
    focusAreas: ['Living Docs', 'Checklists', 'Starter Kits'],
    cadence: 'Continuous curation',
  },
  {
    id: 'storytelling',
    category: 'Strategy',
    code: 'SQD-06',
    title: 'Storytelling & Community Growth',
    summary:
      'Share progress honestly, write technical stories people actually finish, and welcome new builders with clarity.',
    focusAreas: ['Build Logs', 'Technical Writing', 'Community Ops'],
    cadence: 'Bi-weekly demos',
  },
]

export const FIELD_MANUAL_TENETS: ManualTenet[] = [
  {
    id: 'clarity',
    index: '01',
    title: 'Clarity over cleverness',
    doctrine: 'Confusion is the silent killer of momentum.',
    practice:
      'Every squad writes down its goal, definition of done, and current blocker in plain language. If a newcomer can understand the mission in two minutes, the team is aligned.',
    example: 'Replace vague tasks like "work on auth" with "ship passwordless email sign-in tested on mobile Safari."',
  },
  {
    id: 'learn-required',
    index: '02',
    title: 'Learn what the mission requires',
    doctrine: 'Depth beats hoarding random courses.',
    practice:
      'Instead of waiting until you feel "ready," start the project, surface the exact missing skill, learn it together immediately, and lock it in by applying it.',
    example: 'Need CI/CD for deployment? Dedicate one 90-minute pairing session to ship a real GitHub Actions workflow.',
  },
  {
    id: 'cross-cover',
    index: '03',
    title: 'No single point of failure',
    doctrine: 'An A-Team covers every flank.',
    practice:
      'Pair builders across experience levels so critical knowledge never sits in one person’s head. Teaching someone else is the fastest way to sharpen your own mastery.',
    example: 'Rotate demo drivers and PR reviewers every sprint so everyone builds confidence leading.',
  },
  {
    id: 'leave-better',
    index: '04',
    title: 'Leave a stronger nest behind',
    doctrine: 'Every finished sprint becomes someone else’s launchpad.',
    practice:
      'Close every cycle with a short playbook: what worked, what broke, and the exact links or templates the next squad should grab first.',
    example: 'Publish a 5-bullet debrief after every launch, workshop, or migration.',
  },
]

export const MISSION_TYPES = [
  {
    id: 'product',
    label: 'Launch a Product',
    focus: 'Discovery → Prototype → Public Ship',
    skills: ['Problem framing', 'Frontend & backend craft', 'User feedback loops'],
    ritual: '45-min Monday planning & Friday live demo',
  },
  {
    id: 'skill',
    label: 'Master a Hard Skill',
    focus: 'Concept Map → Drills → Capstone Build',
    skills: ['First-principles study', 'Peer code/work reviews', 'Teaching back to the group'],
    ritual: 'Two 60-min focused co-learning blocks per week',
  },
  {
    id: 'community',
    label: 'Organize an Initiative',
    focus: 'Charter → Rally Squad → Deliver Impact',
    skills: ['Clear delegation', 'Stakeholder updates', 'Playbook documentation'],
    ritual: 'Async daily pulse + weekly alignment check',
  },
] as const

export const SQUAD_SIZES = [
  { id: 'pair', label: '2–3 (Fireteam)', rhythm: 'High speed, zero ceremony, tight daily pairing.' },
  { id: 'pod', label: '4–6 (Core Squad)', rhythm: 'Ideal balance of diverse skills and swift decisions.' },
  { id: 'circle', label: '7–12 (Nested Circle)', rhythm: 'Two sub-pods syncing weekly around a shared mission board.' },
] as const
