"use strict";

const byId = (id) => document.getElementById(id);
const collections = window.KAI_GALLERY ?? {};
const config = window.KAI_CONFIG ?? {};
const lightbox = byId("lightbox");
let openPhotos = [];
let photoIndex = 0;
let photoTrigger;

function makePhoto(photo, index, photos, isFamily = false) {
  const item = document.createElement("article");
  item.className = isFamily ? "family-card" : "photo";

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "View photograph: " + photo.title);
  const image = document.createElement("img");
  image.src = photo.thumb;
  image.alt = photo.alt;
  image.loading = "lazy";
  image.decoding = "async";
  image.width = photo.thumbWidth;
  image.height = photo.thumbHeight;
  button.append(image);
  button.addEventListener("click", () => openPhoto(photos, index, button));

  const title = document.createElement(isFamily ? "h3" : "span");
  title.className = "photo-title";
  title.textContent = photo.title;

  if (isFamily) {
    item.append(button, title);
  } else {
    button.append(title);
    item.append(button);
  }

  if (photo.caption) {
    const caption = document.createElement("p");
    caption.className = "photo-caption";
    caption.textContent = photo.caption;
    item.append(caption);
  }
  return item;
}

function renderPhotos(container, photos, isFamily = false) {
  container.replaceChildren(...photos.map((photo, index) => makePhoto(photo, index, photos, isFamily)));
}

const collectionNav = byId("collection-nav");
const publicCollections = Object.entries(collections).filter(([key]) => key !== "after-dark");

function selectCollection(key) {
  const collection = collections[key];
  if (!collection || key === "after-dark") return;

  for (const button of collectionNav.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.collection === key));
  }
  byId("collection-title").textContent = collection.title;
  byId("collection-description").textContent = collection.description;
  const grid = byId("collection-images");
  grid.dataset.collection = key;
  renderPhotos(grid, collection.photos);
}

for (const [key, collection] of publicCollections) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";
  button.textContent = collection.label ?? collection.title;
  button.dataset.collection = key;
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-controls", "collection-images");
  button.addEventListener("click", () => selectCollection(key));
  collectionNav.append(button);
}
if (publicCollections.length) selectCollection(publicCollections[0][0]);

for (const link of document.querySelectorAll("[data-collection-link]")) {
  link.addEventListener("click", () => selectCollection(link.dataset.collectionLink));
}

const family = collections["boudreaux-family"]?.photos.filter((photo) => photo.familyPortrait) ?? [];
renderPhotos(byId("family-portraits"), family, true);

function openPhoto(photos, index, trigger) {
  openPhotos = photos;
  photoIndex = index;
  photoTrigger = trigger;
  showCurrentPhoto();
  lightbox.showModal();
  byId("close-lightbox").focus();
}

function showCurrentPhoto() {
  const photo = openPhotos[photoIndex];
  const image = byId("lightbox-image");
  image.src = photo.src;
  image.alt = photo.alt;
  image.width = photo.width;
  image.height = photo.height;
  byId("lightbox-title").textContent = photo.title;
  byId("lightbox-caption").textContent = photo.caption ?? "";
  byId("lightbox-count").textContent = (photoIndex + 1) + " / " + openPhotos.length;
  for (const id of ["prev-photo", "next-photo"]) byId(id).hidden = openPhotos.length < 2;
}

function changePhoto(delta) {
  photoIndex = (photoIndex + delta + openPhotos.length) % openPhotos.length;
  showCurrentPhoto();
}

byId("prev-photo").addEventListener("click", () => changePhoto(-1));
byId("next-photo").addEventListener("click", () => changePhoto(1));
byId("close-lightbox").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("close", () => photoTrigger?.focus());
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    changePhoto(event.key === "ArrowLeft" ? -1 : 1);
  }
});

const ageDialog = byId("age-dialog");
const afterButton = byId("after-gate");
const afterPhotos = byId("after-collection");
let confirmedAdult = false;

function showAfterDark(show) {
  afterPhotos.hidden = !show;
  afterButton.setAttribute("aria-expanded", String(show));
  afterButton.textContent = show ? "Close 18+ gallery" : "Open 18+ gallery";
  if (show && !afterPhotos.hasChildNodes()) {
    renderPhotos(afterPhotos, collections["after-dark"]?.photos ?? []);
  }
}

afterButton.addEventListener("click", () => {
  if (confirmedAdult) {
    showAfterDark(afterPhotos.hidden);
  } else {
    ageDialog.returnValue = "";
    ageDialog.showModal();
  }
});
ageDialog.addEventListener("close", () => {
  if (ageDialog.returnValue === "continue") {
    confirmedAdult = true;
    showAfterDark(true);
  }
  afterButton.focus();
});

const statuses = [
  "Unsupervised near poultry.",
  "Currently avoiding responsibility.",
  "Mama said no.",
  "Professionally attractive.",
  "Financially irresponsible with excellent credit.",
  "Learning emotional accountability. Please allow processing time."
];
let statusIndex = 0;
byId("next-status").addEventListener("click", () => {
  statusIndex = (statusIndex + 1) % statuses.length;
  byId("heir-status").textContent = statuses[statusIndex];
});

function enableLink(element, url) {
  if (!url) return;
  element.href = url;
  element.hidden = false;
}

enableLink(byId("dream-link"), config.dreamJourneyUrl);
enableLink(byId("solo-link"), config.soloTrackUrl);
byId("dream-note").hidden = Boolean(config.dreamJourneyUrl);
byId("track-note").hidden = Boolean(config.soloTrackUrl || config.soloAudioUrl);

if (config.soloAudioUrl) {
  const player = byId("solo-audio");
  player.src = config.soloAudioUrl;
  player.hidden = false;
}

const motionButton = document.querySelector(".motion-toggle");
const portrait = document.querySelector(".portrait-frame");
const portraitVideo = byId("portrait-video");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function setPortraitPaused(paused) {
  motionButton.setAttribute("aria-pressed", String(paused));
  motionButton.textContent = paused ? "Play portrait motion" : "Pause portrait motion";
  portrait.classList.toggle("paused", paused);
  if (portrait.classList.contains("video-ready")) {
    if (paused) portraitVideo.pause();
    else portraitVideo.play().catch(() => portraitVideo.pause());
  }
}
motionButton.addEventListener("click", () => setPortraitPaused(motionButton.getAttribute("aria-pressed") === "false"));

if (config.portraitVideoUrl) {
  portraitVideo.src = config.portraitVideoUrl;
  portraitVideo.addEventListener("canplay", () => {
    portraitVideo.hidden = false;
    portrait.classList.add("video-ready");
    setPortraitPaused(motionButton.getAttribute("aria-pressed") === "true");
  }, { once: true });
  portraitVideo.load();
}
function updateMotionPreference() {
  setPortraitPaused(reducedMotion.matches);
  motionButton.hidden = reducedMotion.matches && !config.portraitVideoUrl;
}
updateMotionPreference();
reducedMotion.addEventListener("change", updateMotionPreference);
