// The articles of the blog, newest first.
// `slug` is the address (/blog/roadwatch) and picks the drawing in components/blog/Poster.jsx.
// `color` is the color of that drawing, one of the six colors of the site.
// `mark` is a piece of the text that gets highlighted. It must match the text exactly.
// `note` stands under the large drawing. `gallery` shows the pictures of the first project.
// `projects` and `certificates` are links to the home page,
// and must match the names in projects.js and certificates.js.
export const posts = [
  {
    slug: "roadwatch",
    title: "ROADWATCH: Real-Time Pothole Geolocation and Mobile Monitoring System",
    topic: "IoT project",
    date: "2025-10-18",
    color: "#fbbf24",
    summary:
      "I built a portable, low-cost road inspection device with the ESP32-CAM and GPS that photographs road damage and automatically records where it is.",
    mark: "capture, geotag, upload, then map",
    note: "A simulation with sample numbers. On the real device, the person in the car spots the pothole and presses the button.",
    projects: ["ROADWATCH"],
    gallery: true,
    content: `ROADWATCH is a portable, low-cost road inspection device that I built using the ESP32-CAM and a u-blox NEO-6M GPS receiver. A single press of a button takes a JPEG picture and simultaneously reads the current position, capturing latitude, longitude, altitude, satellite count and HDOP. The image is uploaded to Google Drive, and the GPS fix is appended as a new row in a Google Sheet together with a clickable View on Map link.

What makes this project special to me is that everything runs on the ESP32-CAM itself. The board serves its own control web page with a live stream preview and capture button, plus a raw MJPEG video stream on a second port. There is no laptop, no router configuration and no cloud account to pay for, only a 2.4 GHz Wi-Fi hotspot and a free Google account. I also developed a companion Android app called Cammy that turns a phone into a handheld display and trigger, so the camera does not need a laptop to be operated on the road.

The complete loop I put together goes like this: capture, geotag, upload, then map. Road maintenance personnel can mount the rig on the dashboard of a vehicle, drive a route, tap the button whenever a pothole or road defect is seen, and end the day with a spreadsheet of geotagged photographs they can open directly in Google Maps. Google Apps Script acts as the cloud backend I set up, receiving the ESP32's JSON POST, decoding the Base64 JPEG, saving it to Drive, and appending the log row with a real HYPERLINK() formula, all for free. Building ROADWATCH taught me so much about embedded systems, GPS integration, and cloud workflows, and I'm proud of how it all came together.`,
  },
  {
    slug: "wraith-king",
    title: "Wraith King: My Favorite Hero in Dota 2",
    topic: "Gaming",
    date: "2025-08-05",
    color: "#2dd4bf",
    summary:
      "Of all the heroes in Dota 2, Wraith King will always hold the top spot for me: simple to learn, brutal to master, and unstoppable when he gets going.",
    mark: "knowing WHEN to go in, how much punishment you can take, and when to back off is what separates a good Wraith King from a great one",
    note: "My own drawing of a skeleton king, not game art. Click him until he falls. He always comes back.",
    content: `If there is one hero I keep coming back to in Dota 2, it is Wraith King. There is something so satisfying about a strength hero who can just walk straight into a fight, crit people into oblivion, and come back from the dead when things go wrong. He was actually one of the first heroes I ever played, and he has been my favorite ever since.

What I love most about Wraith King is how beginner-friendly he is while still having real depth. His kit is straightforward: one active stun, a passive critical strike, an aura that raises skeleton warriors, and of course his ultimate, Reincarnation, which brings him back to life after death. That simplicity lets you focus on the things that actually win games: farming efficiently, picking the right fights, and learning map awareness. But don't let the simple kit fool you, because knowing WHEN to go in, how much punishment you can take, and when to back off is what separates a good Wraith King from a great one.

There is also something special about the Reincarnation mind games. Enemies waste cooldowns and resources trying to kill you, only for you to come right back with a slow aura that lets your team clean up. It completely changes how the enemy has to play around you. Pair that with the right items like Radiance, Assault Cuirass, and Black King Bar, and you become a raid boss that teams simply cannot ignore. That feeling of man-fighting everyone in the late game while your skeletons swarm the enemy base? Nothing else in Dota 2 compares.`,
  },
  {
    slug: "internet-of-things",
    title: "The Internet of Things (IoT): How Smart Devices Are Changing the World",
    topic: "IoT",
    date: "2025-07-15",
    color: "#38bdf8",
    summary:
      "From smart homes to industrial sensors, the Internet of Things is quietly connecting everything around us, and it's only getting bigger.",
    mark: "it sits at the intersection of hardware, software, and real-world impact",
    note: "A simulation of a smart home. Click the lamp, the fan, the door or the plants to switch them yourself.",
    projects: ["ROADWATCH", "Cat Waste Detection System", "Createlabz.io"],
    content: `The Internet of Things, or IoT, refers to the growing network of everyday objects that are connected to the internet and can collect, share, and act on data. Think of smart watches that track your health, thermostats that learn your schedule, or sensors in factories that predict when a machine needs maintenance. What makes IoT special is that it turns ordinary objects into smart, communicating devices.

In my opinion, IoT is one of the most exciting fields in tech right now because it sits at the intersection of hardware, software, and real-world impact. Smart homes let us control lighting, security, and appliances from anywhere. In agriculture, IoT sensors monitor soil moisture and weather conditions to help farmers water crops more efficiently. In healthcare, wearable devices can alert doctors to problems before they become serious.

Of course, IoT also comes with challenges. With billions of connected devices, security and privacy become huge concerns: every smart device is a potential entry point for attackers if it is not properly secured. There is also the question of how all that data is handled. But overall, I believe IoT will keep shaping how we live and work, and learning about it is absolutely worth it.`,
  },
  {
    slug: "dota-2",
    title: "Why Dota 2 Is More Than Just a Game",
    topic: "Gaming",
    date: "2025-06-05",
    color: "#fb923c",
    summary:
      "Dota 2 isn’t just about quick reflexes, it's about teamwork, strategy, and constant learning.",
    mark: "every decision counts and teamwork becomes the turning point of battle",
    note: "A board game version of the Dota 2 map. Click anywhere on it and your team goes there together.",
    content: `Dota 2 has been the game of my life ever since, and this is because there is much more beyond clicking onto heroes and farming creeps; it delves much deeper into strategy within which every decision counts and teamwork becomes the turning point of battle.

What I love most about it is that every game is unique. You are always adjusting. You are reading your enemies; you are regrouping with your teammates, and you are thinking so many steps ahead. It is most interesting and most difficult but very rewarding. Then there is the entire Dota 2 community, where so many enthusiastic gamers share their tips and tricks, making it much more exciting.`,
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity in 2025: What Everyone Should Know",
    topic: "Cybersecurity",
    date: "2025-05-20",
    color: "#a78bfa",
    summary:
      "Cybersecurity isn’t just for tech experts, it's something we all need to understand in today’s connected world.",
    mark: "keeping well-informed is your greatest defense",
    note: "The times are rough estimates for a stolen, weakly protected password list. What you type stays in your browser.",
    certificates: ["The Foundations of Cybersecurity", "Introduction to Cybersecurity Foundations"],
    content: `Cybersecurity has not entered the great realm of buzzword any longer; the year is 2025, and it is now a necessity. With a connected lifestyle from smart homes all the way to mobile banking, the risks have also climbed higher.

The threats are vast and keep evolving, ranging from the usual theft of personal data to large-scale industrial attacks. The key factor is awareness, using strong passwords, two-factor authentication, and knowing how to identify phishing scams. This knowledge helps mitigate most of the problems. Whether you are a developer or a business owner or just someone browsing the Internet, keeping well-informed is your greatest defense.`,
  },
  {
    slug: "robotics",
    title: "How Robotics Is Changing Our Everyday Lives",
    topic: "Robotics",
    date: "2025-04-10",
    color: "#f472b6",
    summary:
      "Robots aren’t just sci-fi anymore, they're here, and they’re making real changes in healthcare, manufacturing, and even our homes.",
    mark: "Kits for education and DIY projects allow many more people to not only learn how these machines operate but build their own.",
    note: "A simulation of a robot like mine: three sensors look for the line and two motors steer. Drag sideways to draw your own line, or click to put the robot somewhere else.",
    projects: ["Line Follower Robot"],
    content: `Since the good ol' days of futuristic movies, robotics has crossover from being an abstract fantasy to a legitimate tool altering various facets of everyday life. Surgical robots assist doctors in performing surgery with precision, while warehouse bots expedite the delivery process. Altogether, robots have contributed towards speed, safety, and efficiency.

One of the coolest is the way robotics has gone mainstream. Kits for education and DIY projects allow many more people to not only learn how these machines operate but build their own. With changing technology, I look forward to the day robots will essentially change the way we live and work.`,
  },
];

export const postPath = ({ slug }) => `/blog/${slug}`;

export const dateOf = ({ date }) =>
  new Date(`${date}T00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
