import { loveStory } from "../config/love-story";
import { calendarDuration } from "../utils/calendar-duration.js";

const $ = <T extends Element>(selector: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(selector);
const $$ = <T extends Element>(selector: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll<T>(selector));

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const notice = $("#live-notice");
let noticeTimeout = 0;
let storageWarningShown = false;

function announce(message: string, duration = 3200) {
  if (!notice) return;
  notice.textContent = message;
  notice.classList.add("is-visible");
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => notice.classList.remove("is-visible"), duration);
}

function spawnSparkles(originX: number, originY: number, count = 16) {
  if (reducedMotion) return;
  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement("span");
    particle.className = "celebration-particle";
    particle.setAttribute("aria-hidden", "true");
    particle.textContent = ["✦", "✧", "♥"][index % 3] ?? "✦";
    particle.style.setProperty("--left", `${originX}px`);
    particle.style.setProperty("--top", `${originY}px`);
    particle.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
    particle.style.setProperty("--rise", `${-48 - Math.random() * 110}px`);
    particle.style.setProperty("--delay", `${Math.random() * 0.22}s`);
    particle.style.setProperty("--size", `${0.75 + Math.random() * 0.85}rem`);
    document.body.append(particle);
    particle.addEventListener("animationend", () => particle.remove(), { once: true });
  }
}

function storageWarning(error: unknown) {
  console.warn("No se pudo guardar el progreso en este dispositivo.", error);
  if (!storageWarningShown) {
    storageWarningShown = true;
    announce("El navegador no permite guardar el progreso en este dispositivo.");
  }
}

function readStringList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch (error) {
    storageWarning(error);
    return [];
  }
}

function saveStringList(key: string, values: Set<string>) {
  try {
    window.localStorage.setItem(key, JSON.stringify([...values]));
  } catch (error) {
    storageWarning(error);
  }
}

function readVolume() {
  try {
    const saved = window.localStorage.getItem("love-story:volume");
    const value = saved === null ? loveStory.music.initialVolume : Number(saved);
    return Number.isFinite(value) && value >= 0 && value <= 1 ? value : loveStory.music.initialVolume;
  } catch (error) {
    storageWarning(error);
    return loveStory.music.initialVolume;
  }
}

function saveValue(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    storageWarning(error);
  }
}

function openOverlay(overlay: HTMLElement | null) {
  if (!overlay) return;
  overlay.hidden = false;
}

function closeOverlay(overlay: HTMLElement | null) {
  if (!overlay) return;
  overlay.hidden = true;
  $<HTMLAudioElement>("#dialog-audio", overlay)?.pause();
}

function showStoryDialog(title: string, message: string, imageSource?: string, audioSource?: string) {
  const overlay = $<HTMLElement>("#story-dialog");
  const heading = $("#dialog-title");
  const content = $("#dialog-message");
  if (!overlay || !heading || !content) return;
  heading.textContent = title;
  content.textContent = message;
  const image = $<HTMLImageElement>("#dialog-image");
  if (image) {
    image.hidden = !imageSource;
    if (imageSource) image.src = imageSource;
    else image.removeAttribute("src");
  }
  const audio = $<HTMLAudioElement>("#dialog-audio");
  if (audio) {
    audio.pause();
    audio.hidden = !audioSource;
    if (audioSource) audio.src = audioSource;
    else audio.removeAttribute("src");
  }
  openOverlay(overlay);
}

/* Scroll reveal */
const revealNodes = $$<HTMLElement>(".reveal");
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealNodes.forEach((node) => node.classList.add("is-visible"));
} else {
  document.documentElement.classList.add("has-reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  revealNodes.forEach((node) => revealObserver.observe(node));
}

/* Chapter progress & active nav link */
const visitedChapters = new Set(readStringList("love-story:visited"));
const chapters = $$(".chapter[id]");
const navLinks = $$<HTMLAnchorElement>("[data-nav-chapter]");
const progressTrack = $('.progress-track[role="progressbar"]');
const progressFill = $<HTMLElement>("#progress-fill");
const progressLabel = $("#progress-label");
const completionMessage = $<HTMLElement>("#story-complete");
const validChapterIds = new Set(chapters.map((chapter) => chapter.id));
for (const id of [...visitedChapters]) {
  if (!validChapterIds.has(id)) visitedChapters.delete(id);
}

function updateProgress() {
  const total = chapters.length;
  const percent = total === 0 ? 0 : Math.round((visitedChapters.size / total) * 100);
  if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(visitedChapters.size));
  if (progressFill) progressFill.style.width = `${percent}%`;
  if (progressLabel) progressLabel.textContent = `${visitedChapters.size} / ${total}`;
  const wasComplete = completionMessage ? !completionMessage.hidden : false;
  const isComplete = total > 0 && visitedChapters.size >= total;
  if (completionMessage) completionMessage.hidden = !isComplete;
  if (isComplete && !wasComplete) announce("Has recorrido toda la historia. Gracias por llegar hasta aquí.");
}

function setActiveNavChapter(id: string) {
  for (const link of navLinks) {
    const active = link.dataset.navChapter === id;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

updateProgress();
if ("IntersectionObserver" in window) {
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      let changed = false;
      for (const entry of entries) {
        if (!entry.isIntersecting || !entry.target.id) continue;
        if (!visitedChapters.has(entry.target.id)) {
          visitedChapters.add(entry.target.id);
          changed = true;
        }
      }
      if (changed) {
        saveStringList("love-story:visited", visitedChapters);
        updateProgress();
      }
    },
    { threshold: 0.2 },
  );
  const activeObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting && entry.target.id)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveNavChapter(visible.target.id);
    },
    { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
  );
  chapters.forEach((chapter) => {
    chapterObserver.observe(chapter);
    activeObserver.observe(chapter);
  });
}

/* Close <details> menus on link click, outside tap, or Escape */
const detailsMenus = $$<HTMLDetailsElement>(".chapter-index, .music-volume");
$$<HTMLAnchorElement>("a[href^='#chapter-']").forEach((link) => {
  link.addEventListener("click", () => {
    const details = link.closest("nav")?.closest("details");
    if (details) details.open = false;
  });
});

document.addEventListener("click", (event) => {
  const target = event.target as Node | null;
  for (const menu of detailsMenus) {
    if (menu.open && target && !menu.contains(target)) menu.open = false;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    for (const menu of detailsMenus) {
      if (menu.open) menu.open = false;
    }
    for (const overlay of $$<HTMLElement>(".modal-overlay:not([hidden])")) {
      closeOverlay(overlay);
    }
  }
});

/* Hero gift button */
const giftButton = $("#open-gift");
giftButton?.addEventListener("click", () => {
  giftButton.classList.add("is-open");
  giftButton.setAttribute("aria-label", "Regalo abierto");
  const bounds = giftButton.getBoundingClientRect();
  spawnSparkles(bounds.left + bounds.width / 2, bounds.top + bounds.height * 0.42, 20);
  window.setTimeout(() => {
    $("#chapter-1")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, reducedMotion ? 0 : 280);
});

/* Secret hearts with unique messages, visual dots & love letter unlock */
const foundHearts = new Set(readStringList("love-story:hearts"));
const heartButtons = $$<HTMLButtonElement>("[data-secret-heart]");
const heartDots = $$<HTMLElement>("#heart-dots .heart-dot");
const letterHeartDots = $$<HTMLElement>("#letter-heart-dots .heart-dot");
const secretProgress = $("#secret-progress");
const allHeartsMessage = $<HTMLElement>("#all-hearts-message");
const goToLetterLink = $<HTMLElement>("#go-to-letter-link");
const secretPhoto = $<HTMLElement>("#secret-photo");
const letterEnvelope = $<HTMLElement>("#letter-envelope");
const letterSeal = $<HTMLElement>("#letter-seal");
const letterLockHint = $<HTMLElement>("#letter-lock-hint");
const letterButton = $<HTMLButtonElement>("#open-letter");
const findMissingHeartBtn = $<HTMLButtonElement>("#find-missing-heart");
const finalLetter = $<HTMLElement>("#final-letter");

function updateHeartProgress() {
  for (const heart of heartButtons) {
    const found = foundHearts.has(heart.dataset.secretHeart ?? "");
    heart.classList.toggle("is-found", found);
    heart.setAttribute("aria-pressed", String(found));
  }
  heartDots.forEach((dot, idx) => {
    dot.classList.toggle("is-found", idx < foundHearts.size);
  });
  letterHeartDots.forEach((dot, idx) => {
    dot.classList.toggle("is-found", idx < foundHearts.size);
  });
  const total = heartButtons.length;
  const remaining = Math.max(0, total - foundHearts.size);
  const allFound = remaining === 0 && total > 0;
  if (secretProgress) {
    secretProgress.textContent = `Has encontrado ${foundHearts.size} de ${total}.`;
  }
  if (allHeartsMessage) allHeartsMessage.hidden = !allFound;
  if (goToLetterLink) goToLetterLink.hidden = !allFound;
  if (secretPhoto) secretPhoto.hidden = !allFound;

  letterEnvelope?.classList.toggle("is-locked", !allFound);
  if (letterSeal) letterSeal.textContent = allFound ? "♥" : "🔒";
  if (letterLockHint) {
    letterLockHint.textContent = allFound
      ? "¡Lo lograste! Toca para romper el sello y leer tu carta ♥"
      : remaining === 1
        ? "Te falta solo 1 corazón escondido para desbloquear tu carta ♥"
        : `Te faltan ${remaining} corazones escondidos para desbloquear tu carta ♥`;
  }
  if (letterButton) {
    if (allFound) {
      delete letterButton.dataset.locked;
      letterButton.textContent = "Abrir mi carta ♥";
    } else {
      letterButton.dataset.locked = "true";
      letterButton.textContent =
        remaining === 1 ? "🔒 Falta 1 corazón" : `🔒 Faltan ${remaining} corazones`;
    }
  }
  if (findMissingHeartBtn) findMissingHeartBtn.hidden = allFound;
  if (!allFound && finalLetter && letterEnvelope) {
    finalLetter.hidden = true;
    letterEnvelope.hidden = false;
  }
}

heartButtons.forEach((heart, index) => {
  const id = heart.closest(".chapter")?.id || String(index + 1);
  heart.dataset.secretHeart = id;
  heart.addEventListener("click", () => {
    const prevCount = foundHearts.size;
    const wasNew = !foundHearts.has(id);
    foundHearts.add(id);
    saveStringList("love-story:hearts", foundHearts);
    updateHeartProgress();
    if (wasNew) {
      const rect = heart.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
    }
    const nowComplete = prevCount < heartButtons.length && foundHearts.size >= heartButtons.length;
    if (nowComplete) {
      playSoftChime();
      spawnSparkles(window.innerWidth / 2, window.innerHeight * 0.45, 22);
      announce("¡Encontraste los 10 corazones! Ya desbloqueaste tu carta de amor en el Capítulo 10 ♥", 5500);
    }
    const message =
      loveStory.heartMessages?.[index] ??
      "Mi sorpresa favorita es seguir construyendo esta historia a tu lado.";
    showStoryDialog(`Corazón secreto ${index + 1} (${foundHearts.size}/${heartButtons.length})`, message);
  });
});

findMissingHeartBtn?.addEventListener("click", () => {
  const missing = heartButtons.find((btn) => !foundHearts.has(btn.dataset.secretHeart ?? ""));
  if (!missing) return;
  const chapter = missing.closest(".chapter");
  chapter?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  heartButtons.forEach((btn) => btn.classList.remove("is-beacon"));
  missing.classList.add("is-beacon");
  window.setTimeout(() => missing.classList.remove("is-beacon"), 3800);
  announce("Aquí hay un corazón escondido ♥", 2800);
});
updateHeartProgress();

/* Christmas tree interactive ornaments (inline reveal + Next button, zero scroll jump) */
const treeLayer = $("#tree-ornaments");
const treeStar = $<SVGGElement>("#tree-star");
const treeMeterFill = $<HTMLElement>("#tree-meter-fill");
const treeReasonCard = $<HTMLElement>("#tree-reason-card");
const treeReasonStep = $<HTMLElement>("#tree-reason-step");
const treeReasonIcon = $<HTMLElement>("#tree-reason-icon");
const treeReasonTitle = $<HTMLElement>("#tree-reason-title");
const treeReasonMessage = $<HTMLElement>("#tree-reason-message");
const treeReasonImage = $<HTMLImageElement>("#tree-reason-image");
const treeReasonAudio = $<HTMLAudioElement>("#tree-reason-audio");
const treeNextBtn = $<HTMLButtonElement>("#tree-next-btn");
const foundOrnaments = new Set(readStringList("love-story:ornaments"));
const treeProgress = $("#tree-progress");
const treeComplete = $<HTMLElement>("#tree-complete");
const ornamentButtons: HTMLButtonElement[] = [];
let activeOrnamentIndex = -1;
const treeRows = [
  [50],
  [38, 62],
  [30, 50, 70],
  [25, 42, 58, 75],
  [35, 65],
];
const treePositions = treeRows.flatMap((row, rowIndex) =>
  row.map((x) => ({ x, y: [24, 36, 48, 60, 72][rowIndex] })),
);

function popInlineCard(card: HTMLElement | null) {
  if (!card || reducedMotion) return;
  card.classList.remove("is-pop");
  void card.offsetWidth;
  card.classList.add("is-pop");
}

function updateTreeProgress() {
  const total = loveStory.reasons.length;
  const count = foundOrnaments.size;
  if (treeProgress) treeProgress.textContent = `${count} de ${total} adornos descubiertos`;
  if (treeMeterFill) treeMeterFill.style.width = `${total === 0 ? 0 : Math.round((count / total) * 100)}%`;
  const complete = count >= total && total > 0;
  if (treeComplete) treeComplete.hidden = !complete;
  treeLayer?.classList.toggle("is-complete", complete);
  treeStar?.classList.toggle("is-lit", complete);
}

function selectOrnament(index: number) {
  const reason = loveStory.reasons[index];
  const ornament = ornamentButtons[index];
  if (!reason || !ornament) return;
  activeOrnamentIndex = index;
  playSoftChime();
  const prevCount = foundOrnaments.size;
  const wasNew = !foundOrnaments.has(reason.id);
  foundOrnaments.add(reason.id);
  ornamentButtons.forEach((btn) => btn.classList.toggle("is-active", btn === ornament));
  ornament.classList.add("is-found");
  ornament.setAttribute("aria-pressed", "true");
  saveStringList("love-story:ornaments", foundOrnaments);
  updateTreeProgress();
  if (treeReasonStep) treeReasonStep.textContent = `Luz ${index + 1} de ${loveStory.reasons.length}`;
  if (treeReasonIcon) treeReasonIcon.textContent = reason.icon;
  if (treeReasonTitle) treeReasonTitle.textContent = reason.title;
  if (treeReasonMessage) treeReasonMessage.textContent = reason.message;
  if (treeReasonImage) {
    treeReasonImage.hidden = !reason.image;
    if (reason.image) treeReasonImage.src = reason.image;
    else treeReasonImage.removeAttribute("src");
  }
  if (treeReasonAudio) {
    treeReasonAudio.pause();
    treeReasonAudio.hidden = !reason.audioSrc;
    if (reason.audioSrc) treeReasonAudio.src = reason.audioSrc;
    else treeReasonAudio.removeAttribute("src");
  }
  popInlineCard(treeReasonCard);
  if (wasNew) {
    const rect = ornament.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
  }
  if (prevCount < loveStory.reasons.length && foundOrnaments.size === loveStory.reasons.length) {
    if (treeStar) {
      const starRect = treeStar.getBoundingClientRect();
      spawnSparkles(starRect.left + starRect.width / 2, starRect.top + starRect.height / 2, 22);
    }
    announce("✨ ¡Iluminaste todo nuestro árbol de Navidad!");
  }
}

loveStory.reasons.forEach((reason, index) => {
  const position = treePositions[index];
  if (!treeLayer || !position) return;
  const ornament = document.createElement("button");
  ornament.type = "button";
  ornament.className = "ornament";
  ornament.textContent = reason.icon;
  ornament.style.setProperty("--x", `${position.x}%`);
  ornament.style.setProperty("--y", `${position.y}%`);
  ornament.setAttribute("aria-label", `Descubrir adorno: ${reason.title}`);
  ornament.setAttribute("aria-pressed", String(foundOrnaments.has(reason.id)));
  ornament.classList.toggle("is-found", foundOrnaments.has(reason.id));
  ornament.addEventListener("click", () => selectOrnament(index));
  ornamentButtons.push(ornament);
  treeLayer.append(ornament);
});
treeNextBtn?.addEventListener("click", () => {
  const total = loveStory.reasons.length;
  if (total === 0) return;
  const nextUndiscovered = loveStory.reasons.findIndex((r) => !foundOrnaments.has(r.id));
  const nextIdx = nextUndiscovered !== -1 ? nextUndiscovered : (activeOrnamentIndex + 1) % total;
  selectOrnament(nextIdx);
});
updateTreeProgress();

/* Constellation dreams (inline reveal + Next button, zero scroll jump) */
const foundDreams = new Set(readStringList("love-story:dreams"));
const starMap = $("#star-map");
const starProgress = $("#star-progress");
const dreamRevealCard = $<HTMLElement>("#dream-reveal-card");
const dreamRevealStep = $<HTMLElement>("#dream-reveal-step");
const dreamRevealTitle = $<HTMLElement>("#dream-reveal-title");
const dreamRevealMessage = $<HTMLElement>("#dream-reveal-message");
const dreamNextBtn = $<HTMLButtonElement>("#dream-next-btn");
const constellationLabel = $<HTMLElement>("#constellation-label");
const dreamButtons = $$<HTMLButtonElement>("[data-dream]");
let activeDreamIndex = -1;

function updateDreamProgress() {
  if (starProgress) {
    starProgress.textContent = `${foundDreams.size} de ${loveStory.dreams.length} sueños descubiertos`;
  }
  const complete = foundDreams.size === loveStory.dreams.length && loveStory.dreams.length > 0;
  starMap?.classList.toggle("is-complete", complete);
  if (constellationLabel) constellationLabel.hidden = !complete;
}

function selectDream(index: number) {
  const button = dreamButtons[index];
  if (!button) return;
  const dream = loveStory.dreams.find((item) => item.id === button.dataset.dream);
  if (!dream) return;
  activeDreamIndex = index;
  playSoftChime();
  const prevCount = foundDreams.size;
  const wasNew = !foundDreams.has(dream.id);
  foundDreams.add(dream.id);
  dreamButtons.forEach((btn) => btn.classList.toggle("is-active", btn === button));
  button.classList.add("is-found");
  button.setAttribute("aria-pressed", "true");
  saveStringList("love-story:dreams", foundDreams);
  updateDreamProgress();
  if (dreamRevealStep) dreamRevealStep.textContent = `Estrella ${index + 1} de ${dreamButtons.length}`;
  if (dreamRevealTitle) dreamRevealTitle.textContent = dream.title;
  if (dreamRevealMessage) dreamRevealMessage.textContent = dream.message;
  popInlineCard(dreamRevealCard);
  if (wasNew) {
    const rect = button.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
  }
  if (prevCount < loveStory.dreams.length && foundDreams.size === loveStory.dreams.length) {
    if (starMap) {
      const rect = starMap.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    }
    announce("✦ ¡Descubriste toda nuestra constelación!");
  }
}

dreamButtons.forEach((button, index) => {
  const dream = loveStory.dreams.find((item) => item.id === button.dataset.dream);
  if (!dream) return;
  button.classList.toggle("is-found", foundDreams.has(dream.id));
  button.setAttribute("aria-pressed", String(foundDreams.has(dream.id)));
  button.addEventListener("click", () => selectDream(index));
});
dreamNextBtn?.addEventListener("click", () => {
  const total = dreamButtons.length;
  if (total === 0) return;
  const nextUndiscovered = dreamButtons.findIndex((b) => !foundDreams.has(b.dataset.dream ?? ""));
  const nextIdx = nextUndiscovered !== -1 ? nextUndiscovered : (activeDreamIndex + 1) % total;
  selectDream(nextIdx);
});
updateDreamProgress();

/* Carousel pagination dots helper */
function setupCarouselDots(containerSelector: string, dotsSelector: string, counterSelector?: string) {
  const container = $<HTMLElement>(containerSelector);
  const dotsWrap = $<HTMLElement>(dotsSelector);
  const counterEl = counterSelector ? $<HTMLElement>(counterSelector) : null;
  if (!container || !dotsWrap) return;
  const items = Array.from(container.children) as HTMLElement[];
  if (items.length <= 1) return;

  const dots = items.map((item, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Ver elemento ${index + 1} de ${items.length}`);
    dot.setAttribute("aria-selected", String(index === 0));
    dot.addEventListener("click", () => {
      item.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
    });
    dotsWrap.append(dot);
    return dot;
  });

  const setActive = (index: number) => {
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
    if (counterEl) counterEl.textContent = `${index + 1} / ${items.length}`;
  };

  let rafId = 0;
  const updateFromScroll = () => {
    rafId = 0;
    const containerRect = container.getBoundingClientRect();
    const centerX = containerRect.left + containerRect.width / 2;
    let closestIndex = 0;
    let closestDist = Number.POSITIVE_INFINITY;
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      const itemCenter = rect.left + rect.width / 2;
      const dist = Math.abs(itemCenter - centerX);
      if (dist < closestDist) {
        closestDist = dist;
        closestIndex = index;
      }
    });
    setActive(closestIndex);
  };

  container.addEventListener(
    "scroll",
    () => {
      if (rafId === 0) rafId = window.requestAnimationFrame(updateFromScroll);
    },
    { passive: true },
  );
  setActive(0);
}

setupCarouselDots("#photo-gallery", "#album-dots");

/* Photo lightbox */
const photoViewer = $<HTMLElement>("#photo-viewer");
const viewerImage = $("#viewer-image") as HTMLImageElement | null;
const viewerCaption = $<HTMLElement>("#viewer-caption");
const viewerCount = $("#viewer-count");
let activePhoto = 0;

function showPhoto(index: number) {
  if (loveStory.photos.length === 0 || !viewerImage || !photoViewer) return;
  activePhoto = (index + loveStory.photos.length) % loveStory.photos.length;
  const photo = loveStory.photos[activePhoto];
  if (!photo) return;
  viewerImage.src = photo.src;
  viewerImage.alt = photo.alt;
  if (viewerCaption) {
    viewerCaption.textContent = photo.caption;
    viewerCaption.hidden = !photo.caption;
  }
  if (viewerCount) viewerCount.textContent = `${activePhoto + 1} / ${loveStory.photos.length}`;
}

$$<HTMLButtonElement>("[data-photo-index]").forEach((button) => {
  button.addEventListener("click", () => {
    showPhoto(Number(button.dataset.photoIndex) || 0);
    openOverlay(photoViewer);
  });
});
$("#previous-photo")?.addEventListener("click", () => showPhoto(activePhoto - 1));
$("#next-photo")?.addEventListener("click", () => showPhoto(activePhoto + 1));

let touchStartX = 0;
photoViewer?.addEventListener(
  "touchstart",
  (event) => {
    touchStartX = event.changedTouches[0]?.clientX ?? 0;
  },
  { passive: true },
);
photoViewer?.addEventListener(
  "touchend",
  (event) => {
    const endX = event.changedTouches[0]?.clientX ?? touchStartX;
    if (Math.abs(endX - touchStartX) < 45) return;
    showPhoto(activePhoto + (endX < touchStartX ? 1 : -1));
  },
  { passive: true },
);

document.addEventListener("keydown", (event) => {
  if (!photoViewer || photoViewer.hidden) return;
  if (event.key === "ArrowRight") showPhoto(activePhoto + 1);
  if (event.key === "ArrowLeft") showPhoto(activePhoto - 1);
});

/* Shared overlay close (buttons & backdrop) */
$$<HTMLElement>(".modal-overlay").forEach((overlay) => {
  $$<HTMLElement>("[data-close-dialog]", overlay).forEach((el) =>
    el.addEventListener("click", () => closeOverlay(overlay)),
  );
});

/* Prize Roulette + Redeemable/Downloadable Keepsake Voucher */
const savedVouchers = new Set(readStringList("love-story:vouchers"));
const dateWheel = $<SVGSVGElement>("#date-wheel");
const spinButton = $<HTMLButtonElement>("#spin-date");
const wonCard = $<HTMLElement>("#won-voucher-card");
const wonCode = $<HTMLElement>("#won-voucher-code");
const wonTitle = $<HTMLElement>("#date-result-title");
const wonDesc = $<HTMLElement>("#date-result");
const wonActions = $<HTMLElement>("#won-voucher-actions");
const wonStatus = $<HTMLElement>("#won-voucher-status");
const redeemWonBtn = $<HTMLButtonElement>("#redeem-won-voucher");
const saveWonBtn = $<HTMLButtonElement>("#save-won-voucher");
const redeemedTray = $<HTMLElement>("#redeemed-tray");
const redeemedList = $<HTMLElement>("#redeemed-list");

const roulettePrizes = loveStory.roulettePrizes;
let currentPrize: (typeof roulettePrizes)[number] | null = null;
let lastPlanIndex = -1;
let wheelAngle = 0;

function renderRedeemedTray() {
  if (!redeemedTray || !redeemedList) return;
  const redeemed = roulettePrizes.filter((p) => savedVouchers.has(p.code));
  redeemedTray.hidden = redeemed.length === 0;
  redeemedList.innerHTML = "";
  for (const prize of redeemed) {
    const pill = document.createElement("span");
    pill.className = "redeemed-pill";
    pill.textContent = `${prize.icon} ${prize.title}`;
    redeemedList.append(pill);
  }
}

function updateWonVoucherState() {
  if (!currentPrize) return;
  const redeemed = savedVouchers.has(currentPrize.code);
  wonCard?.classList.toggle("is-redeemed", redeemed);
  if (wonStatus) wonStatus.textContent = redeemed ? "Canjeado ♥" : "";
  if (redeemWonBtn) redeemWonBtn.textContent = redeemed ? "Deshacer canje" : "Canjear vale";
}

function exportPrizePng(prize: (typeof roulettePrizes)[number]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 680;
  const context = canvas.getContext("2d");
  if (!context) {
    announce("No se pudo crear la imagen de este vale.");
    return;
  }
  const bg = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, "#fdf6ec");
  bg.addColorStop(1, "#efe0c7");
  context.fillStyle = bg;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "#c9a05c";
  context.lineWidth = 4;
  context.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

  context.strokeStyle = "#e4c184";
  context.lineWidth = 2.5;
  context.setLineDash([12, 8]);
  context.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);
  context.setLineDash([]);

  context.fillStyle = "#8a293f";
  context.textAlign = "center";
  context.font = "600 22px sans-serif";
  context.fillText("✦   PREMIO DE LA RULETA   ✦", canvas.width / 2, 128);

  context.strokeStyle = "rgba(201, 160, 92, 0.55)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(310, 158);
  context.lineTo(canvas.width - 310, 158);
  context.stroke();

  context.fillStyle = "#3a1e24";
  context.font = "500 58px Georgia, serif";
  context.fillText(prize.title, canvas.width / 2, 265, 880);

  context.fillStyle = "#52433a";
  context.font = "400 28px Georgia, serif";
  const words = prize.description.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > 780 && line) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((text, index) => context.fillText(text, canvas.width / 2, 355 + index * 46));

  context.fillStyle = "#8a293f";
  context.font = "600 22px sans-serif";
  context.fillText(prize.code, canvas.width / 2, 535);
  context.fillStyle = "#8f6f41";
  context.font = "italic 24px Georgia, serif";
  context.fillText("Canjeable cuando tú quieras · ♥", canvas.width / 2, 582);

  canvas.toBlob((blob) => {
    if (!blob) {
      announce("No se pudo guardar la imagen del vale.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${prize.code.toLowerCase()}.png`;
    link.click();
    announce("Imagen del vale lista para guardar.");
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }, "image/png");
}

redeemWonBtn?.addEventListener("click", () => {
  if (!currentPrize) return;
  const nowRedeemed = !savedVouchers.has(currentPrize.code);
  if (nowRedeemed) savedVouchers.add(currentPrize.code);
  else savedVouchers.delete(currentPrize.code);
  saveStringList("love-story:vouchers", savedVouchers);
  updateWonVoucherState();
  renderRedeemedTray();
  if (nowRedeemed) {
    const rect = redeemWonBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
    announce(`¡Vale "${currentPrize.title}" canjeado! ♥`);
  }
});

saveWonBtn?.addEventListener("click", () => {
  if (currentPrize) exportPrizePng(currentPrize);
});

spinButton?.addEventListener("click", () => {
  if (roulettePrizes.length === 0 || !wonTitle || !wonDesc) return;
  let nextIndex = Math.floor(Math.random() * roulettePrizes.length);
  if (roulettePrizes.length > 1 && nextIndex === lastPlanIndex) {
    nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (roulettePrizes.length - 1))) % roulettePrizes.length;
  }
  lastPlanIndex = nextIndex;
  const prize = roulettePrizes[nextIndex];
  if (!prize) return;

  spinButton.disabled = true;
  spinButton.textContent = "Girando…";
  if (wonCode) wonCode.textContent = "•••";
  wonTitle.textContent = "Eligiendo tu premio…";
  wonDesc.textContent = "Un segundo…";
  if (wonActions) wonActions.hidden = true;
  if (wonStatus) wonStatus.textContent = "";
  wonCard?.classList.remove("is-redeemed");

  const sliceDeg = 360 / roulettePrizes.length;
  const currentMod = ((wheelAngle % 360) + 360) % 360;
  const jitter = (Math.random() - 0.5) * (sliceDeg * 0.42);
  const desiredMod = (((360 - (nextIndex * sliceDeg + sliceDeg / 2) + jitter) % 360) + 360) % 360;
  const delta = (desiredMod - currentMod + 360) % 360;
  wheelAngle += 1800 + delta;

  if (dateWheel) {
    dateWheel.style.transform = `rotate(${wheelAngle}deg)`;
  }

  const reveal = () => {
    currentPrize = prize;
    if (wonCode) wonCode.textContent = prize.code;
    wonTitle.textContent = `${prize.icon} ${prize.title}`;
    wonDesc.textContent = prize.description;
    if (wonActions) wonActions.hidden = false;
    updateWonVoucherState();
    popInlineCard(wonCard);
    spinButton.disabled = false;
    spinButton.textContent = "Girar de nuevo";
    playSoftChime();
    if (dateWheel) {
      const rect = dateWheel.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
    }
  };
  if (reducedMotion) reveal();
  else window.setTimeout(reveal, 4250);
});

renderRedeemedTray();

/* 2027 Time Capsule 4-unit countdown */
const capsuleEnvelope = $<HTMLElement>("#capsule-envelope");
const capsuleButton = $<HTMLButtonElement>("#open-capsule");
const capsuleNote = $<HTMLElement>("#capsule-note");
const capsuleCountdown = $("#capsule-countdown");
const capsuleDays = $("#capsule-days");
const capsuleHours = $("#capsule-hours");
const capsuleMinutes = $("#capsule-minutes");
const capsuleSeconds = $("#capsule-seconds");
const capsuleTarget = new Date(loveStory.capsule.opensAt);

function updateCapsuleCountdown() {
  const remaining = capsuleTarget.getTime() - Date.now();
  if (remaining <= 0) {
    if (capsuleDays) capsuleDays.textContent = "0";
    if (capsuleHours) capsuleHours.textContent = "00";
    if (capsuleMinutes) capsuleMinutes.textContent = "00";
    if (capsuleSeconds) capsuleSeconds.textContent = "00";
    if (capsuleCountdown) capsuleCountdown.textContent = "La Navidad de 2027 ya llegó.";
    return;
  }
  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);
  if (capsuleDays) capsuleDays.textContent = String(days);
  if (capsuleHours) capsuleHours.textContent = String(hours).padStart(2, "0");
  if (capsuleMinutes) capsuleMinutes.textContent = String(minutes).padStart(2, "0");
  if (capsuleSeconds) capsuleSeconds.textContent = String(seconds).padStart(2, "0");
  if (capsuleCountdown) {
    capsuleCountdown.textContent = `${days} días, ${hours} horas, ${minutes} minutos y ${seconds} segundos`;
  }
}
updateCapsuleCountdown();
window.setInterval(updateCapsuleCountdown, 1000);

const capsuleSeal = $<HTMLElement>("#capsule-seal");
capsuleButton?.addEventListener("click", () => {
  if (capsuleButton.dataset.locked === "true") {
    if (capsuleSeal && !reducedMotion) {
      capsuleSeal.classList.remove("is-shake");
      void capsuleSeal.offsetWidth;
      capsuleSeal.classList.add("is-shake");
    }
    announce("¡Todavía no, amor! 🔒 Esta cápsula solo se abrirá cuando yo la active el próximo año ♥", 4200);
    return;
  }
  const isOpen = capsuleNote?.hidden ?? true;
  if (capsuleNote) capsuleNote.hidden = !isOpen;
  capsuleEnvelope?.classList.toggle("is-open", isOpen);
  capsuleButton.setAttribute("aria-expanded", String(isOpen));
  capsuleButton.textContent = isOpen ? "Cerrar la cápsula" : "Abrir la cápsula";
  if (isOpen) {
    const rect = capsuleButton.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top, 12);
  }
});

/* Love letter envelope (unlocked only after all 10 hearts) */
letterButton?.addEventListener("click", () => {
  if (!finalLetter || !letterEnvelope) return;
  if (letterButton.dataset.locked === "true") {
    const remaining = Math.max(0, heartButtons.length - foundHearts.size);
    if (letterSeal && !reducedMotion) {
      letterSeal.classList.remove("is-shake");
      void letterSeal.offsetWidth;
      letterSeal.classList.add("is-shake");
    }
    announce(
      remaining === 1
        ? "Te falta solo 1 corazón para desbloquear tu carta ♥"
        : `Te faltan ${remaining} corazones para desbloquear tu carta ♥`,
      3800,
    );
    return;
  }
  const rect = letterEnvelope.getBoundingClientRect();
  spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
  finalLetter.hidden = false;
  letterEnvelope.hidden = true;
  letterButton.setAttribute("aria-expanded", "true");
  finalLetter.focus({ preventScroll: true });
  finalLetter.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
});
$("#read-letter")?.addEventListener("click", () => {
  finalLetter?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  finalLetter?.focus({ preventScroll: true });
});

/* Initials secret */
const initialsButton = $("[data-initials-secret]");
initialsButton?.addEventListener("click", () => {
  showStoryDialog(
    loveStory.initials,
    "Una pequeña constelación, hecha de dos iniciales y todos los sueños que todavía nos esperan.",
  );
});

/* Relationship counter with graceful timeless fallback */
const startDateText = loveStory.relationshipStart;
const counterHint = $("#counter-hint");
const counter = $<HTMLElement>("#relationship-counter");
const counterTimeless = $<HTMLElement>("#counter-timeless");

function parseLocalDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [yearText, monthText, dayText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

function updateRelationshipCounter(start: Date) {
  const duration = calendarDuration(start, new Date());
  if (!duration) {
    if (counterHint) counterHint.textContent = "La fecha de inicio está en el futuro.";
    if (counter) counter.hidden = true;
    if (counterTimeless) counterTimeless.hidden = false;
    return;
  }
  for (const [unit, value] of Object.entries(duration)) {
    const element = $(`[data-counter="${unit}"]`);
    if (element) element.textContent = String(value).padStart(2, "0");
  }
}

if (startDateText) {
  const startDate = parseLocalDate(startDateText);
  if (startDate) {
    if (counterHint) counterHint.textContent = "";
    if (counter) counter.hidden = false;
    if (counterTimeless) counterTimeless.hidden = true;
    updateRelationshipCounter(startDate);
    window.setInterval(() => updateRelationshipCounter(startDate), 1000);
  } else {
    if (counterHint) counterHint.textContent = "";
    if (counter) counter.hidden = true;
    if (counterTimeless) counterTimeless.hidden = false;
  }
} else {
  if (counterHint) counterHint.textContent = "";
  if (counter) counter.hidden = true;
  if (counterTimeless) counterTimeless.hidden = false;
}

/* Warm celesta / music-box audio synthesis */
const musicButton = $<HTMLButtonElement>("#toggle-music");
const musicAutoplayHint = $<HTMLElement>("#music-autoplay-hint");
const volumeControl = $<HTMLInputElement>("#volume-control");
const musicStatus = $("#music-status");
const volumeValue = $("#volume-value");
const audioTrack = $<HTMLAudioElement>("#music-track");
let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicFilter: BiquadFilterNode | null = null;
let musicTimer = 0;
let noteIndex = 0;
let musicIsPlaying = false;
let userPausedMusic = false;
let volume = readVolume();
if (volumeControl) volumeControl.value = String(volume);
if (volumeValue) volumeValue.textContent = `${Math.round(volume * 100)}%`;
if (audioTrack) audioTrack.volume = volume;
try {
  if (window.localStorage.getItem("love-story:music-enabled") === "true" && musicStatus) {
    musicStatus.textContent = "Tu preferencia está guardada; toca el botón para reproducir la melodía.";
  }
} catch (error) {
  storageWarning(error);
}

function ensureAudioGraph() {
  if (!window.AudioContext) throw new Error("Web Audio no está disponible en este navegador.");
  if (!audioContext) audioContext = new window.AudioContext();
  if (!musicFilter) {
    musicFilter = audioContext.createBiquadFilter();
    musicFilter.type = "lowpass";
    musicFilter.frequency.value = 2400;
    musicFilter.Q.value = 0.7;
  }
  if (!masterGain) {
    masterGain = audioContext.createGain();
    masterGain.gain.value = volume;
    musicFilter.connect(masterGain);
    masterGain.connect(audioContext.destination);
  }
}

function triggerMusicBoxTone(frequency: number, duration = 0.85, peak = 0.28) {
  if (!audioContext || !musicFilter || audioContext.state !== "running") return;
  const now = audioContext.currentTime;

  const fundamental = audioContext.createOscillator();
  const harmonic = audioContext.createOscillator();
  const env = audioContext.createGain();
  const harmGain = audioContext.createGain();

  fundamental.type = "triangle";
  fundamental.frequency.setValueAtTime(frequency, now);
  harmonic.type = "sine";
  harmonic.frequency.setValueAtTime(frequency * 2, now);

  harmGain.gain.setValueAtTime(0.18, now);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(peak, now + 0.025);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  fundamental.connect(env);
  harmonic.connect(harmGain);
  harmGain.connect(env);
  env.connect(musicFilter);

  fundamental.start(now);
  harmonic.start(now);
  fundamental.stop(now + duration + 0.04);
  harmonic.stop(now + duration + 0.04);
}

function playNote() {
  const frequency = loveStory.music.notes[noteIndex] ?? 659.25;
  triggerMusicBoxTone(frequency, 1.05, 0.26);
  noteIndex = (noteIndex + 1) % loveStory.music.notes.length;
}

function playSoftChime() {
  if (!loveStory.music.soundEffects) return;
  try {
    ensureAudioGraph();
    void audioContext
      ?.resume()
      .then(() => {
        triggerMusicBoxTone(987.77, 0.55, 0.14);
        if (!musicIsPlaying) window.setTimeout(() => void audioContext?.suspend(), 650);
      })
      .catch(() => {
        // Silent fallback on autoplay-restricted devices
      });
  } catch {
    // Web Audio unavailable
  }
}

function scheduleNote() {
  if (!musicIsPlaying || audioTrack) return;
  playNote();
  musicTimer = window.setTimeout(scheduleNote, 620);
}

async function setMusicPlaying(playing: boolean) {
  if (!musicButton) return;
  musicButton.disabled = true;
  try {
    if (playing) {
      let playedTrack = false;
      if (audioTrack) {
        audioTrack.volume = volume;
        try {
          await audioTrack.play();
          playedTrack = true;
        } catch (trackError) {
          console.warn("No se pudo reproducir el archivo de audio; usando melodía alternativa.", trackError);
        }
      }
      if (!playedTrack) {
        ensureAudioGraph();
        await audioContext?.resume();
        if (!audioContext || audioContext.state !== "running") {
          throw new Error("El navegador no pudo activar el audio.");
        }
        musicIsPlaying = true;
        scheduleNote();
      }
      musicIsPlaying = true;
      musicButton.classList.add("is-playing");
      musicButton.setAttribute("aria-pressed", "true");
      musicButton.setAttribute("aria-label", "Pausar Jingle Bells");
      if (musicAutoplayHint) musicAutoplayHint.hidden = true;
      if (musicStatus) musicStatus.textContent = "Reproduciendo: Jingle Bells";
      saveValue("love-story:music-enabled", "true");
    } else {
      musicIsPlaying = false;
      userPausedMusic = true;
      window.clearTimeout(musicTimer);
      if (audioTrack) audioTrack.pause();
      if (audioContext?.state === "running") await audioContext.suspend();
      musicButton.classList.remove("is-playing");
      musicButton.setAttribute("aria-pressed", "false");
      musicButton.setAttribute("aria-label", "Reproducir Jingle Bells");
      if (musicStatus) musicStatus.textContent = "Jingle Bells en pausa.";
      saveValue("love-story:music-enabled", "false");
    }
  } catch (error) {
    if (musicStatus) musicStatus.textContent = "No se pudo reproducir la música. Revisa los ajustes de audio.";
    console.error("No se pudo cambiar el estado de la música.", error);
  } finally {
    musicButton.disabled = false;
  }
}

musicButton?.addEventListener("click", () => {
  if (!musicIsPlaying) userPausedMusic = false;
  void setMusicPlaying(!musicIsPlaying);
});

/* Auto-start Jingle Bells on entry (with instant first-gesture unlock for iPhone Safari) */
let unlockListenersRemoved = false;
const removeUnlockListeners = () => {
  if (unlockListenersRemoved) return;
  unlockListenersRemoved = true;
  window.removeEventListener("click", onFirstGesture, true);
  window.removeEventListener("touchend", onFirstGesture, true);
  window.removeEventListener("keydown", onFirstGesture, true);
};

function tryAutoStartMusic() {
  if (!audioTrack || musicIsPlaying || userPausedMusic) return;
  audioTrack.volume = volume;
  const playPromise = audioTrack.play();
  if (!playPromise) return;
  playPromise
    .then(() => {
      musicIsPlaying = true;
      musicButton?.classList.add("is-playing");
      musicButton?.setAttribute("aria-pressed", "true");
      musicButton?.setAttribute("aria-label", "Pausar Jingle Bells");
      if (musicAutoplayHint) musicAutoplayHint.hidden = true;
      if (musicStatus) musicStatus.textContent = "Reproduciendo: Jingle Bells";
      removeUnlockListeners();
    })
    .catch(() => {
      // Browser blocked autoplay until first user gesture (normal on iPhone Safari)
    });
}

function onFirstGesture(event: Event) {
  if (musicIsPlaying || userPausedMusic) {
    removeUnlockListeners();
    return;
  }
  const target = event.target as Node | null;
  if (musicButton && target && musicButton.contains(target)) return;
  tryAutoStartMusic();
}

window.addEventListener("click", onFirstGesture, { capture: true, passive: true });
window.addEventListener("touchend", onFirstGesture, { capture: true, passive: true });
window.addEventListener("keydown", onFirstGesture, { capture: true, passive: true });
tryAutoStartMusic();

/* Festive 1-tap welcome gate so Jingle Bells starts immediately on iPhone 14 */
const welcomeGate = $<HTMLElement>("#welcome-gate");
const enterBtn = $<HTMLButtonElement>("#enter-experience");
if (welcomeGate && !welcomeGate.hidden) {
  document.body.classList.add("has-welcome-gate");
  const enterExperience = () => {
    if (welcomeGate.classList.contains("is-dismissed")) return;
    userPausedMusic = false;
    tryAutoStartMusic();
    if (enterBtn) {
      const rect = enterBtn.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
    }
    welcomeGate.classList.add("is-dismissed");
    document.body.classList.remove("has-welcome-gate");
    window.setTimeout(() => {
      welcomeGate.hidden = true;
    }, reducedMotion ? 0 : 560);
  };
  enterBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    enterExperience();
  });
  welcomeGate.addEventListener("click", enterExperience);
}
volumeControl?.addEventListener("input", () => {
  volume = Number(volumeControl.value);
  if (volumeValue) volumeValue.textContent = `${Math.round(volume * 100)}%`;
  if (masterGain) masterGain.gain.value = volume;
  if (audioTrack) audioTrack.volume = volume;
  saveValue("love-story:volume", String(volume));
});

const voiceAudio = $<HTMLAudioElement>("#voice-audio");
let previousMusicVolume = volume;
voiceAudio?.addEventListener("play", () => {
  previousMusicVolume = volume;
  if (audioTrack) audioTrack.volume = Math.min(volume, 0.06);
  if (masterGain) masterGain.gain.value = Math.min(volume, 0.06);
});
const restoreMusicVolume = () => {
  if (audioTrack) audioTrack.volume = previousMusicVolume;
  if (masterGain) masterGain.gain.value = previousMusicVolume;
};
voiceAudio?.addEventListener("pause", restoreMusicVolume);
voiceAudio?.addEventListener("ended", restoreMusicVolume);

/* Christmas Day surprise */
let christmasMomentShown = false;
function checkChristmasMoment() {
  const now = new Date();
  if (christmasMomentShown || now.getMonth() !== 11 || now.getDate() !== 25) return;
  const dateKey = `love-story:christmas-surprise:${now.getFullYear()}`;
  try {
    if (window.localStorage.getItem(dateKey) === "shown") {
      christmasMomentShown = true;
      return;
    }
    window.localStorage.setItem(dateKey, "shown");
  } catch (error) {
    storageWarning(error);
  }
  christmasMomentShown = true;
  announce("Feliz Navidad. Ojalá hoy esté lleno de pequeños momentos bonitos. ♥", 6000);
  spawnSparkles(window.innerWidth / 2, window.innerHeight * 0.45, 16);
}
checkChristmasMoment();
window.setInterval(checkChristmasMoment, 30_000);

/* Soft ivory & champagne-gold snowfall (iPhone 14 60fps tuned) */
const snowCanvas = $<HTMLCanvasElement>("#snow-canvas");
const snowContext = snowCanvas?.getContext("2d") ?? null;
if (snowCanvas && snowContext && loveStory.visual.snow && !reducedMotion) {
  type Snowflake = {
    x: number;
    y: number;
    radius: number;
    speed: number;
    swayAmp: number;
    swaySpeed: number;
    phase: number;
    alpha: number;
    color: string;
  };
  let snowflakes: Snowflake[] = [];
  let snowFrame = 0;
  let width = 0;
  let height = 0;
  let lastSnowTime = 0;

  const resizeCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    snowCanvas.width = Math.round(width * ratio);
    snowCanvas.height = Math.round(height * ratio);
    snowCanvas.style.width = `${width}px`;
    snowCanvas.style.height = `${height}px`;
    snowContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    const maxFlakes = width < 680 ? 28 : 42;
    snowflakes = Array.from({ length: maxFlakes }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.7 + Math.random() * 1.9,
      speed: 0.25 + Math.random() * 0.55,
      swayAmp: 0.12 + Math.random() * 0.28,
      swaySpeed: 0.0006 + Math.random() * 0.0008,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.45,
      color: i % 5 === 0 ? "#f8e3b7" : "#fdf6ec",
    }));
  };

  const drawSnow = (time: number) => {
    snowFrame = 0;
    if (document.visibilityState !== "visible") return;
    if (time - lastSnowTime < 32) {
      snowFrame = window.requestAnimationFrame(drawSnow);
      return;
    }
    lastSnowTime = time;
    snowContext.clearRect(0, 0, width, height);
    for (const flake of snowflakes) {
      snowContext.globalAlpha = flake.alpha;
      snowContext.fillStyle = flake.color;
      snowContext.beginPath();
      snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowContext.fill();
      flake.y += flake.speed;
      flake.x += Math.sin(time * flake.swaySpeed + flake.phase) * flake.swayAmp;
      if (flake.y > height + 4) {
        flake.y = -4;
        flake.x = Math.random() * width;
      }
      if (flake.x < -4) flake.x = width + 4;
      if (flake.x > width + 4) flake.x = -4;
    }
    snowContext.globalAlpha = 1;
    snowFrame = window.requestAnimationFrame(drawSnow);
  };

  const startSnow = () => {
    if (snowFrame === 0 && document.visibilityState === "visible") {
      snowFrame = window.requestAnimationFrame(drawSnow);
    }
  };
  const stopSnow = () => {
    if (snowFrame !== 0) window.cancelAnimationFrame(snowFrame);
    snowFrame = 0;
    snowContext.clearRect(0, 0, width, height);
  };

  resizeCanvas();
  startSnow();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") startSnow();
    else stopSnow();
  });
}
