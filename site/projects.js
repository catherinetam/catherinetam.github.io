// Edit a project below, or add another entry to update the gallery and walkthrough together.
const projects = [
  {
    id: "record-your-day",
    name: "Record Your Day",
    type: "Photo journaling web app",
    categories: ["Web development"],
    status: "In progress",
    description: "A photo journal in development. The planned flow lets you capture a moment, preview it, decide whether to keep it, and revisit saved photos in a calendar recap.",
    tags: ["Next.js", "React", "TypeScript"],
    cover: { image: "assets/coast.webp", caption: "Coastal walk" },
    caseStudy: [
      {
        title: "What I’m building",
        text: "I started with the capture interaction and preview components. The planned flow lets users confirm a photo or retake it before saving. Saved moments will appear by day in a calendar recap."
      },
      {
        title: "What’s next",
        text: "The next milestone is to connect capture and review to storage and use saved dates to power the calendar. The illustrations show the intended experience."
      }
    ],
    walkthrough: {
      problem: {
        title: "An easy way to remember the everyday",
        text: "Photos of ordinary moments can get buried in a camera roll. I wanted a quick way to save a moment on purpose and find it again by date."
      },
      approach: {
        title: "Review each moment before saving",
        text: "The planned flow starts with one capture button. Preview the photo and choose to keep it or retake it. Open the calendar later to revisit the photos saved for a day.",
        flow: ["Capture", "Preview", "Confirm", "Calendar recap"]
      },
      technologies: {
        title: "A web app with photo storage planned",
        text: "The current app uses Next.js, React and TypeScript for the interface and capture interaction. Supabase is planned for photo storage and date-based retrieval.",
        tags: ["Next.js", "React", "TypeScript", "Supabase (planned)"]
      },
      outcome: {
        title: "Capture interaction started",
        text: "The capture interaction and preview components are in development. The next milestone is to connect review and confirmation to persistent photo storage, then use saved dates to build the calendar recap."
      }
    }
  }
];
