import lex from "../assets/galleries/lex";
import shop from "../assets/galleries/shop";
import learn from "../assets/galleries/learn";
import ikf from "../assets/galleries/ikf";
import world from "../assets/galleries/world";
import labz from "../assets/galleries/labz";
import paw from "../assets/galleries/paw";
import pautang from "../assets/galleries/pautang";
import lost from "../assets/galleries/lost";
import catwaste from "../assets/galleries/catwaste";
import roadwatch from "../assets/galleries/roadwatch";
import robot from "../assets/galleries/robot";
import { qrOrderingGallery } from "../assets/qr-ordering";
import { wpLeadsGallery } from "../assets/wp-leads-gallery";
import { slugify } from "../utils/slugify";

// Page anchor for a project, e.g. "WP Leads" -> "project-wp-leads".
export const projectId = ({ name }) => `project-${slugify(name)}`;

// Order matters: strongest work first. Every project needs a `gallery`.
// Leave codeUrl / liveUrl / articleUrl out when there is no real link.
export const projects = [
  {
    name: "QR Ordering for Restaurants",
    type: "Full-stack web app",
    summary:
      "Guests scan a code on the table, then order and pay from their own phone. The cashier, the kitchen and the owner each get their own screen.",
    highlights: [
      "Guests order in the phone browser, with nothing to install",
      "GCash or cash payments, confirmed by the cashier on a live table map",
      "Kitchen tickets with notes, add-ons and timers",
      "Sales reports, menu editing, staff accounts and printable table cards",
      "Runs online, or as a Windows program on the restaurant's own computer",
    ],
    tags: ["Next.js", "React", "TypeScript", "SQLite", "Postgres (Supabase)", "Vercel"],
    gallery: qrOrderingGallery,
    // The repository is private. Once it is public, add:
    // codeUrl: "https://github.com/alex143061/QR-ordering-app",
    liveUrl: "https://hungry-buffalo.vercel.app",
  },
  {
    name: "WP Leads",
    type: "Full-stack web app",
    summary: "A private dashboard that collects WordPress job leads from job boards and tracks each one from new to applied.",
    highlights: [
      "Collects leads automatically from RSS feeds with Google Apps Script",
      "Tracks each lead as new, reviewing, applied or archived",
      "Search by title, company or place, with notes on every lead",
      "Stores everything in Google Sheets",
      "Custom session-based sign-in, and a layout that works on phones",
    ],
    tags: ["Next.js", "React", "TypeScript", "Google Sheets", "Google Apps Script"],
    gallery: wpLeadsGallery,
    liveUrl: "https://alex-wp-leads.vercel.app/",
  },
  {
    name: "Lex Karaoke",
    type: "Full-stack web app",
    summary: "A karaoke app for the living room. The TV shows the stage, and guests add songs from their own phones.",
    highlights: [
      "Guests join by scanning a QR code, with nothing to install",
      "Song search through YouTube",
      "One shared queue, stored in Supabase and shown on the big screen",
      "Phones can start, stop and skip songs",
      "Host PIN to open a room, and one button to end it",
    ],
    tags: ["Next.js", "React", "TypeScript", "Supabase", "Tailwind CSS"],
    gallery: lex,
    liveUrl: "https://lex-karaoke.vercel.app/",
  },
  {
    name: "ROADWATCH",
    type: "IoT device",
    summary: "A portable road inspection device. One press of a button photographs the damage and records where it is.",
    highlights: [
      "ESP32-CAM, GPS module and capture button, wired and programmed by me",
      "Saves each photo to Google Drive, and its position to a Google Sheet with a map link",
      "The board serves its own control page with live video, so no laptop is needed",
      "Cammy, my Android app, shows the live camera and GPS on a phone",
      "No server to pay for: a Wi-Fi hotspot and a free Google account are enough",
    ],
    tags: ["ESP32-CAM", "C++", "Arduino", "GPS", "Google Apps Script", "Google Sheets", "Android"],
    gallery: roadwatch,
    articleUrl: "/blog/roadwatch",
  },
  {
    name: "Cat Waste Detection System",
    type: "Computer vision and IoT",
    summary: "A self-cleaning litter box. A camera spots cat waste with a YOLO model I trained, and a motor cleans it up.",
    highlights: [
      "Custom YOLO model, trained in Google Colab and run on a Raspberry Pi",
      "Ultrasonic sensor checks that the cat has left before cleaning starts",
      "Motor with limit switches at both ends, so it knows where to stop",
      "Load cell weighs the litter box and sends the result to a PHP server",
    ],
    tags: ["Python", "YOLO", "OpenCV", "Raspberry Pi", "Google Colab", "PHP"],
    gallery: catwaste,
  },
  {
    name: "Headless E-commerce Store",
    type: "Full-stack web app",
    summary: "An online store with a Next.js front end, and products and content managed in WordPress.",
    highlights: [
      "Product data fetched through WPGraphQL",
      "WooCommerce catalog with custom fields",
      "Product pages, a slide-in cart and Stripe checkout",
      "Deployed on Vercel",
    ],
    tags: ["Next.js", "WordPress", "WooCommerce", "WPGraphQL", "ACF"],
    gallery: shop,
    liveUrl: "https://alexandermaiso-ecommerce-app.vercel.app/",
  },
  {
    name: "LearnEduColor",
    type: "Client website",
    summary: "An online learning platform for kids, with courses and student dashboards.",
    highlights: [
      "Customized Tutor LMS Pro course flow",
      "Course catalog with filters by category, tag and level",
      "Sign-in portal and student dashboards",
      "Responsive on desktop, tablet and mobile",
    ],
    tags: ["WordPress", "Tutor LMS Pro", "Elementor Pro", "Custom code"],
    gallery: learn,
    liveUrl: "https://learneducolor.com/",
  },
  {
    name: "Impossible Kids Foundation",
    type: "Client website",
    summary: "A 15-page nonprofit website for programs, events, sponsorships and donations.",
    highlights: [
      "Built from scratch from the client's mockups",
      "Pages for sponsors, events and club memberships",
      "Custom JavaScript and CSS on top of Elementor Pro",
      "Responsive across devices",
    ],
    tags: ["WordPress", "Elementor Pro", "JavaScript", "CSS"],
    gallery: ikf,
    liveUrl: "https://impossiblekids.ca/",
  },
  {
    name: "EducolorWorld",
    type: "Client website",
    summary: "An 11-page website that leads visitors to the client's learning platform and book store.",
    highlights: [
      "Modernized from the client's mockups",
      "Main gateway to learneducolor.com and educolorpress.com",
      "Pages for parents, educators and the creative studio",
      "Custom PHP, JavaScript and CSS",
    ],
    tags: ["WordPress", "Elementor Pro", "PHP", "JavaScript"],
    gallery: world,
    liveUrl: "https://educolorworld.com/",
  },
  {
    name: "Createlabz.io",
    type: "Client website",
    summary: "A website and online store for a company that sells IoT hardware and solutions.",
    highlights: [
      "WooCommerce store with products by category",
      "Solutions pages for each industry, and an article hub",
      "Theme customized with PHP, JavaScript and CSS",
      "Responsive across devices",
    ],
    tags: ["WordPress", "WooCommerce", "Elementor", "PHP"],
    gallery: labz,
    liveUrl: "https://createlabz.io/",
  },
  {
    name: "PawLitrax™",
    type: "Mobile app and IoT",
    summary: "A capstone project that monitors a cat's litter box and cleans it with an automated machine.",
    highlights: [
      "Computer vision checks the litter level",
      "Flutter app for real-time monitoring",
      "PHP and MySQL back end connected to the hardware",
    ],
    tags: ["Flutter", "PHP", "MySQL", "IoT", "Computer vision"],
    gallery: paw,
    codeUrl: "https://github.com/alex143061/cat-litter-mobile-app-thesis",
  },
  {
    name: "Pautang Gadget System",
    type: "Desktop app",
    summary: "A lending management system for gadget loans, built for a real client.",
    highlights: [
      "Tracks loan status and monthly payments",
      "Admin dashboard for borrowers and approvals",
      "User registration",
    ],
    tags: ["VB.NET", "MySQL", "WampServer"],
    gallery: pautang,
    codeUrl: "https://github.com/alex143061/Pautang-Gadget-System-",
  },
  {
    name: "Lost & Found System",
    type: "Desktop app",
    summary: "A campus app for the University of Mindanao, Matina, to report, search and claim lost items.",
    highlights: [
      "Sign-in for students and staff",
      "Admin panel for managing items",
      "Graphical interface built in C++",
    ],
    tags: ["C++", "MySQL"],
    gallery: lost,
    codeUrl: "https://github.com/alex143061/Lost-And-Found-System-UM-Matina",
  },
  {
    name: "Line Follower Robot",
    type: "Robotics",
    summary: "A robot that finds and follows a line on the floor by itself.",
    highlights: [
      "Infrared sensors detect the path in real time",
      "Two motors controlled through an L298N driver",
      "Programmed in C++",
    ],
    tags: ["Arduino Uno", "C++", "IR sensors"],
    gallery: robot,
  },
];
