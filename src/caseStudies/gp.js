// the GP member dashboard case study (Carta): the finished page shown first,
// then the usage tracking. Visuals come from the coded rebuild and its clips
// (made-up data)
import GreenStripes from '../components/GreenStripes.jsx'

const D = '/case-studies/gp/'

export default {
  slug: 'gp',
  // (also its title on the home page)
  title: 'Making the GP member experience more useful',
  facts: [
    { label: 'Timeline', value: ['Sep – Oct 2026'] },
    { label: 'Role', value: ['Design Technologist Intern'] },
    { label: 'Team', value: ['Senior Product Manager', 'Senior Product Designer', 'Senior Software Engineer\u00a0I', 'Director of Design'] },
    { label: 'Skills', value: ['Frontend', 'QA', 'Usage tracking'] },
  ],
  // the same as its box on the home page: the dashboard's window over deep
  // green stripes with a slant of light through them
  cover: {
    image: '/photos/gp-dashboard-card.png',
    alt: 'The new GP member dashboard: total value, a quarterly value chart, and valuation changes, carry drivers and recent documents',
    shadow: true,
    Scene: GreenStripes,
    background: '#3a6850',
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'GP members open this page to see what they own across a firm.',
      blocks: [
        {
          type: 'text',
          body: [
            'The GP member dashboard is where a general partner checks their carry, capital and documents across all of a firm’s entities. In fall 2026 the team rebuilt it, and on November 2 every GP member got the new version.',
          ],
        },
        {
          type: 'point',
          title: 'I took the new designs into frontend code and helped fix bugs before launch.',
          body: [
            'For four weeks I built the designs in the frontend and fixed bugs as reviewed pull requests, working closely with an engineer on the GP entity team. I also set up the usage tracking for the new views.',
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '30+', label: 'Fixes shipped in four weeks' },
            { value: '~2,500', label: 'People using the dashboard' },
            { value: '61%', label: 'Of new users tried an interactive part' },
          ],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'One page that explains what a GP’s stake is worth and why',
      blocks: [
        {
          type: 'visual',
          wide: true,
          video: `${D}old-to-new.webm`,
          aspect: '16 / 9',
          inset: true,
          caption: 'The September page, then the new one',
        },
        {
          type: 'point',
          title: 'A Total value panel replaced four loose figures.',
          body: [
            'It leads with the total and the gain, with Commitment, Contributed, Distributed and NAV sitting underneath. For firms that have them, NAV opens up into capital, carry and B-1.',
          ],
        },
        {
          type: 'visual',
          video: `${D}total-value.webm`,
          aspect: '16 / 10',
          inset: true,
          caption: 'The Total value panel',
        },
        {
          type: 'point',
          title: 'A quarterly chart shows how value moved.',
          body: ['Stacked bars split each quarter by where the value came from, and a toggle restacks them by entity instead.'],
        },
        {
          type: 'visual',
          video: `${D}value-chart.webm`,
          aspect: '16 / 9',
          inset: true,
          caption: 'Hovering a quarter, then restacking by entity',
        },
        {
          type: 'point',
          title: 'Three new cards show what changed recently.',
          body: ['Valuation changes, Top 5 Carry Drivers and Recent documents each give a quick snapshot, and each one opens into a full list.'],
        },
        {
          type: 'visual',
          video: `${D}activity-cards.webm`,
          aspect: '16 / 9',
          inset: true,
          caption: 'The three activity cards',
        },
      ],
    },
    {
      id: 'tracking',
      label: 'Tracking',
      heading: 'I set up tracking so the team could see what people used.',
      blocks: [
        {
          type: 'text',
          body: [
            'Events fire when someone uses the chart, opens the summary help tooltips, downloads a document or clicks any View all. They went live on October 8.',
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '712', label: 'People hovered the value chart' },
            { value: '498', label: 'Opened the summary help tooltips' },
            { value: '~30%', label: 'More interactions per person after launch' },
          ],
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
          title: 'I learned to focus on smaller pull requests.',
          body: [
            'Keeping each one small kept it scoped, made it easier for engineers to review and lowered the risk, so my changes got reviewed and merged much faster.',
          ],
        },
        {
          type: 'point',
          title: 'A new feature only makes sense in the context of the page.',
          body: [
            'My local build often showed a new feature on its own on a blank white page, which hid a lot. The GP dashboard has a dark mode toggle, for example, but my local build had nothing like it, so I didn’t even think about dark mode until I had to go back and fix the bug.',
          ],
        },
        {
          type: 'point',
          title: 'Thank you!',
          body: [
            'A huge thank you to Mica, Cyrielle, Tammy and Greg, the team I worked with on this. They gave me so much help on my work and such clear direction along the way that the whole process felt super smooth.',
          ],
        },
      ],
    },
  ],
}
