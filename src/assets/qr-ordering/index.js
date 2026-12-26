import cover from "./01-cover.webp";
import guest from "./02-guest.webp";
import cashier from "./03-cashier.webp";
import kitchen from "./04-kitchen.webp";
import reports from "./05-reports.webp";
import menu from "./06-menu.webp";
import offline from "./07-offline.webp";
import website from "./08-website.webp";
import thumbnail from "./thumbnail-square.webp";
import share from "./share-1200x630.webp";
import coverThumb from "./thumbs/01-cover.webp";
import guestThumb from "./thumbs/02-guest.webp";
import cashierThumb from "./thumbs/03-cashier.webp";
import kitchenThumb from "./thumbs/04-kitchen.webp";
import reportsThumb from "./thumbs/05-reports.webp";
import menuThumb from "./thumbs/06-menu.webp";
import offlineThumb from "./thumbs/07-offline.webp";
import websiteThumb from "./thumbs/08-website.webp";
import thumbnailThumb from "./thumbs/thumbnail-square.webp";
import shareThumb from "./thumbs/share-1200x630.webp";

export const qrOrderingCover = cover;

export const qrOrderingGallery = [
  { src: cover, thumb: coverThumb, alt: "Cashier screen on a laptop, guest menu on a phone and kitchen tickets on a tablet" },
  { src: guest, thumb: guestThumb, alt: "Five phone screens, from opening the menu to watching the order cook" },
  { src: cashier, thumb: cashierThumb, alt: "Cashier screen with a colored table map, urgent jobs and today's orders" },
  { src: kitchen, thumb: kitchenThumb, alt: "Kitchen tablet with new, cooking and ready orders" },
  { src: reports, thumb: reportsThumb, alt: "Sales report with totals and a chart of sales by day, using made-up numbers" },
  { src: menu, thumb: menuThumb, alt: "Menu editor on a laptop beside the same menu on a phone" },
  { src: offline, thumb: offlineThumb, alt: "Table card with QR and Wi-Fi codes beside a phone showing the menu without a connection" },
  { src: website, thumb: websiteThumb, alt: "Restaurant front page with a large photo of lumpiang shanghai" },
  { src: thumbnail, thumb: thumbnailThumb, alt: "Cashier screen on a laptop with the guest menu on a phone" },
  { src: share, thumb: shareThumb, alt: "QR ordering for restaurants, shown on a laptop and a phone" },
];
