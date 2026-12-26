import { slugify } from "../utils/slugify";

// Page anchor for a job, e.g. "Educolor Press" -> "job-educolor-press".
export const jobId = ({ company }) => `job-${slugify(company)}`;

// Newest first. `field` picks the color in Experience.jsx.
// Optional: `site` (live website) and `project` (must match a name in
// constants/projects.js).
export const experiences = [
  {
    title: "CMS Developer",
    company: "Educolor Press",
    place: "Canada, remote",
    date: "July 2026 - Present",
    field: "cms",
    summary: "An online store for digital educational books, with product options, subscriptions and downloads.",
    points: [
      "Wrote a PHP product description system that gives each book its own layout",
      "Set up secure checkout and recurring billing",
      "Built custom page sections in HTML, CSS and JavaScript that are easier to maintain",
      "Added on-page SEO with meta tags and schema markup",
    ],
    tools: ["WordPress", "WooCommerce", "PHP", "WooPayments", "Authorize.Net", "Rank Math"],
    site: "https://educolorpress.com/",
  },
  {
    title: "CMS Developer",
    company: "Impossible Kids Foundation",
    place: "Canada, remote",
    date: "May 2026 - July 2026",
    field: "cms",
    summary: "A responsive nonprofit website, designed and built from concept to launch.",
    points: [
      "Connected the Zeffy donation platform",
      "Added contact paths for sponsors and partners",
      "Set up on-page SEO and link previews for social media",
    ],
    tools: ["WordPress", "Elementor Pro", "Zeffy", "Rank Math"],
    site: "https://impossiblekids.ca/",
    project: "Impossible Kids Foundation",
  },
  {
    title: "CMS Developer",
    company: "LearnEduColor",
    place: "Canada, remote",
    date: "March 2026 - May 2026",
    field: "cms",
    summary: "An online learning platform for children, with courses, quizzes and progress tracking in 4 themed Learning Zones.",
    points: [
      "Set up subscription plans, with secure payments through Stripe",
      "Built custom sections for the home page, dashboard and student portal",
      "Added on-page SEO across courses and pages",
    ],
    tools: ["WordPress", "Tutor LMS Pro", "Elementor", "Stripe", "Rank Math"],
    site: "https://learneducolor.com/",
    project: "LearnEduColor",
  },
  {
    title: "IoT / STEM Engineer Associate",
    company: "Cloudline Technologies Inc",
    place: "Philippines",
    date: "Oct 2025 - June 2026",
    field: "iot",
    summary: "IoT systems that connect edge devices to the cloud, and the company's website and store.",
    points: [
      "Helped deploy IoT solutions that send device data to the cloud in real time",
      "Developed and maintained the createlabz.io business website",
      "Customized the site with HTML, CSS and PHP",
    ],
    tools: ["IoT", "Edge devices", "Cloud platforms", "WordPress", "WooCommerce", "PHP"],
    site: "https://createlabz.io/",
    project: "Createlabz.io",
  },
  {
    title: "Full-Stack Developer",
    company: "Personal projects",
    place: "Desktop and web apps",
    date: "2023 - 2025",
    field: "fullstack",
    summary: "Apps I built to solve a real campus problem and to learn new tools.",
    points: [
      "Built a Lost and Found desktop app in Java and MySQL for the University of Mindanao, Matina campus",
      "Rebuilt it in C++ to compare speed and structure",
      "Built a web app in Laravel to learn routing and the MVC structure",
    ],
    tools: ["Java", "C++", "MySQL", "Laravel"],
    project: "Lost & Found System",
  },
  {
    title: "WordPress Developer",
    company: "C & L Physiotherapy Clinic",
    place: "Clinic website",
    date: "2021 - 2023",
    field: "cms",
    summary: "Built the clinic's website and looked after it until 2023.",
    points: [
      "Developed plugins for features the clinic needed",
      "Set up and maintained SSL certificates",
      "Handled updates, backups and security settings",
    ],
    tools: ["WordPress", "PHP", "Bluehost", "SSL"],
  },
  {
    title: "Super Reviewer Trainee",
    company: "Remotask",
    place: "Self-driving car data",
    date: "2019 - 2020",
    field: "data",
    summary: "Quality checks on the 3D LiDAR data used for self-driving car projects.",
    points: [
      "Reviewed 3D LiDAR annotations for accuracy",
      "Gave contributors feedback on how to improve",
      "Worked with annotation teams to find inconsistencies",
    ],
    tools: ["3D LiDAR", "Data annotation", "Quality review"],
  },
];
