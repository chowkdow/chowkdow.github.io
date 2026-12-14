// the GP member experience case study (Carta). A frame to fill in: the
// same story shape as BDC - what it was, the problem, the challenges and
// the decisions they led to, what shipped - with every line still to write
// marked `draft` (it shows grey and in italics) and every picture still to
// add a `visual` with a `note` saying what should go there
export default {
  slug: 'gp',
  // (also its title on the home page)
  title: 'Making the GP member experience more useful',
  facts: [
    { label: 'Timeline', value: ['To fill'] },
    { label: 'Role', value: ['To fill'] },
    { label: 'Team', value: ['To fill'] },
    { label: 'Skills', value: ['Frontend', 'To fill'] },
  ],
  // the dashboard as it is on its tile on the home page, for now
  cover: {
    image: '/photos/gp-dashboard-2.png',
    alt: 'The GP member dashboard: total value, a chart of value by quarter, and valuation changes, carry drivers and recent documents',
    background: '#f6f6f6',
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'To write: one sentence on what the GP member experience is',
      blocks: [
        {
          type: 'text',
          draft: true,
          body: ['Two or three sentences of context: who GP members are, what they come to Carta to see, and where this work sits.'],
        },
        {
          type: 'point',
          draft: true,
          title: 'To write: the problem with how it was, as one sentence.',
          body: ['A line or two of detail on why that mattered.'],
        },
        {
          type: 'point',
          draft: true,
          title: 'To write: your role, as one sentence.',
          body: ['What you owned, and who you worked with.'],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'To write: the solution in one sentence',
      blocks: [
        { type: 'visual', note: 'The new member experience, full screen and crisp' },
        {
          type: 'pair',
          visuals: [
            { note: 'Close-up: one key part of it', caption: 'What it is, in a line' },
            { note: 'Close-up: another key part', caption: 'What it is, in a line' },
          ],
        },
      ],
    },
    {
      id: 'start',
      label: 'Starting point',
      heading: 'To write: what was wrong with it before, as one sentence',
      blocks: [
        {
          type: 'text',
          draft: true,
          body: ['How you found out, and what you saw.'],
        },
        { type: 'visual', note: 'Before: the old member experience' },
        {
          type: 'point',
          kicker: 'Problem statement',
          draft: true,
          title: 'How might we ... ?',
          body: [],
        },
      ],
    },
    {
      id: 'process',
      label: 'Process',
      heading: 'To write: how you worked through it, as one sentence',
      blocks: [
        {
          type: 'point',
          kicker: 'Challenge',
          draft: true,
          title: 'To write: a challenge or constraint you hit.',
          body: ['A line or two on why it was hard.'],
        },
        {
          type: 'point',
          kicker: 'Decision',
          draft: true,
          title: 'To write: what you decided because of it.',
          body: ['A line or two on how that played out.'],
        },
        { type: 'visual', note: 'The exploration: options you tried, or the iterations side by side' },
        {
          type: 'point',
          kicker: 'Challenge',
          draft: true,
          title: 'To write: a second challenge, if there was one.',
          body: ['A line or two on why it was hard.'],
        },
        {
          type: 'point',
          kicker: 'Decision',
          draft: true,
          title: 'To write: what you decided because of it.',
          body: ['A line or two on how that played out.'],
        },
        { type: 'visual', note: 'Whatever best shows that decision' },
      ],
    },
    {
      id: 'outcome',
      label: 'Outcome',
      heading: 'To write: what shipped and what changed, as one sentence',
      blocks: [
        {
          type: 'text',
          draft: true,
          body: ['Any numbers, feedback or results.'],
        },
        { type: 'visual', note: 'The shipped experience in use' },
      ],
    },
    {
      id: 'reflection',
      label: 'Reflection',
      heading: 'What I’d take with me',
      blocks: [
        {
          type: 'point',
          draft: true,
          title: 'To write: a lesson, as one full sentence.',
          body: ['One or two lines on what it taught you.'],
        },
      ],
    },
  ],
}
