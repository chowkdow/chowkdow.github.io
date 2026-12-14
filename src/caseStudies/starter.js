// a starter case study for any project that doesn't have its own file yet:
// the project's title, its own box from the home page as the cover, and the
// same story shape as BDC - what it was, the problem, the challenges and the
// decisions they led to, what came of it - every line still to write marked
// `draft` (grey and in italics) and every picture a placeholder saying what
// goes there. Once a project has real words, it gets its own file (like
// bdc.js) and this stops being used for it
export function starterStudy(project) {
  return {
    slug: project.slug,
    title: project.title,
    facts: [
      { label: 'Timeline', value: ['To fill'] },
      { label: 'Role', value: ['To fill'] },
      { label: 'Team', value: ['To fill'] },
      { label: 'Skills', value: project.tags ?? ['To fill'] },
      // a live version of it, if there is one
      ...(project.url ? [{ label: 'Live', value: [{ text: 'See it live', href: project.url }] }] : []),
    ],
    cover: {
      Scene: project.Scene,
      image: project.image,
      video: project.video,
      alt: project.alt,
      fit: project.fit,
      background: project.background ?? '#f2f2f2',
    },
    sections: [
      {
        id: 'overview',
        label: 'Overview',
        heading: 'To write: what this is, in one sentence',
        blocks: [
          {
            type: 'text',
            draft: true,
            body: ['Two or three sentences of context: who it was for and where it sits.'],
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
        id: 'start',
        label: 'Starting point',
        heading: 'To write: the problem, as one sentence',
        blocks: [
          {
            type: 'text',
            draft: true,
            body: ['What it was like before, or why it needed doing.'],
          },
          { type: 'point', kicker: 'Problem statement', draft: true, title: 'How might we ... ?', body: [] },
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
        ],
      },
      {
        id: 'outcome',
        label: 'Outcome',
        heading: 'To write: what came of it, as one sentence',
        blocks: [
          { type: 'text', draft: true, body: ['Any numbers, feedback or results.'] },
          { type: 'visual', note: 'The finished piece, full size' },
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
}
