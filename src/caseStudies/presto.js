// the Presto case study: the app first, then where it started (lessons
// interrupted by booking calls), the research, the principles that came out
// of it and the challenges that shaped the design. Visuals come from
// the design files
import SoftBlocks from '../components/SoftBlocks.jsx'

const D = '/case-studies/presto/'

// the grey box for a picture w by h: the picture shown whole with the same
// gap on all four sides (6% of the box's width, as in the other case studies)
const padded = (w, h) => `${w} / ${Math.round(0.88 * h + 0.12 * w)}`

// a phone screen in a pair, shown whole in its grey box
const phone = (name, alt, caption) => ({ src: `${D}${name}.webp`, alt, caption, aspect: '4 / 5', inset: true })

export default {
  slug: 'presto',
  // (also its title on the home page)
  title: 'Presto, a discovery and booking app for piano lessons',
  facts: [
    { label: 'Timeline', value: ['Dec 2025 – Jan 2026'] },
    { label: 'Role', value: ['Product Designer'] },
    { label: 'Team', value: ['Just me'] },
    { label: 'Skills', value: ['Prototyping', 'Branding', 'Visual design'] },
  ],
  // the same two screens and soft room of light as its box on the home page
  cover: {
    Scene: SoftBlocks,
    image: '/photos/presto-screens.png',
    alt: 'Two Presto screens on phones: the splash with the app’s calendar icon, and the sign up with a grand piano on a keyboard path',
    background: '#e6def3',
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'My piano lessons kept getting interrupted by booking calls.',
      blocks: [
        {
          type: 'text',
          body: [
            'I’ve taken piano lessons from the same teacher since I was five, and our lessons would regularly stop so she could answer a parent calling to book. Every booking took a round of messages and calls, and I wondered if there was a better way.',
          ],
        },
        {
          type: 'point',
          title: 'I designed an app for parents to find my teacher and book lessons themselves.',
          body: [
            'Presto lets families discover my teacher, see her credentials and pricing, and book a lesson directly. I took it on my own, from talking to her and her families through to the brand and the final screens.',
          ],
        },
      ],
    },
    {
      id: 'solution',
      label: 'Solution',
      heading: 'Everything a parent needs before booking, in one place',
      blocks: [
        {
          type: 'text',
          body: [
            'The home screen shows upcoming lessons and the teacher, and her page answers the questions parents used to message about, with tabs for her background, her pricing and her schedule.',
          ],
        },
        {
          type: 'pair',
          visuals: [
            phone('home', 'The Presto home screen: a greeting, a Book a lesson banner, upcoming lessons and the piano instructor', 'Home'),
            phone('about', 'The teacher’s About tab: her background, experience and training', 'About'),
            phone('pricing', 'The teacher’s Pricing tab: 30, 45 and 60 minute lessons with what each suits', 'Pricing'),
            phone('schedule', 'The teacher’s Schedule tab: a week of dates and the open time slots', 'Schedule'),
          ],
        },
        {
          type: 'pair',
          visuals: [phone('home-empty', 'The Presto home screen with no lessons yet: a calendar illustration and a note that upcoming lessons will appear here', 'Home, before any lessons are booked')],
        },
      ],
    },
    {
      id: 'research',
      label: 'Research',
      heading: 'Booking ran entirely on messages and phone calls.',
      blocks: [
        {
          type: 'text',
          body: [
            'I talked to my teacher, then to other parents and students. Booking meant answering the same questions and a long back and forth every time, and she tracked every session by hand.',
          ],
        },
        {
          type: 'visual',
          src: `${D}affinity.webp`,
          alt: 'An affinity map with five themes: scheduling friction, trust and evaluation, repetitive communication, parent experience and tool adoption barriers',
          aspect: padded(2000, 2152),
          inset: true,
          caption: 'What I heard from my teacher, parents and students',
        },
        {
          type: 'point',
          title: 'How might we let parents discover and book with my teacher without the back and forth?',
          body: [],
        },
        {
          type: 'point',
          title: 'Her families already live in WeChat.',
          body: [
            'WeChat is where her clients find her and talk to her, and many wouldn’t want to download a separate app, so the design had to feel at home there. That led me to WeChat mini programs, small apps that run inside WeChat without a download, and to the conventions WeChat sets for them.',
          ],
        },
        {
          type: 'visual',
          src: `${D}wechat.webp`,
          alt: 'WeChat mini program design conventions: light and focused, simple navigation with 2 to 4 tabs, reduce input, and design for infrequent users',
          aspect: padded(2400, 572),
          inset: true,
          light: true,
          caption: 'WeChat’s conventions for mini programs',
        },
        {
          type: 'columns',
          items: [
            { title: 'Culturally familiar', body: 'Design with WeChat conventions and the patterns of Chinese apps.' },
            { title: 'Trust first', body: 'Parents are investing time, money and their child’s growth, so build confidence before asking for a booking.' },
            { title: 'Reduce manual work', body: 'Every screen should replace something that takes a message or a phone call today.' },
          ],
        },
      ],
    },
    {
      id: 'features',
      label: 'Features',
      heading: 'What should the app include?',
      blocks: [
        {
          type: 'point',
          title: 'Discovery and booking came first.',
          body: [
            'The biggest pain points were finding out about my teacher and booking a time with her. If parents could get those answers and book on their own, it would take the friction away for both sides, so I mapped each pain point to what people needed and the feature that would meet it.',
          ],
        },
        {
          type: 'visual',
          src: `${D}needs.webp`,
          alt: 'Pain points mapped to user needs and features: an info screen and pricing screen, a schedule screen with a date picker and time slots, and a home screen with upcoming appointments',
          aspect: padded(2000, 1442),
          inset: true,
          caption: 'From pain points to features',
        },
        {
          type: 'point',
          title: 'Wireframes settled the structure first.',
          body: [
            'I laid out the core screens in low fidelity before any visual design. Following WeChat’s simple navigation, I brought the teacher’s background, pricing and schedule together as three tabs on one page, so parents could learn about her and book without ever leaving it.',
          ],
        },
        {
          type: 'visual',
          src: `${D}wireframes.webp`,
          alt: 'Wireframes of the eight core screens: splash, welcome, sign up, log in, home, and the teacher’s About, Pricing and Schedule tabs',
          aspect: padded(2000, 1896),
          inset: true,
          caption: 'Wireframes of the core screens',
        },
      ],
    },
    {
      id: 'audience',
      label: 'Audience',
      heading: 'How do I design for a specific audience?',
      blocks: [
        {
          type: 'point',
          title: 'Trust comes from feeling familiar.',
          body: [
            'Most of my teacher’s families are immigrants from China and are used to the apps there, so a strong visual design that looked familiar to them would help build trust.',
          ],
        },
        {
          type: 'point',
          title: 'So I followed the look of Chinese apps.',
          body: [
            'They tend to pack more onto each screen and use bolder, more vibrant colour than the apps most designers here are used to, with cards, gradients and tabs along the top.',
          ],
        },
        {
          type: 'visual',
          src: `${D}patterns.webp`,
          alt: 'Three popular Chinese apps annotated: bold saturated colour, dense information, card-based layouts, gradient cards, scrollable tab bars and a warm, energetic tone',
          aspect: padded(2400, 1119),
          inset: true,
          caption: 'Patterns from popular Chinese apps',
        },
        {
          type: 'point',
          title: 'The brand is a rich purple, playful but professional.',
          body: [
            'I tried blue and red first, but blue felt clean and trustworthy yet too corporate, and red felt energetic but too intense for booking a child’s lessons. Purple sat between them, and gradients across the cards and the logo bring in the bolder colour that families know from the apps they already use.',
          ],
        },
        {
          type: 'visual',
          src: `${D}brand.webp`,
          alt: 'The blue and red iterations, then the final purple brand: primary and secondary colours, neutrals, a type scale and the calendar logo with the Presto wordmark',
          aspect: padded(1024, 958),
          inset: true,
          light: true,
          caption: 'From the blue and red iterations to the final brand',
        },
        {
          type: 'pair',
          visuals: [
            phone('splash', 'The splash screen: the Presto calendar icon on a soft purple gradient', 'Splash'),
            phone('welcome', 'The welcome screen: Welcome to Presto, with a grand piano on a path of keys', 'Welcome'),
            phone('sign-up', 'The sign up screen: name, email and password, with Google, Apple and Facebook sign in', 'Sign up'),
            phone('log-in', 'The log in screen: email and password, remember me, and Google, Apple and Facebook sign in', 'Log in'),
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
          title: 'Good design depends on who it’s for.',
          body: [
            'I came in with the clean, sparse look most apps here share, but my teacher’s families are used to the denser, bolder apps from China. Designing for them meant setting my own taste aside and learning what feels familiar and trustworthy to someone else.',
          ],
        },
        {
          type: 'point',
          title: 'Where an app lives shapes it too.',
          body: [
            'Building for WeChat mini programs meant working within their conventions, from just a few simple tabs to keeping typing to a minimum. Knowing how people would open the app changed what I designed as much as knowing who they were.',
          ],
        },
        {
          type: 'point',
          title: 'Thank you!',
          body: ['A big thank you to my piano teacher and the parents who shared their feedback and helped shape Presto.'],
        },
      ],
    },
  ],
}
