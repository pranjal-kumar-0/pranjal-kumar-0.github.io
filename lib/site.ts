export const SITE = {
  url: "https://pranjal-kumar-0.github.io",
  name: "Pranjal Kumar",
  title: "Pranjal Kumar's Portfolio",
  description: "Full-Stack Developer based in Vadodara, India.",
  author: "Pranjal Kumar",
  locale: "en_US",
  social: {
    github: "https://github.com/pranjal-kumar-0",
    linkedin: "https://www.linkedin.com/in/pranjal-kumar-780942308/",
  },
} as const;

export const sameAs = [SITE.social.github, SITE.social.linkedin];
