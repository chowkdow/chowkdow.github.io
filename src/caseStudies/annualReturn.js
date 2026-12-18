// The Annual Return (Carta Wrapped) case study. Shaped like the references:
// the finished thing shown early, then the story told as challenges and the
// decisions they led to, visuals between every few lines, the numbers
// gathered at the end, and a short honest close. Anything still to make is
// a `visual` with a `note` saying what should go there (and no src yet).
// Lines still to write are `draft` (grey and in italics)
import RecapNames from './scenes/RecapNames.jsx'
import RouteLists from './scenes/RouteLists.jsx'
import StoryCards from './scenes/StoryCards.jsx'

// the warm glow behind the phone on the home page's preview card
const GLOW = [
  'radial-gradient(55% 42% at 42% 90%, #ff7a2e, rgba(255, 122, 46, 0) 100%)',
  'radial-gradient(38% 30% at 100% 88%, #fbe6b8, rgba(251, 230, 184, 0) 100%)',
  'linear-gradient(to bottom, #f6eeeb 0%, #f6dbd2 40%, #f8c1a4 72%, #f9c9a6 100%)',
].join(', ')

export default {
  slug: 'carta-wrapped',
  // (also its title on the home page)
  title: 'Taking The Annual Return from first idea to launch',
  facts: [
    { label: 'Timeline', value: ['Nov – Dec 2026'] },
    { label: 'Role', value: ['Design Technologist Intern'] },
    {
      label: 'Team',
      // the two of us who ran it (the people who helped most are named in
      // the overview instead)
      value: ['Product Design Lead', 'Design Technologist Intern'],
    },
    { label: 'Skills', value: ['Product launch', 'Motion', 'Story logic', 'Research'] },
  ],
  // words with a dashed underline and a tip saying what they are
  terms: {
    Evergreen: {
      tip: 'Carta’s internal tool for building working pages and apps with AI agents.',
      href: 'https://evergreen.carta.com/',
    },
  },
  // the phone loop from its box on the home page, on the same warm glow
  cover: {
    video: '/videos/annual-return-loop.webm',
    background: GLOW,
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'Year end usually means spreadsheets. This year it came with a story.',
      blocks: [
        {
          type: 'text',
          body: [
            'The Annual Return was a personal year in review for fund admin firms on Carta: up to nine short animated cards about a firm’s own year, played right inside Claude, landing in December as a little moment of delight in the year-end rush.',
          ],
        },
        {
          type: 'point',
          title: 'It started as a two-person project that pulled in a lot of help along the way.',
          body: [
            'Our product design lead and I ran it together over five weeks, with our VP of Design, a staff engineer and two product marketers shaping it most and more than 30 others pitching in.',
            'I shaped the visual direction with our lead, built the logic that picks each firm’s story, helped design the cards’ visuals and motion, tested real firms before launch and made the launch assets.',
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '~2,100', label: 'Firms with a story of their own' },
            { value: '42', label: 'Stories in the library' },
            { value: '1 in 5', label: 'First viewers new to the connector' },
          ],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'Nine cards about a firm’s year that only Carta could tell',
      blocks: [
        {
          type: 'text',
          body: [
            'Firms opened their story from an email, and it played as its own app inside Claude. Every card is built from numbers only Carta could see, like how many investors came back or how fast a firm got its financials out.',
          ],
        },
        {
          type: 'cards',
          layout: 'strip',
          views: [
            {
              label: 'Phone',
              aspect: '332 / 720',
              videos: [
                { src: '/case-studies/annual-return/card-01.mp4', alt: 'Card 01: The Annual Return 2026' },
                { src: '/case-studies/annual-return/card-02.mp4', alt: 'Card 02: a big number, 15 investors signed on' },
                { src: '/case-studies/annual-return/card-03.mp4', alt: 'Card 03: 11 investors backed you again' },
                { src: '/case-studies/annual-return/card-04.mp4', alt: 'Card 04: financials out 34 days ahead of most firms' },
                { src: '/case-studies/annual-return/card-05.mp4', alt: 'Card 05: guess how many companies Fund II invested in' },
                { src: '/case-studies/annual-return/card-06.mp4', alt: 'Card 06: your team welcomed a new way of working' },
                { src: '/case-studies/annual-return/card-07.mp4', alt: 'Card 07: a fortune ball for 2027' },
                { src: '/case-studies/annual-return/card-08.mp4', alt: 'Card 08: an incoming call from Henry Ward, CEO of Carta' },
                { src: '/case-studies/annual-return/card-09.mp4', alt: 'Card 09: here’s to everything we’ll build together next year' },
                { src: '/case-studies/annual-return/card-10.mp4', alt: 'The hidden game: closing open items on a grid until the board clears into a 0' },
              ],
            },
            {
              label: 'Desktop',
              aspect: '1152 / 720',
              videos: [
                { src: '/case-studies/annual-return/card-01-desktop.mp4', alt: 'Card 01: The Annual Return 2026' },
                { src: '/case-studies/annual-return/card-02-desktop.mp4', alt: 'Card 02: a big number, 15 investors signed on' },
                { src: '/case-studies/annual-return/card-03-desktop.mp4', alt: 'Card 03: 11 investors backed you again' },
                { src: '/case-studies/annual-return/card-04-desktop.mp4', alt: 'Card 04: financials out 34 days ahead of most firms' },
                { src: '/case-studies/annual-return/card-05-desktop.mp4', alt: 'Card 05: guess how many companies Fund II invested in' },
                { src: '/case-studies/annual-return/card-06-desktop.mp4', alt: 'Card 06: your team welcomed a new way of working' },
                { src: '/case-studies/annual-return/card-07-desktop.mp4', alt: 'Card 07: a fortune ball for 2027' },
                { src: '/case-studies/annual-return/card-08-desktop.mp4', alt: 'Card 08: an incoming call from Henry Ward, CEO of Carta' },
                { src: '/case-studies/annual-return/card-09-desktop.mp4', alt: 'Card 09: here’s to everything we’ll build together next year' },
                { src: '/case-studies/annual-return/card-10-desktop.mp4', alt: 'The hidden game: closing open items on a grid until the board clears into a 0' },
              ],
            },
          ],
          caption: 'All nine cards for one made-up firm, plus the hidden game behind the Carta logo. Scroll sideways to see them all.',
        },
      ],
    },
    {
      id: 'direction',
      label: 'Direction',
      heading: 'Fun can feel wrong in a finance product.',
      blocks: [
        {
          type: 'text',
          body: [
            'Year-end recaps like Spotify Wrapped got us inspired, so my first job was to see how others had done it. I collected 22 recaps and noted what worked and what could go wrong.',
          ],
        },
        {
          type: 'visual',
          Scene: RecapNames,
          aspect: 'auto',
          caption: 'The 22 recaps we looked at',
        },
        {
          type: 'point',
          title: 'Ranking returns could make some firms feel judged.',
          body: [
            'A loud recap works for music, but money is different. We met with Fund Admin’s managing director, a product manager and our change agents to hear what customers would want, and they told us firms wouldn’t want to be measured against each other, since at past year ends customers had asked for relief more than recognition.',
          ],
        },
        {
          type: 'point',
          title: 'We went calm instead of loud, with one rule: celebrate progress, not returns.',
          body: [
            'The story never ranks performance or plugs Carta, it just celebrates the firm, and our design leads pushed for more celebration and fewer tasks so the calm never turned dull.',
          ],
        },
      ],
    },
    {
      id: 'evergreen',
      label: 'How we worked',
      heading: 'We built our own tools in Evergreen to get the design done.',
      blocks: [
        {
          type: 'text',
          body: [
            'Evergreen let us build real tools instead of static mocks. Each time we hit a problem we built something to solve it, and that’s a big part of how we went from idea to launch in five weeks.',
          ],
        },
      ],
    },
    {
      id: 'route-machine',
      label: 'Route machine',
      heading: 'First we needed to know if every firm could even get a story.',
      blocks: [
        {
          type: 'text',
          body: [
            'Only 675 of about 2,000 firms had enough data for a full story, so before designing a single card we needed to know which stories we could tell and how many firms would get each one.',
          ],
        },
        {
          type: 'text',
          body: [
            'Four of the nine cards are the same for everyone, and one changes with how much the firm used Carta’s AI plugin. The other four pick a story from the firm’s year and are skipped when nothing true fits.',
          ],
        },
        {
          type: 'visual',
          wide: true,
          Scene: StoryCards,
          aspect: 'auto',
          caption: 'The nine cards in story order, and what decides each one',
        },
        {
          type: 'point',
          title: 'I built the route machine to test our story ideas against real firms.',
          body: [
            'We wrote a library of 42 stories, and each card goes down its list and takes the strongest one a firm qualifies for. Running it across 2,000 firms showed us who would see what.',
          ],
        },
        {
          type: 'visual',
          wide: true,
          Scene: RouteLists,
          aspect: 'auto',
          caption: 'The four cards that pick a story, with the share of firms that got each one',
        },
        {
          type: 'point',
          title: '176 firms still ended up with no story at all.',
          body: ['A firm with a quiet year didn’t match anything in some of the slots.'],
        },
        {
          type: 'point',
          title: 'I added fallback stories until only 2 firms were left out.',
          body: [
            'Each fallback is true for almost any firm while still being about that firm, and the logic even got a shout-out at launch.',
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '176 → 2', label: 'Firms with no story' },
            { value: '9', label: 'Cards per firm' },
          ],
        },
      ],
    },
    {
      id: 'cards',
      label: 'Orchestrator',
      heading: 'Then we needed one place to perfect the cards.',
      blocks: [
        {
          type: 'text',
          body: [
            'The cards are motion pieces, and about ten people were giving feedback at once, so we needed one place where everyone could see them move, try options and comment.',
          ],
        },
        {
          type: 'point',
          title: 'We built an orchestrator that held the whole story.',
          body: [
            'We could edit each card live and compare visuals side by side, and the app rebuilt straight from it, so the latest version was always the one that shipped. I did the motion and grid passes on six of the nine cards there, plus the progress bars.',
          ],
        },
        {
          type: 'visual',
          wide: true,
          video: '/case-studies/annual-return/card-builder.mp4',
          aspect: '1600 / 1054',
          frame: 'desktop',
          speed: 1.5,
          caption: 'Card 01’s builder, clicking through three of its 11 openings',
        },
        {
          type: 'point',
          title: 'We taught it brand’s motion from the start.',
          body: [
            'Instead of waiting on a brand review at the end, we gathered brand’s motion guidelines into a motion hub that every card drew on, so by the final check things were mostly good to go.',
          ],
        },
        {
          type: 'visual',
          wide: true,
          video: '/case-studies/annual-return/card-motion.mp4',
          alt: 'Card 01’s Motion tab: choosing how the words arrive, and the card replaying with the new motion',
          aspect: '1600 / 1108',
          frame: 'desktop',
          caption: 'Card 01’s Motion tab, trying a different way for the words to arrive',
        },
      ],
    },
    {
      id: 'stress-test',
      label: 'Stress test',
      heading: 'Real data broke what demo data hid.',
      blocks: [
        {
          type: 'text',
          body: [
            'Our demo data had tidy numbers, but real firms didn’t. Once we started QA, long numbers ran right off the screen and one card stretched from about 20 seconds to almost two minutes.',
          ],
        },
        {
          type: 'point',
          title: 'So I built a stress test and tweaked the visuals.',
          body: [
            'It showed the last frame of every story with big real-world numbers on phone and desktop, so it was easy to see what broke and fix it.',
          ],
        },
        {
          type: 'compare',
          aspect: '2000 / 961',
          items: [
            {
              label: 'Before',
              src: '/case-studies/annual-return/stress-before.webp',
              alt: 'Before: 200 investors as one column of dots running off the card',
              caption: 'Before: 200 investors ran off the card as one long column',
            },
            {
              label: 'After',
              src: '/case-studies/annual-return/stress-after.webp',
              alt: 'After: the same 200 investors wrapped into a grid that fits',
              caption: 'After: they wrap into a grid that fits',
            },
          ],
        },
      ],
    },
    {
      id: 'launch',
      label: 'Launch',
      heading: 'We launched it as its own app in Claude.',
      blocks: [
        {
          type: 'text',
          body: [
            'It went live for every customer on December 10, and since updates ship from Carta’s side, there was nothing to set up or rebuild.',
            'The next day an email went to the 745 firms already using the Carta connector, with a link that opened Claude with the prompt typed in. I designed its banner and wrote the prompt, and everyone else found it through LinkedIn, the login page and a pop-up in Carta.',
          ],
        },
        {
          // the four ways in, two by two, each shown whole on the grey
          type: 'pair',
          visuals: [
            {
              src: '/case-studies/annual-return/email-banner.webp',
              alt: 'The email banner: a pixel 2026 and a Dive in button',
              aspect: '3 / 2',
              inset: true,
              caption: 'The email banner',
            },
            {
              video: '/case-studies/annual-return/launch-video.mp4',
              alt: 'The launch video: a pixel 2026 builds on Carta’s dot grid',
              aspect: '3 / 2',
              inset: true,
              caption: 'The launch video on LinkedIn',
              link: 'https://www.linkedin.com/posts/carta--_you-made-this-year-count-go-beyond-the-spreadsheets-activity-7537213363043385344-7BTk',
            },
            {
              src: '/case-studies/annual-return/pendo-login.webp',
              alt: 'Carta’s login page with The Annual Return beside the sign-in form and an Open in Claude button',
              aspect: '3 / 2',
              inset: true,
              caption: 'On the login page',
            },
            {
              src: '/case-studies/annual-return/pendo-popup.webp',
              alt: 'A pop-up inside Carta: Your 2026 highlight reel just dropped, with Open in Claude',
              aspect: '3 / 2',
              inset: true,
              caption: 'As a pop-up inside Carta',
            },
          ],
        },
      ],
    },
    {
      id: 'impact',
      label: 'Impact',
      heading: '66 people looked back on their year in the first week.',
      blocks: [
        {
          type: 'stats',
          panel: true,
          items: [
            { value: '56', label: 'Firms watched their year' },
            { value: '5 in 6', label: 'Got at least one strong story' },
            { value: '49 of 66', label: 'Kept working in the connector afterwards' },
            { value: '13', label: 'Used the connector for the first time' },
          ],
        },
        {
          type: 'text',
          body: [
            'One in five of our largest customers watched, and 15 people without Fund Admin went looking for their year too. Some stories even sent people exploring: one person’s year celebrated capital returned, and 11 minutes later they were looking up their capital activity.',
          ],
        },
        {
          type: 'quotes',
          panel: true,
          items: [
            { quote: 'PS — I opened up our Annual Return on Carta today and it looks really great!! 🥳', who: 'A fund admin customer, in an email about something else entirely' },
            { quote: 'That was really sweet!! very thoughtful!', who: 'A finance leader, replying to the invite' },
            { quote: 'this was fun to see!', who: 'Calvin Ling, VP of Finance at Unusual Ventures, on LinkedIn' },
            { quote: 'This is awesome!', who: 'Vrushali Paunikar, Chief Product Officer at Carta' },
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
          title: 'I can build my own tools to help me design.',
          body: [
            'The route machine, the orchestrator and the stress test were tools we built ourselves in Evergreen when we needed them, and leaning into new tech changed how I got to design, not just what we shipped.',
          ],
        },
        {
          type: 'point',
          title: 'Real data is the real test.',
          body: [
            'Every card looked great with tidy demo numbers, and the edge cases only showed up once I played real firms’ stories, so next time I’ll bring real data in much earlier.',
          ],
        },
        {
          type: 'point',
          title: 'Thank you!',
          body: [
            'A huge thank you to Lauren for trusting me with so much of this project, as well as Rodrigo, Nicole, Scarlett and Brenna. And thank you to everyone across the teams who jumped in to make this happen!',
          ],
        },
      ],
    },
  ],
}
