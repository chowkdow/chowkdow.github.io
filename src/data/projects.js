// folders for the Folders view, in display order. `color` is the folder's
// front, `tab` its darker back and tab - both from the hero's meadow
// flower palette
export const folders = [
  { id: "product", name: "Product Design", color: "#d6e6c9", tab: "#b9d3a6" },
  { id: "motion", name: "Motion", color: "#f4d3dc", tab: "#e9b6c4" },
  { id: "research", name: "UX Research", color: "#f8e7a8", tab: "#eed37a" },
];

// each project's `folder` is one of the folder ids above. `featured` projects
// get the big cards in the Card view, in this order
export const projects = [
  {
    slug: "project-one",
    folder: "product",
    featured: true,
    title: "Presto",
    summary: "Discovery and booking app for piano lessons",
    year: "2026",
    role: "Designer",
    tags: ["Product Design", "Mobile"],
    coverColor: "#e5e5e5",
    coverVideo: "/videos/project-one.mp4",
    sections: [
      { heading: "Overview", body: "Describe the problem, goals, and context for this project." },
      { heading: "Process", body: "Walk through research, exploration, and key decisions." },
      { heading: "Outcome", body: "Summarize the result and what you learned." },
    ],
  },
  {
    slug: "project-placeholder",
    folder: "product",
    title: "Project Two",
    summary: "A short one-line description of this project.",
    year: "2025",
    role: "Designer",
    coverColor: "#dcdcdc",
    sections: [
      { heading: "Overview", body: "Describe the problem, goals, and context for this project." },
      { heading: "Process", body: "Walk through research, exploration, and key decisions." },
      { heading: "Outcome", body: "Summarize the result and what you learned." },
    ],
  },
  {
    slug: "project-two",
    folder: "motion",
    featured: true,
    title: "Hamming AI",
    summary: "Product animations, 150K+ views",
    year: "2025",
    role: "Designer",
    tags: ["Motion Design"],
    coverColor: "#dcdcdc",
    coverVideo: "/videos/project-two.mp4",
    sections: [
      { heading: "Overview", body: "Describe the problem, goals, and context for this project." },
      { heading: "Process", body: "Walk through research, exploration, and key decisions." },
      { heading: "Outcome", body: "Summarize the result and what you learned." },
    ],
  },
  {
    slug: "project-three",
    folder: "research",
    title: "BDC",
    summary: "Redesigning the BDC Initiative Dashboard",
    year: "2024",
    role: "Designer",
    tags: ["UX Research", "Dashboard Design"],
    coverColor: "#e0e0e0",
    coverImage: "/photos/project-three-cover.png",
    sections: [
      { heading: "Overview", body: "Describe the problem, goals, and context for this project." },
      { heading: "Process", body: "Walk through research, exploration, and key decisions." },
      { heading: "Outcome", body: "Summarize the result and what you learned." },
    ],
  },
];
