// the Hamming case study: what Hamming is and the launch videos I made for
// it, one section per launch (Red Team first, the strongest, then the YC
// launch that came before it, then the opening of a monitoring launch that
// never shipped), each its video with any graphics that went out with it,
// then what I learned

export default {
  slug: 'hamming',
  // (also its title on the home page)
  title: 'Animating Hamming’s product launches to 100K+ views',
  facts: [
    { label: 'Timeline', value: ['Jan – Apr 2026'] },
    { label: 'Role', value: ['Design Engineer Intern'] },
    { label: 'Team', value: ['Founding Advisor', 'Design Engineer Intern'] },
    { label: 'Skills', value: ['Motion design', 'After Effects'] },
  ],
  // the same logo loop as its box on the home page
  cover: {
    video: '/videos/hamming-loop-2.mp4',
    background: 'linear-gradient(to bottom, #010304 50%, #ecf4fe 50%)',
  },
  sections: [
    {
      id: 'overview',
      label: 'Overview',
      heading: 'Hamming tests AI voice agents before they reach customers.',
      blocks: [
        {
          type: 'text',
          body: [
            'Hamming is a QA platform for voice agents. It runs large-scale tests and monitors calls automatically, so teams catch failures before their agents go live. Every new feature needed launch content that made people want to try it.',
          ],
        },
        {
          type: 'point',
          title: 'I made the launch videos for new features.',
          body: [
            'I worked with the founding advisor and the engineering team to understand each update, then turned it into polished motion graphics in After Effects for public release.',
          ],
        },
        {
          type: 'stats',
          items: [
            { value: '100K+', label: 'Views across platforms' },
            { value: '50+', label: 'Client meetings booked after the launches' },
          ],
        },
      ],
    },
    {
      id: 'red',
      label: 'Red Team',
      heading: 'Red Team finds security gaps with simulated attack calls.',
      blocks: [
        {
          type: 'text',
          body: [
            'Hamming Red Team helps teams find security vulnerabilities in their voice agents by calling them the way an attacker would.',
          ],
        },
        {
          type: 'visual',
          video: '/case-studies/hamming/red-team.mp4',
          aspect: '16 / 9',
          // (the launch post on LinkedIn)
          link: 'https://www.linkedin.com/posts/sumanyusharma_hamming-ai-yc-s24-launched-red-team-automated-activity-7454561249985609728-y2kV',
          caption: 'The Red Team launch video',
        },
        {
          type: 'pair',
          visuals: [
            {
              src: '/case-studies/hamming/red-problem.webp',
              alt: 'A red announcement graphic asking “Is your voice agent secure?”, with attack calls flagged as social engineering, prompt injection and data extraction',
              aspect: '971 / 599',
              caption: 'The problem',
            },
            {
              src: '/case-studies/hamming/red-solution.webp',
              alt: 'A blue announcement graphic introducing Hamming Red Teaming, “Break your agents before bad actors do”, beside the attack surface scan',
              aspect: '971 / 599',
              caption: 'The answer',
            },
          ],
        },
      ],
    },
    {
      id: 'yc',
      label: 'YC Launch',
      heading: 'The YC launch introduced Hamming.',
      blocks: [
        {
          type: 'text',
          body: [
            'The video for Hamming’s Y Combinator launch had to explain the whole platform in a few seconds: automated testing and monitoring for voice agents, so teams find failures before their customers do.',
          ],
        },
        {
          type: 'visual',
          video: '/case-studies/hamming/yc-launch.mp4',
          aspect: '16 / 9',
          // (the launch post on LinkedIn)
          link: 'https://www.linkedin.com/posts/sumanyusharma_hamming-aiy-combinator-s24-is-the-first-activity-7435732613065121792-8UP9',
          caption: 'The YC launch video',
        },
      ],
    },
    {
      id: 'monitoring',
      label: 'Monitoring',
      heading: 'Monitoring watches voice agents once they’re live.',
      blocks: [
        {
          type: 'text',
          body: [
            'I also made a launch video for Monitoring, which Hamming didn’t end up releasing. This is its opening.',
          ],
        },
        {
          type: 'visual',
          video: '/case-studies/hamming/monitoring.mp4',
          aspect: '16 / 9',
          caption: 'The opening of the Monitoring video',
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
          title: 'Make your own opportunities.',
          body: [
            'Making launch videos wasn’t part of my role at first. I showed the team an idea for an animated logo, the one at the top of this page, and it grew into making their launches. I taught myself After Effects along the way, entirely from tutorials, and none of it would have happened if I’d waited to be asked.',
          ],
        },
        {
          type: 'point',
          title: 'Thank you!',
          body: [
            'A big thank you to Dora for trusting me to carry these launches, and to Kevin for walking me through each product so I could show it well.',
          ],
        },
      ],
    },
  ],
}
