import PetalGradient from '../components/PetalGradient.jsx'
import StatSketch from '../components/StatSketch.jsx'

// the BDC initiative dashboard case study: each beat a full sentence that
// says what happened (a section's heading, or a `point`), then two or three
// plain sentences of detail, then a visual to show it. Anything still to make is
// a `visual` with a `note` saying what should go there (and no src yet)
export default {
  slug: 'bdc',
  // (also its title on the home page)
  title: 'Redesigning the BDC dashboard to 4x adoption',
  facts: [
    { label: 'Timeline', value: ['Nov – Dec 2024', 'May – Aug 2025'] },
    { label: 'Role', value: ['UX Designer'] },
    { label: 'Team', value: ['UX Specialist', 'Data Analyst', 'UX Designer (me)'] },
    { label: 'Skills', value: ['User research', 'Interviews', 'Data analysis'] },
  ],
  // the same dashboard screen and petals as its tile on the home page, the
  // screen shown whole and centred with room round it
  cover: {
    Scene: PetalGradient,
    image: '/photos/bdc-laptop-2.png',
    alt: 'The new BDC initiatives dashboard',
    fit: 'contain',
    zoom: 0.82,
    shadow: true,
    background: '#cdd5d3',
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'One dashboard tracked ~500 initiatives.',
      blocks: [
        {
          type: 'text',
          body: [
            "The Business Development and Consulting (BDC) unit provides IT solutions and consulting to government branches and ministry partners. Every initiative they support lives in one Power BI dashboard, and it's what they pull up to share updates in client meetings.",
          ],
        },
        {
          type: 'point',
          title: "The dashboard wasn't made for the meetings it kept showing up in.",
          body: [
            'What it showed was often irrelevant or not something anyone in the room could act on. In practice it was a tracker rather than a tool for client conversations.',
          ],
        },
        {
          type: 'point',
          title: 'I set out to learn what each person reading it needed from it.',
          body: [
            'I led the research and prototyping behind the new dashboard alongside a UX specialist and a data analyst.',
          ],
        },
        {
          type: 'stats',
          items: [
            {
              value: '4x',
              label: 'user adoption',
              // (each card one of the cover's hill greens, with a pencil shape
              // for its number - StatSketch.jsx)
              visual: {
                Scene: StatSketch,
                props: { kind: 'growth', background: '#2a5240' },
              },
            },
            {
              value: '12',
              label: 'interviews',
              visual: {
                Scene: StatSketch,
                props: { kind: 'people', background: '#3d6e55' },
              },
            },
            {
              value: '30',
              label: 'stakeholders consulted',
              visual: {
                Scene: StatSketch,
                props: { kind: 'converge', background: '#4a7d62' },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'A dashboard built for client meetings rather than tracking',
      blocks: [
        {
          type: 'text',
          body: [
            'The research shaped a new Power BI dashboard. The next co-op team built it and shipped it in August 2025.',
          ],
        },
        {
          type: 'visual',
          note: 'The new dashboard, full screen and crisp: filters, totals, the initiative table and the charts',
        },
        {
          type: 'pair',
          visuals: [
            { note: 'Close-up: one feature that came straight from a user story', caption: 'What it is, in a line' },
            { note: 'Close-up: another, e.g. the progress view or a client filter', caption: 'What it is, in a line' },
          ],
        },
      ],
    },
    {
      id: 'start',
      label: 'Starting point',
      heading: 'The dashboard was data-rich but barely used.',
      blocks: [
        {
          type: 'text',
          body: [
            "The BDC team came to us because, for all its data, the dashboard wasn't being used in any meaningful way. A few early conversations with the team showed why.",
          ],
        },
        {
          type: 'point',
          number: 1,
          title: 'The dashboard logged progress but didn’t drive decisions.',
          body: ['Teams used it to log their own progress rather than to make decisions with clients.'],
        },
        {
          type: 'point',
          number: 2,
          title: 'Everyone wanted something different from it.',
          body: ['Stakeholders looking at the exact same data expected very different things from it.'],
        },
        {
          type: 'point',
          number: 3,
          title: 'The team wanted one source of truth.',
          body: ['There was real appetite to make it the one accessible place for everything about an initiative.'],
        },
        {
          type: 'point',
          kicker: 'Problem statement',
          title: 'How might we redesign the BDC dashboard to support the different goals and information needs of its clients?',
          body: [],
        },
        {
          type: 'visual',
          note: 'Before: the old dashboard (blur anything sensitive), to set up the contrast with the new one',
        },
      ],
    },
    {
      id: 'research',
      label: 'Research',
      heading: 'We asked 19 people what they needed to see.',
      blocks: [
        {
          type: 'text',
          body: ['We set three goals for the interviews and turned each one into open-ended questions.'],
        },
        {
          type: 'columns',
          items: [
            { title: 'What matters', body: 'What information is most valuable for understanding an initiative and its progress' },
            { title: 'How it’s used', body: 'How stakeholders use the current dashboard in their day-to-day work' },
            { title: 'What’s missing', body: 'What stakeholders want improved or added in a new design' },
          ],
        },
        {
          type: 'point',
          kicker: 'Challenge',
          title: 'We had a tight timeline and limited access to participants.',
          body: [
            'We recruited through internal referrals and fit 12 sessions with branch managers and the stakeholders BDC supports into the time we had.',
          ],
        },
        {
          type: 'point',
          kicker: 'Decision',
          title: 'So we mixed one-on-one and group interviews.',
          body: [
            'One-on-ones gave us depth on individual perspectives. Group sessions gave us shared discussion and broader alignment across stakeholders.',
          ],
        },
        {
          type: 'visual',
          note: 'Who we talked to: the 19 people as a simple map - one-on-ones vs group sessions, by role or branch',
        },
        {
          type: 'visual',
          note: 'The interview plan: the November 2024 calendar from the old page, cleaned up',
        },
      ],
    },
    {
      id: 'synthesis',
      label: 'Synthesis',
      heading: 'We sorted 580 notes three times over.',
      blocks: [
        {
          type: 'text',
          body: ['I cleaned up and consolidated every interview note and then worked through them in three passes.'],
        },
        {
          type: 'steps',
          items: [
            { title: 'Map to objectives', body: 'Every note tied back to a research goal as a structured base for the rest.' },
            { title: 'Code', body: 'Notes colour-coded as challenges, wants, current successes, user stories and critical data.' },
            { title: 'Affinity map', body: 'Rounds of grouping to surface patterns and themes across stakeholders.' },
          ],
        },
        {
          type: 'visual',
          note: 'The three passes as one diagram: raw notes, round one, round two (the flow from the old page, redrawn)',
        },
        {
          type: 'stats',
          items: [
            { value: '580+', label: 'Notes' },
            { value: '7', label: 'Key themes' },
            { value: '39', label: 'Supporting subthemes' },
          ],
        },
      ],
    },
    {
      id: 'findings',
      label: 'Findings',
      heading: 'Turning seven themes into something the next team could build from',
      blocks: [
        {
          type: 'point',
          kicker: 'Challenge',
          title: 'The themes were hard to summarise for handoff.',
          body: [
            "Many insights overlapped across themes and were missing the context of anyone's actual workflow.",
          ],
        },
        {
          type: 'point',
          kicker: 'Decision',
          title: 'So I reframed the findings as user stories.',
          body: [
            'Each story is one concrete thing someone needed to do and the data they needed to do it. That turned the research into requirements the next team could pick up and build.',
          ],
        },
        {
          type: 'pair',
          visuals: [
            { note: 'A theme from the affinity map, as it was', caption: 'Before: a theme' },
            { note: 'The user stories it turned into', caption: 'After: user stories' },
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '40', label: 'User stories' },
            { value: '22', label: 'Missing data points found in the pipeline' },
          ],
        },
      ],
    },
    {
      id: 'outcome',
      label: 'Outcome',
      heading: 'The findings became the new dashboard.',
      blocks: [
        {
          type: 'point',
          kicker: 'Deliverable',
          title: 'A UX findings presentation for the next co-op team.',
          body: ['It became the basis of the new Power BI dashboard that shipped in August 2025.'],
        },
        {
          type: 'visual',
          note: 'The findings presentation: its cover, or a spread of a few slides',
        },
      ],
    },
    {
      id: 'reflection',
      label: 'Reflection',
      heading: 'What I’d take with me',
      blocks: [
        {
          type: 'point',
          title: 'To write: a lesson, as one full sentence.',
          body: ['One or two lines on what it taught you.'],
          draft: true,
        },
        {
          type: 'point',
          title: 'To write: a second lesson.',
          body: ['One or two lines on what you’d do differently next time.'],
          draft: true,
        },
      ],
    },
  ],
}
