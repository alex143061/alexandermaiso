import cover from "./01-cover.webp";
import coverThumb from "./thumbs/01-cover.webp";
import signIn from "./02-sign-in.webp";
import signInThumb from "./thumbs/02-sign-in.webp";
import list from "./03-list.webp";
import listThumb from "./thumbs/03-list.webp";
import detail from "./04-detail.webp";
import detailThumb from "./thumbs/04-detail.webp";
import search from "./05-search.webp";
import searchThumb from "./thumbs/05-search.webp";
import add from "./06-add.webp";
import addThumb from "./thumbs/06-add.webp";
import phone from "./07-phone.webp";
import phoneThumb from "./thumbs/07-phone.webp";
import flow from "./08-how-it-works.webp";
import flowThumb from "./thumbs/08-how-it-works.webp";

export const wpLeadsCover = cover;

export const wpLeadsGallery = [
  { src: cover, thumb: coverThumb, alt: "Leads Desk home screen on a laptop and a phone" },
  { src: signIn, thumb: signInThumb, alt: "Sign-in screen with a globe and a password field" },
  { src: list, thumb: listThumb, alt: "List of job leads with source, place, status and date" },
  { src: detail, thumb: detailThumb, alt: "One lead opened, with its status, notes and job description" },
  { src: search, thumb: searchThumb, alt: "Lead list filtered by a search for WordPress" },
  { src: add, thumb: addThumb, alt: "Form for adding a lead by hand" },
  { src: phone, thumb: phoneThumb, alt: "Three phone screens: home, lead list and lead details" },
  { src: flow, thumb: flowThumb, alt: "How it works: RSS feeds, Google Apps Script, Google Sheets, then the dashboard" },
];
