import { BsBoundingBoxCircles, BsBullseye, BsMortarboardFill } from "react-icons/bs";
import { DiJava } from "react-icons/di";
import { GrMysql } from "react-icons/gr";
import {
  SiArduino,
  SiCplusplus,
  SiCss3,
  SiElementor,
  SiEspressif,
  SiFlutter,
  SiGooglecolab,
  SiGooglesheets,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiLaravel,
  SiNextdotjs,
  SiNodedotjs,
  SiOpencv,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiRaspberrypi,
  SiReact,
  SiSqlite,
  SiStripe,
  SiSupabase,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVercel,
  SiVisualbasic,
  SiWoocommerce,
  SiWordpress,
} from "react-icons/si";

import { capcut, figma, git, mysqlworkbench, postman, vue, wampserver, wireshark } from "../assets";
import { jobId } from "./experiences";
import { projects, projectId } from "./projects";

const QR = "QR Ordering for Restaurants";
const LEADS = "WP Leads";
const LEX = "Lex Karaoke";
const CAT = "Cat Waste Detection System";
const SHOP = "Headless E-commerce Store";
const LEARN = "LearnEduColor";
const KIDS = "Impossible Kids Foundation";
const WORLD = "EducolorWorld";
const LABZ = "Createlabz.io";
const PAW = "PawLitrax™";
const PAUTANG = "Pautang Gadget System";
const LOST = "Lost & Found System";
const ROBOT = "Line Follower Robot";
const ROAD = "ROADWATCH";
const PRESS = "Educolor Press";
const PERSONAL = "Personal projects";
const REMOTASK = "Remotask";
const SITE = "This website";

// Where a tool can be used: every project, then work that is shown elsewhere on the page.
export const places = [
  ...projects.map((project) => ({ name: project.name, href: `#${projectId(project)}` })),
  { name: PRESS, href: `#${jobId({ company: PRESS })}` },
  { name: PERSONAL, href: `#${jobId({ company: PERSONAL })}` },
  { name: REMOTASK, href: `#${jobId({ company: REMOTASK })}` },
  { name: SITE },
];

// The plain WooCommerce logo is a long word. This shows only its speech bubble.
const WooBubble = (props) => SiWoocommerce({ ...props, viewBox: "0 8.6 8.2 7" });

// Only tools with real work behind them. `usedIn` holds names from `places`.
// Strongest first. Colors are the brand colors, made lighter where they were too dark.
export const toolGroups = [
  {
    name: "Front end",
    tools: [
      { name: "React", Icon: SiReact, color: "#61dafb", usedIn: [QR, LEADS, LEX, SHOP, SITE] },
      { name: "Next.js", Icon: SiNextdotjs, color: "#ffffff", usedIn: [QR, LEADS, LEX, SHOP] },
      { name: "TypeScript", Icon: SiTypescript, color: "#4b9be8", usedIn: [QR, LEADS, LEX] },
      { name: "JavaScript", Icon: SiJavascript, color: "#f7df1e", usedIn: [ROAD, LEARN, KIDS, WORLD, LABZ, PRESS, SITE] },
      { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#38bdf8", usedIn: [LEX, SITE] },
      { name: "HTML", Icon: SiHtml5, color: "#f16a3d", usedIn: [ROAD, LEARN, LABZ, PRESS, SITE] },
      { name: "CSS", Icon: SiCss3, color: "#3fa0f0", usedIn: [ROAD, LEARN, KIDS, WORLD, LABZ, PRESS, SITE] },
      { name: "Three.js", Icon: SiThreedotjs, color: "#ffffff", usedIn: [LEADS, SITE] },
      { name: "Flutter", Icon: SiFlutter, color: "#54c5f8", usedIn: [PAW] },
    ],
  },
  {
    name: "Back end",
    tools: [
      { name: "PHP", Icon: SiPhp, color: "#9a9fe0", usedIn: [CAT, WORLD, LABZ, PAW, PRESS] },
      { name: "Node.js", Icon: SiNodedotjs, color: "#6cc24a", usedIn: [QR, LEADS, LEX, SITE] },
      { name: "Python", Icon: SiPython, color: "#ffd43b", usedIn: [CAT] },
      { name: "Laravel", Icon: SiLaravel, color: "#ff5a4f", usedIn: [PERSONAL] },
      { name: "C++", Icon: SiCplusplus, color: "#5c9fe0", usedIn: [ROAD, LOST, ROBOT, PERSONAL] },
      { name: "Java", Icon: DiJava, color: "#f89820", usedIn: [PERSONAL] },
      { name: "VB.NET", Icon: SiVisualbasic, color: "#a78bfa", usedIn: [PAUTANG] },
      { name: "Stripe", Icon: SiStripe, color: "#8b85ff", usedIn: [SHOP, LEARN] },
      { name: "Vercel", Icon: SiVercel, color: "#ffffff", usedIn: [QR, LEADS, LEX, SHOP, SITE] },
    ],
  },
  {
    name: "Data",
    tools: [
      { name: "MySQL", Icon: GrMysql, color: "#4fa6c9", usedIn: [PAW, PAUTANG, LOST, PERSONAL] },
      { name: "PostgreSQL", Icon: SiPostgresql, color: "#6c9be0", usedIn: [QR, LEX] },
      { name: "Supabase", Icon: SiSupabase, color: "#3ecf8e", usedIn: [QR, LEX] },
      { name: "SQLite", Icon: SiSqlite, color: "#5ab0e8", usedIn: [QR] },
      { name: "Google Sheets", Icon: SiGooglesheets, color: "#34c36b", usedIn: [LEADS, ROAD] },
    ],
  },
  {
    name: "CMS",
    tools: [
      { name: "WordPress", Icon: SiWordpress, color: "#4ba8dc", usedIn: [SHOP, LEARN, KIDS, WORLD, LABZ, PRESS] },
      { name: "WooCommerce", Icon: WooBubble, color: "#b98be8", usedIn: [SHOP, LABZ, PRESS] },
      { name: "Elementor", Icon: SiElementor, color: "#f0468a", usedIn: [LEARN, KIDS, WORLD, LABZ, PRESS] },
      { name: "Tutor LMS", Icon: BsMortarboardFill, color: "#6e93ff", usedIn: [LEARN] },
      { name: "WPGraphQL", Icon: SiGraphql, color: "#f25cc0", usedIn: [SHOP] },
    ],
  },
  {
    name: "Hardware and AI",
    tools: [
      { name: "Raspberry Pi", Icon: SiRaspberrypi, color: "#f0476e", usedIn: [CAT] },
      { name: "ESP32", Icon: SiEspressif, color: "#ff5449", usedIn: [ROAD] },
      { name: "YOLO", Icon: BsBoundingBoxCircles, color: "#00e5ff", usedIn: [CAT] },
      { name: "Arduino", Icon: SiArduino, color: "#1fc0c8", usedIn: [ROAD, ROBOT] },
      { name: "LiDAR", Icon: BsBullseye, color: "#fb923c", usedIn: [REMOTASK] },
      { name: "OpenCV", Icon: SiOpencv, color: "#8c9bff", usedIn: [CAT] },
      { name: "Google Colab", Icon: SiGooglecolab, color: "#f9ab00", usedIn: [CAT] },
    ],
  },
];

// Tools used along the way, without one project to point at.
export const toolbox = [
  { name: "Git", icon: git },
  { name: "Figma", icon: figma },
  { name: "Postman", icon: postman },
  { name: "Vue", icon: vue },
  { name: "Wireshark", icon: wireshark },
  { name: "MySQL Workbench", icon: mysqlworkbench },
  { name: "WampServer", icon: wampserver },
  { name: "CapCut", icon: capcut },
];
