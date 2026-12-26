import slide1 from "./1.webp";
import thumb1 from "./thumbs/1.webp";
import slide2 from "./2.webp";
import thumb2 from "./thumbs/2.webp";
import slide3 from "./3.webp";
import thumb3 from "./thumbs/3.webp";
import slide4 from "./4.webp";
import thumb4 from "./thumbs/4.webp";
import slide5 from "./5.webp";
import thumb5 from "./thumbs/5.webp";
import slide6 from "./6.webp";
import thumb6 from "./thumbs/6.webp";

export default [
  { src: slide1, thumb: thumb1, alt: "My real prototype: ESP32-CAM, GPS and capture button on a breadboard, with my Cammy app on the phone" },
  { src: slide2, thumb: thumb2, alt: "One press, four steps: capture the photo, geotag it, upload it and put it on the map" },
  { src: slide3, thumb: thumb3, alt: "The control page served by the ESP32-CAM, before and after a capture, with a drawn road and sample numbers" },
  { src: slide4, thumb: thumb4, alt: "Illustration of the result: a sheet of geotagged photos and the same five potholes on a map" },
  { src: slide5, thumb: thumb5, alt: "Wiring: GPS on GPIO 13 and 14, capture button on GPIO 15, a status light and a USB adapter" },
  { src: slide6, thumb: thumb6, alt: "C++ code that takes the photo, reads the GPS and queues the upload, shortened from my sketch" },
];
