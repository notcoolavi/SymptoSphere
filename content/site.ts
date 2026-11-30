/**
 * ALL the wording on the main pages lives here.
 * Change any text between the quote marks and save: the site updates.
 * (The long Terms and Disclaimer pages have their text in app/(site)/terms/page.tsx
 *  and app/(site)/disclaimer/page.tsx. The model-card page is in app/(site)/model/page.tsx.)
 */

export const site = {
  name: "SymptoSphere",
  tagline: "Symptom checker with photo scan",
  metaDescription:
    "Describe your symptoms or scan a photo, see possible conditions and simple home care tips. For education only, not medical advice.",
  emergencyNumber: "112",
  emergencyLabel: "Emergency 112",
  githubUrl: "https://github.com/404avinotfound/SymptoSphere",
  builtBy: "Built by 404avinotfound, B.Tech CSE.",
  theme: { toLight: "Switch to light mode", toDark: "Switch to dark mode" },
};

export const nav = {
  links: [
    { label: "Steps", href: "/#how" },
    { label: "What’s inside", href: "/#inside" },
    { label: "How it works", href: "/model" },
    { label: "Terms", href: "/terms" },
    { label: "Disclaimer", href: "/disclaimer" },
  ],
  cta: "Start a check",
};

export const hero = {
  pill: "Student project, not a medical service",
  title: "Feeling unwell? Start with a clearer picture.",
  lede: "Describe your symptoms or scan a photo. SymptoSphere shows what they may point to, simple home care tips and where to find a doctor. Free, with no account.",
  primaryButton: "Start a symptom check",
  secondaryButton: "See how it works",
  facts: ["Urgent warning checks", "Home care only, no medicine"], // a "conditions" count is added automatically
  demo: {
    label: "Example conversation",
    badge: "Example",
    user: "I have a fever and a sore throat, but no cough.",
    assistant: "I picked up fever and sore throat, and noted that you don’t have a cough. Anything else?",
    chips: [
      { text: "fever", on: true },
      { text: "sore throat", on: true },
      { text: "headache", on: false },
      { text: "chills", on: false },
      { text: "fatigue", on: false },
    ],
    resultLabel: "Closest match",
    resultName: "Strep Throat",
    resultPercent: 54,
  },
};

export const steps = {
  title: "Three steps, about a minute.",
  items: [
    { title: "Tell us how you feel", text: "Type it in your own words, or add a photo of what you can see. No medical vocabulary needed." },
    { title: "See what it could be", text: "The three closest matches, how confident the match is, and which of your symptoms lined up." },
    { title: "Know what to do next", text: "Simple home care tips, urgent warning signs, and hospitals or clinics near you." },
  ],
};

export const inside = {
  title: "Built to be clear, and careful.",
  sub: "Everything runs in the open: no hidden scoring, no medicine advice, and a warning whenever something looks urgent.",
  // `icon` is an SVG path. Leave it alone unless you know SVG.
  items: [
    { icon: "M4 6h16M4 12h10M4 18h14", title: "Plain-language input", text: "Write “my head is pounding and I keep throwing up, no fever” and the right symptoms are picked out, including the ones you don’t have." },
    { icon: "M3 7a2 2 0 0 1 2-2h2l1.5-2h7L17 5h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", title: "Photo scan", text: "Add a photo of a rash, swelling or red eyes. Only visible signs are listed, and they join your written symptoms." },
    { icon: "M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z", title: "Urgent warning detection", text: "Combinations such as chest pain with arm pain trigger a clear banner telling you to seek emergency care." },
    { icon: "M3 3v18h18M7 15l4-4 3 3 5-6", title: "Tested, and honest about it", text: "Scored on {testPatients} simulated patients, with a public model card that lists where it falls short." }, // {testPatients} is filled in automatically
    { icon: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", title: "Care near you", text: "Find nearby hospitals and clinics with distance, directions and a tap-to-call number when one is listed." },
  ],
};

export const notice = {
  title: "This is a student project, not a real health tool.",
  text: "It was built to learn and to demonstrate. Results can be wrong, nothing here is medical advice, and it must never replace a doctor. In an emergency, call 112 (India) or your local emergency number.",
  button: "Read the disclaimer",
};

export const cta = {
  title: "Ready when you are.",
  text: "You will review the terms, optionally set your age and sex, and then start the conversation.",
  button: "Start a symptom check",
};

export const footer = {
  about: "A student project built to explore symptom matching. It is not a medical service and must not be used for real health decisions.",
  productTitle: "Product",
  product: [
    { label: "Start a check", href: "/start" },
    { label: "How it works", href: "/#how" },
    { label: "What’s inside", href: "/#inside" },
    { label: "Model card and tests", href: "/model" },
  ],
  legalTitle: "Legal",
  legal: [
    { label: "Terms and conditions", href: "/terms" },
    { label: "Project disclaimer", href: "/disclaimer" },
  ],
  githubLabel: "Source on GitHub",
  emergencyLine: "In an emergency call 112 (India) or your local emergency number.",
};

export const start = {
  back: "Back to home",
  title: "Before you begin.",
  lede: "Two optional details help the match. One confirmation is required, because this is a learning project and not a medical service.",
  facts: [
    { bold: "Nothing is saved to an account.", text: "There is no sign-up. Your answers stay in this browser tab." },
    { bold: "Photos are optional.", text: "If you scan one, it is resized, stripped of location data and sent to an AI service. It is not stored by SymptoSphere." },
    { bold: "Location is optional.", text: "If you ask for nearby clinics, your coordinates go to our server and a public map service to find places. They are not stored." },
    { bold: "It can be wrong.", text: "Treat every result as a starting question for a real doctor, never as an answer." },
  ],
  form: {
    title: "Set up your check",
    hint: "This only adjusts how likely each condition is. You can change it later.",
    ageLabel: "Age group",
    sexLabel: "Sex",
    optional: "(optional)",
    agreePrefix: "I understand SymptoSphere is a",
    agreeBold: "student project for education only",
    agreeSuffix: ", not medical advice, and I accept the",
    termsLink: "Terms and conditions",
    and: "and",
    disclaimerLink: "Project disclaimer",
    button: "Begin symptom check",
    fine: "In an emergency call 112 now. Do not wait for a result.",
    ages: [["", "Prefer not to say"], ["child", "Under 13"], ["teen", "13 to 19"], ["adult", "20 to 64"], ["senior", "65 and over"]],
    sexes: [["", "Prefer not to say"], ["female", "Female"], ["male", "Male"]],
  },
};

export const chat = {
  emptyTitle: "How are you feeling today?",
  emptyText: "Describe it in your own words, or add a photo of what you can see.",
  starters: [
    "I have a fever and a sore throat, but no cough",
    "A headache since this morning and I feel sick",
    "An itchy red rash on my arm",
  ],
  note: "For education only. Not medical advice. In an emergency call 112.",
};
