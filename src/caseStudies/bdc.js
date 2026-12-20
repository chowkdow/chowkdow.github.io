import PetalGradient from '../components/PetalGradient.jsx'

// the BDC initiative dashboard case study: the new dashboards first, then
// where it started, the interviews, making sense of the notes and the design
// decisions that came out of them. Visuals come from the design files (with
// made-up initiatives and names) and the old dashboard with its labels greyed out
const D = '/case-studies/bdc/'

// the grey box for a screen w by h: the screen shown whole with the same gap
// on all four sides (6% of the box's width, as in the other case studies),
// however wide or tall the screen is
const padded = (w, h) => `${w} / ${Math.round(0.88 * h + 0.12 * w)}`

export default {
  slug: 'bdc',
  // (also its title on the home page)
  title: 'Redesigning the BDC dashboard to 4x adoption',
  facts: [
    { label: 'Timeline', value: ['Nov – Dec 2024', 'May – Aug 2025'] },
    { label: 'Role', value: ['UX Designer Intern'] },
    { label: 'Team', value: ['UX Specialist', 'Data Analyst', 'Project Coordination Assistant', 'UX Designer Intern'] },
    { label: 'Skills', value: ['User research', 'Data analysis', 'UI design'] },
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
            'The Business Development and Consulting (BDC) unit provides IT solutions and consulting to Ontario government branches and ministry partners. Every initiative they support lives in one Power BI dashboard, and it’s what they pull up to share updates in client meetings.',
          ],
        },
        {
          type: 'point',
          title: 'I led the research, then designed the new dashboards.',
          body: [
            'I worked with a UX specialist and a data analyst to learn what each person reading the dashboard needed from it, then turned that into two new dashboards that shipped in August 2025.',
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '4x', label: 'More people using the dashboard' },
            { value: '12', label: 'User interviews' },
            { value: '30', label: 'Stakeholders consulted' },
          ],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'A dashboard built for client meetings, not just tracking',
      blocks: [
        {
          type: 'text',
          body: [
            'Filters sit down the left, search sits up top and every initiative is in one table, with charts underneath for the bigger picture.',
          ],
        },
        {
          type: 'visual',
          src: `${D}home.webp`,
          alt: 'The new BDC Initiatives dashboard: filters on the left, totals, the initiative table and two charts',
          aspect: padded(2880, 1796),
          inset: true,
          caption: 'The BDC Initiatives dashboard',
        },
        {
          type: 'point',
          title: 'Every initiative opens into its own page.',
          body: [
            'Its status, next steps, people, timeline and classification are all in one place, and the sidebar switches from filters to the list of initiatives so you can move between them.',
          ],
        },
        {
          type: 'visual',
          src: `${D}details.webp`,
          alt: 'An initiative’s page: current status, next steps, people, timeline and classification',
          aspect: padded(2880, 1796),
          inset: true,
          caption: 'An initiative’s page',
        },
        {
          type: 'point',
          title: 'The same layout became a second dashboard.',
          body: ['The CAC Project Intake dashboard tracks incoming projects with the same sidebar, search and table.'],
        },
        {
          type: 'visual',
          src: `${D}cac-intake.webp`,
          alt: 'The CAC Project Intake dashboard, with projects grouped by time period',
          aspect: padded(2880, 1796),
          inset: true,
          caption: 'The CAC Project Intake dashboard',
        },
      ],
    },
    {
      id: 'start',
      label: 'Starting point',
      heading: 'The old dashboard was data-rich but barely used.',
      blocks: [
        {
          type: 'text',
          body: [
            'The BDC team mostly used it to log their own progress, and the branch managers and ministry stakeholders they support rarely found it useful.',
          ],
        },
        {
          type: 'visual',
          src: `${D}before.webp`,
          alt: 'The old Power BI pipeline dashboard: a donut chart and five bar charts, with its labels greyed out',
          aspect: padded(2400, 1339),
          inset: true,
          caption: 'Before: the old Power BI dashboard, with its labels greyed out',
        },
        {
          type: 'quotes',
          items: [
            { quote: 'There’s so much data here, but I don’t know what I’m supposed to do with it.', who: 'On the old dashboard' },
            { quote: 'I sometimes use it myself, but I wouldn’t pull it up in a client meeting.', who: 'On using it with clients' },
          ],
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
          body: [
            'We wanted to learn what information mattered most for following an initiative, how people used the dashboard today and what they wished it did.',
          ],
        },
        {
          type: 'point',
          title: 'Time was tight, so we mixed one-on-one and group interviews.',
          body: [
            'Our timeline was short and we could only recruit through internal referrals. One-on-ones gave us depth, and group sessions got people talking to each other, which let us hear from 19 people in 12 sessions.',
          ],
        },
        {
          type: 'visual',
          src: `${D}interview-plan.webp`,
          alt: 'The interview plan across November and December 2024',
          aspect: padded(2048, 1317),
          inset: true,
          caption: 'The interview plan for November and December 2024',
        },
      ],
    },
    {
      id: 'synthesis',
      label: 'Synthesis',
      heading: 'We sorted 580+ notes into 7 themes.',
      blocks: [
        {
          type: 'text',
          body: [
            'I cleaned up every note, tied each one to a research goal and colour-coded them as challenges, wants, successes, user stories and critical data, then grouped them over two rounds of affinity mapping.',
          ],
        },
        {
          type: 'visual',
          src: `${D}synthesis.webp`,
          alt: 'Cleaned interview notes, then a first round of grouping by research goal, then a second round into themes',
          aspect: padded(2048, 1477),
          inset: true,
          caption: 'From cleaned notes to two rounds of grouping',
        },
        {
          type: 'point',
          title: 'We turned the themes into 40 user stories.',
          body: [
            'Each story connects something a person needed to do with the data they needed to do it, and along the way we found 22 data points missing from the pipeline.',
          ],
        },
      ],
    },
    {
      id: 'design',
      label: 'Design',
      heading: 'Three needs shaped the design.',
      blocks: [
        {
          type: 'point',
          title: 'People needed to go from the big picture to one initiative.',
          body: [
            'Filters, search and the table narrow things down, and hovering a row shows an arrow into that initiative’s page.',
          ],
        },
        {
          type: 'visual',
          src: `${D}table-hover.webp`,
          alt: 'The initiative table with its first row highlighted and an arrow on the right',
          aspect: padded(2216, 756),
          inset: true,
          caption: 'Hovering a row shows the way in',
        },
        {
          type: 'point',
          title: 'Teams needed to see what was happening now and what was coming up.',
          body: ['My first try gave each time period its own column, but the columns got too narrow to hold anything useful.'],
        },
        {
          type: 'visual',
          src: `${D}timeline-columns.webp`,
          alt: 'Four narrow tables side by side, for 0–2 months, 2–6 months, 6–12 months and other opportunities',
          aspect: padded(4126, 878),
          inset: true,
          caption: 'First try: a column for each time period',
        },
        {
          type: 'point',
          title: 'So one table filters by time period instead.',
          body: ['A switch above the table moves between the next two months, two to six, six to twelve and everything else.'],
        },
        {
          type: 'visual',
          src: `${D}timeline-tabs.webp`,
          alt: 'One table with a switch above it for 0–2 months, 2–6 months, 6–12 months and other opportunities',
          aspect: padded(2216, 866),
          inset: true,
          caption: 'One table with a time period switch',
        },
        {
          type: 'point',
          title: 'Too many filters crowded the top of the page.',
          body: ['So they moved into a sidebar, and search got its own spot in the header.'],
        },
        {
          type: 'compare',
          aspect: '2880 / 1918',
          items: [
            {
              label: 'Before',
              src: `${D}home-first.webp`,
              alt: 'The first layout, with a search box and a row of filters above the table',
              caption: 'Before: a row of filters across the top',
            },
            {
              label: 'After',
              src: `${D}home.webp`,
              alt: 'The final layout, with filters in a sidebar and search in the header',
              caption: 'After: filters in a sidebar and search in the header',
            },
          ],
        },
        {
          type: 'point',
          title: 'When the filters match nothing, the page says so.',
          body: [
            'Instead of a blank table and empty charts, each one says that no initiatives match, and the table offers a button to clear the filters. The CAC dashboard works the same way.',
          ],
        },
        {
          type: 'visual',
          src: `${D}empty-bdc.webp`,
          alt: 'The BDC Initiatives dashboard with no matches: totals at zero, and the table and both charts saying no data was found, with a Clear filters button',
          aspect: padded(2880, 1796),
          inset: true,
          caption: 'No matches on the BDC Initiatives dashboard',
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
          title: 'Research shapes the solution, not just the design.',
          body: [
            'The interviews didn’t only change how the dashboard looks. They showed people needed drill-down and a timeline, and they turned up 22 data points the pipeline was missing.',
          ],
        },
        {
          type: 'point',
          title: 'Handoff is part of the design.',
          body: [
            'Writing the findings as user stories meant anyone could pick them up and build from them, without needing me in the room to explain.',
          ],
        },
        {
          type: 'point',
          title: 'Thank you!',
          body: [
            'A big thank you to Hadis, Rafsaan and Dave, the team I worked with on this, for all their support and guidance from the first interviews through to launch.',
          ],
        },
      ],
    },
  ],
}
