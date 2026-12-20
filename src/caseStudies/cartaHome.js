// the Carta Home skill directory case study: the shipped directory first,
// then where it started, search built on simulated tests and discovery by
// role. Visuals come from the
// prototypes and the real Dec 11 build (made-up firm). Lines still to write
// are `draft` (grey and in italics)
import RoleIdeas from './scenes/RoleIdeas.jsx'

const D = '/case-studies/carta-home/'

export default {
  slug: 'carta-home',
  // (also its title on the home page)
  title: 'Redesigning the Carta Home skills directory',
  facts: [
    { label: 'Timeline', value: ['Nov 2026'] },
    { label: 'Role', value: ['Design Technologist Intern'] },
    { label: 'Team', value: ['Product Design Lead', 'Design Technologist Intern'] },
    { label: 'Skills', value: ['Prototyping', 'Information architecture', 'AI product design'] },
  ],
  // the same chat box loop as its box on the home page
  cover: {
    video: '/videos/carta-home-loop.mp4',
    fit: 'contain',
    background: '#f2f3ec',
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'Carta Home shows each firm what Carta can do in Claude.',
      blocks: [
        {
          type: 'text',
          body: [
            'Carta Home is the home page Claude builds for each firm in Carta’s Investors plugin. Its Skill directory lists everything Carta’s skills can do, and each skill comes with a few example prompts that people can copy straight into Claude.',
          ],
        },
        {
          type: 'point',
          title: 'I redesigned the directory and shipped its code through four releases.',
          body: [
            'I worked with the product design lead who owned Carta Home, and with Claude coding agents on real code and clickable prototypes.',
          ],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'Find a skill by your role, by search or by topic.',
      blocks: [
        {
          type: 'text',
          body: [
            'Role chips sit at the top of the directory, and picking one shows that role’s top picks followed by only the skills that matter to it. Search still covers every skill, and the topic cards sit in two columns that open up with View more.',
          ],
        },
        {
          type: 'visual',
          wide: true,
          video: `${D}role-chips.mp4`,
          aspect: '1600 / 1056',
          border: true,
          caption: 'Picking a role shows its top picks, and clicking a prompt copies it to paste into Claude',
        },
      ],
    },
    {
      id: 'start',
      label: 'Starting point',
      heading: 'The old directory showed everything at once.',
      blocks: [
        {
          type: 'text',
          body: [
            'It was one long wall of category cards with every skill and prompt listed out. In early November it loaded for 77 customer users at 53 firms over two weeks, and most prompt copies came from Carta’s own staff.',
          ],
        },
        {
          type: 'visual',
          video: `${D}before.mp4`,
          aspect: '1600 / 950',
          border: true,
          caption: 'Before: 21 skills and 32 prompts in one long wall',
        },
      ],
    },
    {
      id: 'search',
      label: 'Search',
      heading: 'I ran simulated searches to test the logic.',
      blocks: [
        {
          type: 'text',
          body: [
            'Search was a brand new feature, so there was no real usage to learn from. I ran simulated searches against the real search rules to see how the logic held up and what people would get back, starting with 40 and working up to about 230.',
          ],
        },
        {
          type: 'point',
          title: 'I cut the outcomes down to three states.',
          body: [
            'There’s a match, a close match and an empty state. When a search comes up empty, it most likely means Claude can do it, we just don’t have a skill for it yet.',
          ],
        },
        {
          type: 'visual',
          video: `${D}search-match.mp4`,
          aspect: '1600 / 662',
          border: true,
          caption: 'A match: “schedule” finds Form ADV, tagged Best match',
        },
        {
          type: 'visual',
          video: `${D}search-close.mp4`,
          aspect: '1600 / 662',
          border: true,
          caption: 'A close match: nothing matches “distribution” exactly, so it shows skills that can help',
        },
        {
          type: 'visual',
          video: `${D}search-empty.mp4`,
          aspect: '1600 / 662',
          border: true,
          caption: 'Empty, with Did you mean for a typo like “co-invester”',
        },
      ],
    },
    {
      id: 'roles',
      label: 'Roles',
      heading: 'People wanted to start from their job.',
      blocks: [
        {
          type: 'text',
          body: [
            'In a design review, the feedback was that the directory should be built around jobs, not product areas. So I explored four ways to discover skills by role: a fill-in sentence, role chips, starter packs and a two-question match.',
          ],
        },
        {
          type: 'pair',
          visuals: [
            { Scene: RoleIdeas, props: { idea: 'sentence' }, aspect: '3 / 2', caption: 'A fill-in sentence' },
            { Scene: RoleIdeas, props: { idea: 'chips' }, aspect: '3 / 2', caption: 'Role chips' },
            { Scene: RoleIdeas, props: { idea: 'packs' }, aspect: '3 / 2', caption: 'Starter packs' },
            { Scene: RoleIdeas, props: { idea: 'match' }, aspect: '3 / 2', caption: 'A two-question match' },
          ],
        },
        {
          type: 'point',
          title: 'Chips for Carta’s six firm roles.',
          body: [
            'Carta already labels every user with one of these roles, so the page could pick the right one for them later, and chips put every option out at once.',
          ],
        },
        {
          type: 'visual',
          src: `${D}role-chips-row.webp`,
          alt: 'The role chips: Popular for Everyone, General partner, Deal team, IR / Fundraising, Valuations, Legal / Compliance and Fund finance',
          aspect: '16 / 5',
          inset: true,
          light: true,
          caption: 'The role chips, with Fund finance picked',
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
          title: 'When there’s no data, make some.',
          body: [
            'Search wasn’t even a feature yet, so there was nothing real to test against. Running simulated searches let me check whether the states we designed were good enough.',
          ],
        },
        {
          type: 'point',
          title: 'Thank you!',
          body: [
            'A big thank you to Lauren and the design team for their guiding feedback in every review, especially as we debated how AI should fit in and how people should discover skills.',
          ],
        },
      ],
    },
  ],
}
