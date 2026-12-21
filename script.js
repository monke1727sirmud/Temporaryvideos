// Temporaryvideos: post every video in the repository automatically.
// Upload a new MP4 to the "pages" branch on GitHub and it appears here
// with no code editing. If GitHub's list cannot be reached, the known
// videos below are shown instead, so the page never goes blank.

const OWNER = "monke1727sirmud";
const REPO = "Temporaryvideos";
const BRANCH = "pages"; // the branch the live site is served from

// Live page order on 2026-12-21, plus the one repo video the old page
// never showed (Mael_BlackThorne_VIDEO_1748030983599.mp4, listed last).
const KNOWN_ORDER = [
  "Mael_video_1796465971547.mp4",
  "Broken_Heart_stronger_heart_20261201_024019423.mp4",
  "zepeto_video_1795936439569.mp4",
  "Mael_videos_dance_emotional.mp4",
  "Yearning_freedom_from_these_chains.mp4",
  "mael_VIDEO_1764674082603.mp4",
  "mael_Darkened_Park_LaMent.mp4",
  "mael_my_gothic_child_fear_is_freedom.mp4",
  "mael_smiling_child_carves_Terror_in_Grace.mp4",
  "Mael_Blackthorne-sexy-going-up-dance.mp4",
  "Mael_Blackthorne_Jump_Master_Party.mp4",
  "Mael_Blackthorne_sodapop_party.mp4",
  "Mael_Blackthorne_silly_001.mp4",
  "Just_know_Mael_Blackthorne.mp4",
  "mael_video_1748499419494.mp4",
  "Mael_VIDEO_1748055423639.mp4",
  "Mael_Blackthorne.mp4",
  "Mael_BlackThorne_VIDEO_1748030983599.mp4",
];

const TITLES = {
  "Mael_video_1796465971547.mp4": "Mael video",
  "Broken_Heart_stronger_heart_20261201_024019423.mp4": "Broken heart, stronger heart",
  "zepeto_video_1795936439569.mp4": "Mael on Zepeto",
  "Mael_videos_dance_emotional.mp4": "Mael dance — emotional",
  "Yearning_freedom_from_these_chains.mp4": "Yearning freedom from these chains",
  "mael_Darkened_Park_LaMent.mp4": "Darkened park lament",
  "mael_my_gothic_child_fear_is_freedom.mp4": "My gothic child — fear is freedom",
  "mael_smiling_child_carves_Terror_in_Grace.mp4": "Smiling child carves terror in grace",
  "Mael_Blackthorne-sexy-going-up-dance.mp4": "Mael Blackthorne dance",
  "Mael_Blackthorne_Jump_Master_Party.mp4": "Jump Master party",
  "Mael_Blackthorne_sodapop_party.mp4": "Sodapop party",
  "Mael_Blackthorne_silly_001.mp4": "Mael being silly",
  "Just_know_Mael_Blackthorne.mp4": "Just know Mael Blackthorne",
  "Mael_Blackthorne.mp4": "Mael Blackthorne",
};

// Measured image shapes on the live page. Most videos are 9:16;
// these three are not. This sets the player shape straight away,
// then fitPlayerToVideo() below corrects it to the video's exact
// pixel size as soon as the video itself reports it.
const MEASURED_RATIOS = {
  "zepeto_video_1795936439569.mp4": [2, 3],
  "Mael_Blackthorne_silly_001.mp4": [1, 1],
  "Mael_Blackthorne.mp4": [391, 740],
};

function setPlayerShape(video, width, height) {
  video.style.setProperty("--ar", String(width / height));
  video.style.setProperty("--ratio", `${width} / ${height}`);
  video.width = width;
  video.height = height;
  // Never display a video larger than its real image size.
  video.style.maxWidth = `${width}px`;
}

function fitPlayerToVideo(video, sizeLabel) {
  const fit = () => {
    if (video.videoWidth > 0 && video.videoHeight > 0) {
      setPlayerShape(video, video.videoWidth, video.videoHeight);
      if (sizeLabel) {
        sizeLabel.textContent = `${video.videoWidth} × ${video.videoHeight}`;
      }
    }
  };
  video.addEventListener("loadedmetadata", fit);
  fit();
}

function niceTitle(file) {
  if (TITLES[file]) return TITLES[file];
  return file
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\d{10,}\b/g, "")
    .replace(/\s+/g, " ")
    .trim() || file;
}

function card(file) {
  const article = document.createElement("article");
  article.className = "card";

  const video = document.createElement("video");
  video.controls = true;
  video.preload = "metadata"; // first frame + length only; not the whole file
  video.playsInline = true;
  video.src = encodeURIComponent(file);
  video.textContent = "Your browser does not support the video tag.";

  // Start with the measured shape, then fit the exact image size.
  const [ratioW, ratioH] = MEASURED_RATIOS[file] || [9, 16];
  const scale = ratioW > 20 ? 1 : 80;
  setPlayerShape(video, ratioW * scale, ratioH * scale);
  video.style.maxWidth = ""; // exact cap is set once the size is known

  const body = document.createElement("div");
  body.className = "card-body";
  const heading = document.createElement("h2");
  heading.textContent = niceTitle(file);
  const name = document.createElement("p");
  name.className = "file-name";
  name.textContent = file;
  const size = document.createElement("p");
  size.className = "file-name";
  body.append(heading, name, size);
  fitPlayerToVideo(video, size);
  article.append(video, body);
  return article;
}

function sendvidCard() {
  const article = document.createElement("article");
  article.className = "card";
  const frame = document.createElement("iframe");
  frame.src = "https://sendvid.com/embed/y6yc5hz8";
  frame.title = "Mael BlackThorne video on Sendvid";
  frame.loading = "lazy";
  frame.allowFullscreen = true;
  const body = document.createElement("div");
  body.className = "card-body";
  const heading = document.createElement("h2");
  heading.textContent = "Mael BlackThorne on Sendvid";
  body.append(heading);
  article.append(frame, body);
  return article;
}

function render(files) {
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  grid.replaceChildren(sendvidCard(), ...files.map(card));
  count.textContent = `${files.length + 1} videos`;
}

async function load() {
  render(KNOWN_ORDER); // show the known videos straight away
  try {
    const response = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/contents/?ref=${BRANCH}`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!response.ok) return; // keep the known list
    const items = await response.json();
    const found = items
      .filter((item) => item.type === "file" && /\.(mp4|webm|mov)$/i.test(item.name))
      .map((item) => item.name);
    if (!found.length) return;

    // New uploads first, then the known order.
    const fresh = found.filter((name) => !KNOWN_ORDER.includes(name));
    const known = KNOWN_ORDER.filter((name) => found.includes(name));
    render([...fresh, ...known]);
  } catch {
    // Offline or rate-limited: the known list is already on screen.
  }
}

load();
