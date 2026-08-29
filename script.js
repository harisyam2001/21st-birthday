/* Pastel Birthday Journey: standalone JavaScript. Edit the config object first, then add your own files next to index.html. */
/*
  ================= MEDIA CHECKLIST =================
  Save every file using this exact naming pattern — gif1, gif2, gif3... — and just drop it next to
  index.html. Keep whatever extension your file already has (.gif, .webp, .png, .mp4 for the video)
  and make sure the extension you save with matches the extension written in the config below.
  If you ever want to swap a picture, just save the new file with the SAME name and it updates itself.

   gif1   -> Welcome page: cake gif shown BEFORE she taps Yes
   gif2   -> Welcome page: cake gif shown AFTER she taps Yes (or after "Start the surprise")
   gif3   -> Balloon page: little mascot gif at the top
   gif4   -> Balloon page: optional extra gif #1 (leave blank in config until you have one)
   gif5   -> Balloon page: optional extra gif #2
   gif6   -> Balloon page: optional extra gif #3
   gif7   -> Balloon page: optional extra gif #4
   gif8   -> Cake page: pop-up gif when the cake is tapped
   gif9   -> Bouquet page: default flower gif shown before any heart is tapped
   gif10  -> Bouquet page: gif for heart #1
   gif11  -> Bouquet page: gif for heart #2
   gif12  -> Bouquet page: gif for heart #3
   gif13  -> Bouquet page: gif for heart #4
   gif14  -> Gift page: gif shown inside the gift box as it "opens"
   gif15  -> Gift page: pop-up gif (with fireworks) when the gift is tapped
   gif16  -> Puzzle page: pop-up gif when the heart puzzle is solved
   gif17  -> Final page: gif on the very last screen
  =====================================================
*/
const config = {
  recipient: "Anu", // Change this to her name.
  backgroundMusic: "gif-background-song.mp3", // Example: "gif-background-song.mp3"
  cakeGif: "gif1.gif", // Welcome page, before Yes
  cakeGifAfter: "gif2.webp", // Welcome page, after Yes / Start the surprise
  balloonGif: "gif3.webp", // Balloon page mascot
  balloonExtras: ["", "", "", ""], // Optional: fill with "gif4.gif", "gif5.gif", "gif6.gif", "gif7.gif" as you add them
  cakePopupGif: "gif8.webp", // Pops up when the cake is tapped
  bouquetGif: "gif9.webp", // Default bouquet image before any heart is tapped
  bouquetHeartGifs: ["gif10.webp", "gif11.webp", "gif12.webp", "gif13.webp"], // One gif per heart, in order
  giftGif: "gif14.gif", // Gif shown inside the gift box as it opens
  giftPopupGif: "gif15.webp", // Pops up (with fireworks) when the gift is tapped
  puzzleGif: "gif16.webp", // Pops up when the heart puzzle is solved
  finalGif: "gif17.webp", // Final page gif
  video: "birthday-video.mp4", // Example: "birthday-video.mp4"
  photos: ["photo-1.jpg", "photo-2.jpg", "photo-3.jpg", "photo-4.jpg"], // Example: "photo-1.jpg"
  songs: [
    { title: "Our song", subtitle: "The first song that i ever sang", audio: "audio1.mp3", cover: "cover1.jpg", accent: "#ffb3c9" },
    { title: "How i want to describe you", subtitle: "Even the most beautiful words fall short while describing you", audio: "audio2.mp3", cover: "cover2.jpg", accent: "#cbb7ff" },
    { title: "How it feels without seeing you", subtitle: "what to do need too see that smile ", audio: "audio3.mp3", cover: "cover3.jpg", accent: "#a9e6df" },
    { title: "How i want to treat you", subtitle: "I want to make that smile happen", audio: "audio4.mp3", cover: "cover4.jpg", accent: "#ffe199" },
    { title: "What my heart says each time you leaves ", subtitle: "May time stop while i am with you", audio: "audio5.mp3", cover: "cover5.jpg", accent: "#f6adc8" },
  ],
};

const balloonNotes = ["You make ordinary days sparkle.", "Your smile is my favorite surprise.", "You are lovely in every season.", "Life is better with you in it."];
const bouquetReasons = ["You turn tiny moments into beautiful memories.", "Your smile makes everything better.", "You are the safest place in my heart.", "You deserve a year full of soft, happy things."];
const letterLines = ["To my Dear Anu,", "Happy Birthday, my muttapuffs.", "Anu A very warm Happy birthday to you.Its a special day for you and i want you to be the happiest person in the world right now and I really want to show you that you are something and that you should be proud of.Not a lot of people are their like you an i am happy to found my diamond and my muttapuffs i want to see that smile.So on this special day for my special lady i wish an happy birthday to you and i want to say that i love you and i will always be there for you and i will always be your Majesty and I will always be your diamond and you will always be your everything.", "I hope this little surprise makes you smile, because you deserve all the happiness in the world.", "With all my love,", "Your Majesty."];
const finalLines = ["Lots of love for you Anu", "Once again, happy birthday Anu.", "You mean everything to me, and I hope this little surprise made you smile."];
const homeItems = [["balloons","✦","Pop balloons"],["cake","🎂","Make a wish"],["bouquet","♥","Pick a flower"],["gift","🎁","Open the gift"],["puzzle","★","Solve the heart"],["gallery","▧","See memories"]];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const backgroundAudio = $("#backgroundAudio");
const songAudio = $("#songAudio");
const video = $("#birthdayVideo");
let currentScreen = "welcome";
let muted = false;
let backgroundStarted = false;
let activeSong = null;
let yesAttempts = 0;
let yesMoveLocked = false;
let popped = 0;
let selectedPuzzle = null;
let puzzle = [2, 0, 3, 1];
let letterTimers = [];
let finalTimers = [];

function setMedia(id, src, fallbackId) {
  const media = $(id);
  const fallback = fallbackId ? $(fallbackId) : null;
  if (!src) return;
  media.src = src;
  media.classList.remove("hidden");
  if (fallback) fallback.classList.add("hidden");
  media.addEventListener("error", () => {
    media.classList.add("hidden");
    if (fallback) fallback.classList.remove("hidden");
  }, { once: true });
}

function setOptionalImage(selector, src, hideEl) {
  const img = $(selector);
  if (!src) { if (hideEl) hideEl.classList.add("hidden"); return; }
  img.src = src;
  img.onerror = () => { if (hideEl) hideEl.classList.add("hidden"); };
}

function popGif(src, altText) {
  if (!src) return;
  const overlay = $("#gifPopup");
  const img = $("#gifPopupImg");
  img.onerror = () => overlay.classList.add("hidden");
  img.src = src;
  img.alt = altText || "Surprise gif";
  overlay.classList.remove("hidden");
}

function closeGifPopup() {
  $("#gifPopup").classList.add("hidden");
}

function launchFireworks(count) {
  const layer = document.createElement("div");
  layer.className = "fireworks-layer";
  document.body.appendChild(layer);
  const colors = ["#ef6595", "#d93e76", "#aa94e4", "#87d0c4", "#f4b95b", "#ff8fb3"];
  const total = count || 30;
  for (let i = 0; i < total; i += 1) {
    const spark = document.createElement("i");
    spark.className = "firework";
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 160;
    spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    spark.style.left = `${40 + Math.random() * 20}%`;
    spark.style.top = `${28 + Math.random() * 24}%`;
    spark.style.color = colors[i % colors.length];
    spark.style.background = colors[i % colors.length];
    spark.style.animationDelay = `${Math.random() * 0.3}s`;
    layer.appendChild(spark);
  }
  setTimeout(() => layer.remove(), 1600);
}

function buildBalloonExtras() {
  const holder = $("#balloonExtras");
  const valid = config.balloonExtras.filter(Boolean);
  if (!valid.length) { holder.classList.add("hidden"); holder.innerHTML = ""; return; }
  holder.classList.remove("hidden");
  holder.innerHTML = valid.map((src, index) => `<img src="${src}" alt="Extra surprise gif ${index + 1}">`).join("");
  $$("#balloonExtras img").forEach((img) => img.addEventListener("error", () => img.remove(), { once: true }));
}

function applyConfig() {
  $$(".nameText").forEach((node) => node.textContent = config.recipient);
  $("#heroName").textContent = `${config.recipient}.`;
  if (config.backgroundMusic) backgroundAudio.src = config.backgroundMusic;
  setMedia("#bouquetGif", config.bouquetGif, "#bouquetFallback");
  setMedia("#giftGif", config.giftGif, "#giftFallback");
  setMedia("#finalGif", config.finalGif, "#finalFallback");
  // show the initial welcome cake GIF if available
  setMedia("#cakeGif", config.cakeGif, "#welcomeCakeFallback");
  setOptionalImage("#balloonMascotGif", config.balloonGif, $("#balloonMascot"));
  if (config.video) {
    video.src = config.video;
    video.classList.remove("hidden");
    $("#videoFallback").classList.add("hidden");
  }
}

function goTo(screen) {
  if (screen !== "letter") clearTimedLines(letterTimers);
  if (screen !== "final") clearTimedLines(finalTimers);
  if (screen !== "video") video.pause();
  $$(".screen").forEach((item) => item.classList.toggle("active", item.dataset.screen === screen));
  currentScreen = screen;
  if (screen !== "welcome" && screen !== "home" && screen !== "final") {
    backgroundStarted = true;
    resumeBackground();
  }
  if (screen === "letter") revealLetter();
  if (screen === "final") revealFinal();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resumeBackground() {
  if (!backgroundStarted || muted || !backgroundAudio.src || activeSong !== null || !video.paused) return;
  backgroundAudio.play().catch(() => undefined);
}

function pauseBackground() { backgroundAudio.pause(); }

function clearTimedLines(timers) {
  timers.forEach((timer) => clearTimeout(timer));
  timers.length = 0;
}

function setMuted(nextMuted) {
  muted = nextMuted;
  [backgroundAudio, songAudio, video].forEach((media) => { media.muted = muted; });
  $("#muteButton").textContent = muted ? "🔇" : "🔊";
  $("#muteButton").setAttribute("aria-label", muted ? "Turn sound on" : "Mute sound");
  if (!muted) resumeBackground();
}

function playChime() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context || muted) return;
  const audioContext = new Context();
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, audioContext.currentTime + index * .14);
    gain.gain.exponentialRampToValueAtTime(.11, audioContext.currentTime + index * .14 + .02);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + index * .14 + .32);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(audioContext.currentTime + index * .14); oscillator.stop(audioContext.currentTime + index * .14 + .35);
  });
  setTimeout(() => audioContext.close(), 1000);
}

function buildBalloons() {
  const colors = ["blue", "rose", "green", "purple"];
  $("#balloonGrid").innerHTML = balloonNotes.map((note, index) => `<button class="balloon-button" type="button" data-balloon="${index}"><span class="balloon ${colors[index]}"></span></button>`).join("");
  $$("[data-balloon]").forEach((button) => button.addEventListener("click", () => {
    if (button.classList.contains("popped")) return;
    button.classList.add("popped");
    button.insertAdjacentHTML("beforeend", `<span class="balloon-note">${balloonNotes[Number(button.dataset.balloon)]}</span>`);
    popped += 1;
    const remaining = 4 - popped;
    $("#balloonHint").textContent = remaining ? `${remaining} balloon${remaining === 1 ? "" : "s"} left to pop` : "Every little note is true.";
    if (!remaining) $("#balloonNext").classList.remove("hidden");
  }));
}

function buildReasons() {
  $("#reasonButtons").innerHTML = bouquetReasons.map((_, index) => `<button type="button" data-reason="${index}" aria-label="Reveal reason ${index + 1}">♥</button>`).join("");
  $$("[data-reason]").forEach((button) => button.addEventListener("click", () => {
    $$("[data-reason]").forEach((item) => item.classList.remove("active")); button.classList.add("active");
    const index = Number(button.dataset.reason);
    $("#reasonMessage").textContent = bouquetReasons[index];
    const heartGif = config.bouquetHeartGifs[index];
    if (heartGif) setMedia("#bouquetGif", heartGif, "#bouquetFallback");
  }));
}

function revealLetter() {
  clearTimedLines(letterTimers);
  const holder = $("#letterLines");
  holder.innerHTML = "";
  $("#letterNext").disabled = true;
  letterLines.forEach((line, lineIndex) => {
    const className = lineIndex === 0 ? "salutation" : lineIndex === letterLines.length - 1 ? "signature" : "";
    const text = line.replace("my love", config.recipient);
    const p = document.createElement("p");
    if (className) p.className = className;
    p.textContent = text;
    holder.appendChild(p);
    const delay = 300 + lineIndex * 750; // smooth, evenly-paced line by line fade-in
    letterTimers.push(setTimeout(() => {
      p.classList.add("show");
      if (lineIndex === letterLines.length - 1) $("#letterNext").disabled = false;
    }, delay));
  });
}

function revealFinal() {
  clearTimedLines(finalTimers);
  const holder = $("#finalLines"); holder.innerHTML = ""; $("#homeButton").disabled = true;
  finalLines.forEach((line, index) => finalTimers.push(setTimeout(() => {
    const className = index === 0 ? "final-line tag" : index === 1 ? "final-line big" : "final-line lead";
    holder.insertAdjacentHTML("beforeend", `<p class="${className}">${line.replace("my love", config.recipient)}</p>`);
    if (index === finalLines.length - 1) $("#homeButton").disabled = false;
  }, 300 + index * 1100)));
}

function renderPuzzle() {
  $("#puzzleGrid").innerHTML = puzzle.map((piece, index) => `<button type="button" class="puzzle-piece piece-${piece}" data-piece="${index}"><span>♥</span></button>`).join("");
  $$("[data-piece]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.piece);
    if (selectedPuzzle === null) { selectedPuzzle = index; button.classList.add("selected"); return; }
    if (selectedPuzzle === index) { selectedPuzzle = null; button.classList.remove("selected"); return; }
    [puzzle[selectedPuzzle], puzzle[index]] = [puzzle[index], puzzle[selectedPuzzle]];
    selectedPuzzle = null; renderPuzzle();
    if (puzzle.every((piece, pieceIndex) => piece === pieceIndex)) {
      $("#puzzleGrid").classList.add("solved"); $("#puzzleMessage").textContent = "Your heart belongs with me. ♥"; $("#puzzleNext").disabled = false; playChime();
      launchFireworks(); popGif(config.puzzleGif, "Puzzle solved gif");
    }
  }));
}

function buildGallery() {
  const captions = ["Our first favorite photo", "A tiny everyday memory", "A day I never want to forget", "One more reason I smile"];
  $("#galleryGrid").innerHTML = captions.map((caption, index) => config.photos[index] ? `<article class="photo"><img src="${config.photos[index]}" alt="${caption}"></article>` : `<article class="photo"><b>▧</b><span>${caption}</span><small>Add a photo</small></article>`).join("");
}

function buildSongs() {
  $("#songList").innerHTML = config.songs.map((song, index) => {
    const artwork = song.cover ? `<img class="cover" src="${song.cover}" alt="Cover art for ${song.title}">` : `<span class="disc" style="--accent:${song.accent}">▶</span>`;
    return `<button class="song" type="button" data-song="${index}">${artwork}<div><strong>${song.title}</strong><small>${song.subtitle}</small></div><b>↗</b></button>`;
  }).join("");
  $$("[data-song]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.song); const song = config.songs[index];
    if (activeSong === index) { finishForegroundSong(); return; }
    activeSong = index; pauseBackground(); $$(".song").forEach((item) => item.classList.remove("playing")); button.classList.add("playing");
    if (song.audio) {
      songAudio.src = song.audio; songAudio.currentTime = 0;
      songAudio.play().catch(() => finishForegroundSong());
    } else {
      playChime();
      setTimeout(() => finishForegroundSong(), 900);
    }
  }));
}

function finishForegroundSong() {
  songAudio.pause();
  activeSong = null;
  $$(".song").forEach((item) => item.classList.remove("playing"));
  resumeBackground();
}

function buildHome() {
  $("#homeCards").innerHTML = homeItems.map(([screen, icon, label]) => `<button type="button" data-home-screen="${screen}"><b>${icon}</b><span>${label}</span></button>`).join("");
  $$("[data-home-screen]").forEach((button) => button.addEventListener("click", () => goTo(button.dataset.homeScreen)));
}

function resetJourney() {
  popped = 0; puzzle = [2, 0, 3, 1]; selectedPuzzle = null; activeSong = null; yesAttempts = 0; yesMoveLocked = false;
  songAudio.pause(); video.pause(); buildBalloons(); buildReasons(); renderPuzzle();
  $("#yesArena").classList.remove("hidden"); $("#teaseCard").classList.add("hidden"); $("#yesButton").style.left = "50%"; $("#yesButton").style.top = "7px"; $("#yesButton").style.transform = "translateX(-50%)";
  $("#balloonNext").classList.add("hidden"); $("#balloonHint").textContent = "4 balloons left to pop";
  $("#cakeButton").classList.remove("wished"); $("#cakeButton span").classList.remove("hidden"); $("#cakeNext").disabled = true; $("#wishMessage").textContent = "Psst… the candles are waiting for you.";
  $("#giftButton").classList.remove("open"); $("#giftBurst").classList.add("hidden"); $("#giftMessage").textContent = "Tap the gift, birthday girl."; $("#giftNext").disabled = true; $("#puzzleNext").disabled = true; $("#puzzleMessage").textContent = "Tap two pieces to swap them.";
  $("#reasonMessage").textContent = "Choose a heart above the flowers.";
  setMedia("#bouquetGif", config.bouquetGif, "#bouquetFallback");
  closeGifPopup();
  goTo("welcome");
}

function wireEvents() {
  $("#muteButton").addEventListener("click", () => setMuted(!muted));
  $$("[data-next]").forEach((button) => button.addEventListener("click", () => goTo(button.dataset.next)));
  $$('[data-home]').forEach((button) => button.addEventListener("click", () => goTo("home")));
  $("#restartButton").addEventListener("click", resetJourney);
  $("#yesButton").addEventListener("mouseenter", moveYes);
  $("#yesButton").addEventListener("pointerdown", moveYes);
  $("#yesButton").addEventListener("touchstart", moveYes, { passive: false });
  $("#yesButton").addEventListener("click", handleYesClick);
  $("#cakeButton").addEventListener("click", () => { $("#cakeButton").classList.add("wished"); $("#cakeButton span").classList.add("hidden"); $("#wishMessage").textContent = "Your wish is already on its way. ✦"; $("#cakeNext").disabled = false; playChime(); popGif(config.cakePopupGif, "Birthday wish gif"); });
  $("#giftButton").addEventListener("click", () => { $("#giftButton").classList.add("open"); $("#giftBurst").classList.remove("hidden"); $("#giftMessage").textContent = "Inside: one enormous hug, a hundred little kisses, and a promise to keep making memories with you."; $("#giftNext").disabled = false; playChime(); launchFireworks(); popGif(config.giftPopupGif, "Gift surprise gif"); });
  $("#gifPopup").addEventListener("click", closeGifPopup);
  $("#startSurpriseButton").addEventListener("click", () => {
    showCakeGifAfter();
    $("#teaseCard").classList.add("hidden");
    setTimeout(() => goTo("intro"), 1600);
  });
  songAudio.addEventListener("ended", finishForegroundSong);
  songAudio.addEventListener("error", finishForegroundSong);
  video.addEventListener("play", () => { activeSong = null; songAudio.pause(); $$(".song").forEach((item) => item.classList.remove("playing")); pauseBackground(); });
  video.addEventListener("ended", resumeBackground); video.addEventListener("pause", () => { if (video.currentTime > 0 && !video.ended) resumeBackground(); });
  video.addEventListener("error", () => { video.classList.add("hidden"); $("#videoFallback").classList.remove("hidden"); resumeBackground(); });
}

function showCakeGifAfter() {
  const img = $("#cakeGif");
  const fallback = $("#welcomeCakeFallback");
  if (!config.cakeGifAfter) {
    console.warn("No cakeGifAfter configured");
    return;
  }
  const afterUrl = `./${config.cakeGifAfter}?t=${Date.now()}`;
  img.src = afterUrl;
  img.classList.remove("hidden");
  img.alt = "Birthday surprise after yes";
  if (fallback) fallback.classList.add("hidden");
}

function handleYesClick(event) {
  event?.preventDefault();
  const button = $("#yesButton");
  if (button.classList.contains("hidden")) return;

  showCakeGifAfter();
  $("#yesArena").classList.add("hidden");
  button.classList.add("hidden");

  setTimeout(() => {
    goTo("intro");
  }, 1600);
}

function moveYes(event) {
  event?.preventDefault();
  if (yesMoveLocked) return;
  yesMoveLocked = true;
  setTimeout(() => { yesMoveLocked = false; }, 140);
  yesAttempts += 1;
  if (yesAttempts >= 3) {
    $("#yesArena").classList.add("hidden");
    $("#teaseCard").classList.remove("hidden");
    return;
  }
  const x = Math.round(Math.random() * 190 - 95);
  const y = Math.round(Math.random() * 54);
  const button = $("#yesButton");
  button.style.left = `calc(50% + ${x}px)`;
  button.style.top = `${y}px`;
  button.style.transform = "translateX(-50%)";
}

applyConfig(); buildBalloons(); buildBalloonExtras(); buildReasons(); renderPuzzle(); buildGallery(); buildSongs(); buildHome(); wireEvents();