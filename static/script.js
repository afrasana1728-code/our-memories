document.addEventListener("DOMContentLoaded", () => {
  ensurePageCurtain();
  initFloatingHearts();
  initMusicToggle();
  initQuestionPage();
  initLetterPage();
  initQuizPage();
  initDateGate();
  initSmoothPageNavigation();
});

const BGM_SRC = "/static/bgm.mp3";
const TIME_KEY = "stepBgmTime";
const PLAY_KEY = "stepBgmPlaying";
const PAUSED_FOR_SONG_KEY = "pausedForSong";
const TRANSITION_MS = 650;

const bgm = new Audio(BGM_SRC);
bgm.loop = true;
bgm.volume = 0.18;
bgm.preload = "auto";

let bgmMetadataLoaded = false;
let pendingBgmTime = parseFloat(sessionStorage.getItem(TIME_KEY) || "0");
let letterTypingTimer = null;
let isNavigating = false;

function applyBgmSavedTime() {
  if (
    bgmMetadataLoaded &&
    !Number.isNaN(pendingBgmTime) &&
    pendingBgmTime > 0 &&
    Number.isFinite(bgm.duration) &&
    pendingBgmTime < bgm.duration
  ) {
    bgm.currentTime = pendingBgmTime;
    pendingBgmTime = 0;
  }
}

function saveBgmState() {
  const current = Number.isFinite(bgm.currentTime) ? bgm.currentTime : 0;
  sessionStorage.setItem(TIME_KEY, String(current));
  sessionStorage.setItem(PLAY_KEY, String(!bgm.paused));
}

function tryPlayBgm() {
  if (sessionStorage.getItem(PAUSED_FOR_SONG_KEY) === "true") {
    return Promise.resolve();
  }
  applyBgmSavedTime();
  return bgm
    .play()
    .then(() => {
      sessionStorage.setItem(PLAY_KEY, "true");
    })
    .catch(() => {});
}

bgm.addEventListener("loadedmetadata", () => {
  bgmMetadataLoaded = true;
  applyBgmSavedTime();

  const wasPlaying = sessionStorage.getItem(PLAY_KEY) === "true";
  const pausedForSong = sessionStorage.getItem(PAUSED_FOR_SONG_KEY) === "true";
  if (wasPlaying && !pausedForSong) {
    tryPlayBgm();
  }
});

function startBgmOnFirstInteraction() {
  if (sessionStorage.getItem(PAUSED_FOR_SONG_KEY) === "true") {
    return;
  }
  if (bgm.paused) {
    tryPlayBgm();
  }
}

document.addEventListener("pointerdown", startBgmOnFirstInteraction, { passive: true });
document.addEventListener("keydown", startBgmOnFirstInteraction);

window.addEventListener("pageshow", () => {
  pendingBgmTime = parseFloat(sessionStorage.getItem(TIME_KEY) || "0");
  const wasPlaying = sessionStorage.getItem(PLAY_KEY) === "true";
  const pausedForSong = sessionStorage.getItem(PAUSED_FOR_SONG_KEY) === "true";
  if (wasPlaying && !pausedForSong && bgm.paused) {
    tryPlayBgm();
  }
});

window.stepBgm = {
  pauseForSong() {
    sessionStorage.setItem(PAUSED_FOR_SONG_KEY, "true");
    saveBgmState();
    bgm.pause();
  },
  resumeAfterSong() {
    sessionStorage.setItem(PAUSED_FOR_SONG_KEY, "false");
    sessionStorage.setItem(PLAY_KEY, "true");
    tryPlayBgm();
  },
  setVolume(vol) {
    bgm.volume = Math.max(0, Math.min(1, Number(vol) || 0.18));
  }
};

setInterval(() => {
  if (!bgm.paused) {
    saveBgmState();
  }
}, 500);

window.addEventListener("pagehide", saveBgmState);
window.addEventListener("beforeunload", saveBgmState);

function bindForeverSongSync() {
  const songAudio = document.getElementById("bgMusic");
  if (!songAudio || songAudio.dataset.bgmSyncBound === "true") return;
  songAudio.dataset.bgmSyncBound = "true";

  songAudio.addEventListener("play", () => {
    if (window.stepBgm) window.stepBgm.pauseForSong();
  });
  songAudio.addEventListener("pause", () => {
    if (!songAudio.ended && window.stepBgm) window.stepBgm.resumeAfterSong();
  });
  songAudio.addEventListener("ended", () => {
    if (window.stepBgm) window.stepBgm.resumeAfterSong();
  });
}

function initDateGate() {
  const enterBtn = document.getElementById("enterWorldBtn");
  const yourDob = document.getElementById("yourDob");
  const myDob = document.getElementById("myDob");
  const ourDate = document.getElementById("ourDate");
  const errorEl = document.getElementById("gateError");

  if (!enterBtn || !yourDob || !myDob || !ourDate) return;
  if (enterBtn.dataset.gateBound === "true") return;
  enterBtn.dataset.gateBound = "true";

  const CORRECT_DATES = {
    yourDob: "2005-05-18",
    myDob: "2005-05-28",
    ourDate: "2026-11-21"
  };

  enterBtn.addEventListener(
    "click",
    (e) => {
      const isValid =
        yourDob.value === CORRECT_DATES.yourDob &&
        myDob.value === CORRECT_DATES.myDob &&
        ourDate.value === CORRECT_DATES.ourDate;

      if (!isValid) {
        e.preventDefault();
        e.stopImmediatePropagation();

        if (errorEl) {
          errorEl.textContent =
            "Oops! One or more dates don't match. Please enter all three dates correctly.";
          errorEl.style.display = "block";
        }
        return;
      }

      if (errorEl) {
        errorEl.style.display = "none";
      }
      sessionStorage.setItem("gateUnlocked", "true");
    },
    true
  );
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensurePageCurtain() {
  let curtain = document.getElementById("pageCurtain");
  if (curtain) return curtain;

  curtain = document.createElement("div");
  curtain.id = "pageCurtain";
  curtain.className = "page-curtain";
  curtain.setAttribute("aria-hidden", "true");
  curtain.innerHTML =
    '<div class="page-curtain-mark">✦</div>' +
    '<div class="page-curtain-text">Next chapter...</div>';
  document.body.appendChild(curtain);
  return curtain;
}

function rebindPageScripts() {
  openedReasons = 0;
  initMusicToggle();
  initQuestionPage();
  initLetterPage();
  initQuizPage();
  initDateGate();
  bindForeverSongSync();
}

async function transitionToUrl(urlObj, pushState = true) {
  if (isNavigating) return;
  isNavigating = true;

  const curtain = ensurePageCurtain();

  try {
    curtain.classList.remove("is-revealing");
    void curtain.offsetWidth;
    curtain.classList.add("is-covering");

    const fetchPromise = fetch(urlObj.pathname + urlObj.search, { cache: "no-store" });
    await wait(TRANSITION_MS);
    const res = await fetchPromise;

    if (!res.ok) {
      window.location.href = urlObj.href;
      return;
    }

    const html = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const newContainer = doc.querySelector(".container");
    const latestContainer = document.querySelector(".container");

    if (!newContainer || !latestContainer) {
      window.location.href = urlObj.href;
      return;
    }

    newContainer.style.opacity = "0";
    newContainer.style.transform = "scale(0.96) translateY(14px)";

    latestContainer.replaceWith(newContainer);
    document.title = doc.title || document.title;
    window.scrollTo({ top: 0, behavior: "instant" });

    if (pushState) {
      window.history.pushState({}, "", urlObj.pathname + urlObj.search);
    }

    if (!urlObj.pathname.includes("forever")) {
      sessionStorage.setItem(PAUSED_FOR_SONG_KEY, "false");
      if (bgm.paused) tryPlayBgm();
    }

    rebindPageScripts();
    await wait(160);

    curtain.classList.remove("is-covering");
    void curtain.offsetWidth;
    curtain.classList.add("is-revealing");

    requestAnimationFrame(() => {
      newContainer.style.transition =
        "opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
      newContainer.style.opacity = "1";
      newContainer.style.transform = "scale(1) translateY(0)";
    });

    await wait(650);
    curtain.classList.remove("is-revealing");
    newContainer.style.transition = "";
    newContainer.style.transform = "";
  } catch (_) {
    window.location.href = urlObj.href;
  } finally {
    isNavigating = false;
  }
}

function initSmoothPageNavigation() {
  bindForeverSongSync();

  document.addEventListener("click", async (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;

    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      link.target === "_blank"
    ) {
      return;
    }

    const url = new URL(link.href, window.location.origin);
    if (url.origin !== window.location.origin) return;

    e.preventDefault();

    if (sessionStorage.getItem(PAUSED_FOR_SONG_KEY) !== "true" && bgm.paused) {
      tryPlayBgm();
    }

    await transitionToUrl(url, true);
  });

  window.addEventListener("popstate", async () => {
    const url = new URL(window.location.href);
    await transitionToUrl(url, false);
  });
}

function initFloatingHearts() {
  const layer = document.getElementById("floatingHearts");
  if (!layer || layer.dataset.heartsStarted === "true") return;
  layer.dataset.heartsStarted = "true";

  const icons = ["♥", "♡", "✿", "✦"];
  setInterval(() => {
    const heart = document.createElement("span");
    heart.className = "heart-item";
    heart.textContent = icons[Math.floor(Math.random() * icons.length)];
    heart.style.left = Math.random() * 100 + "vw";
    heart.style.fontSize = 14 + Math.random() * 16 + "px";
    const duration = 5 + Math.random() * 4;
    heart.style.animationDuration = duration + "s";
    layer.appendChild(heart);

    setTimeout(() => heart.remove(), duration * 1000);
  }, 650);
}

function initMusicToggle() {
  const btn = document.getElementById("musicToggleBtn");
  const audio = document.getElementById("bgMusic");
  if (!btn || !audio || btn.dataset.bound === "true") return;
  btn.dataset.bound = "true";

  btn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        if (window.stepBgm) window.stepBgm.pauseForSong();
        await audio.play();
        btn.textContent = "🎵 Music: On";
      } catch (err) {
        btn.textContent = "🎵 Add song.mp3";
      }
    } else {
      audio.pause();
      btn.textContent = "🎵 Music: Off";
      if (window.stepBgm) window.stepBgm.resumeAfterSong();
    }
  });
}

function initQuestionPage() {
  const noBtn = document.getElementById("noBtn");
  const msgEl = document.getElementById("questionSub");
  if (!noBtn || !msgEl || noBtn.dataset.bound === "true") return;
  noBtn.dataset.bound = "true";

  const replies = [
    "Adada! 'No' solladeenga, ulla cute surprise irukku!",
    "Oru vaatti 'Yes' click panni paarungalen 🥺",
    "Seri seri, 'Yes' button-a thottu ulla vaanga 😊"
  ];
  let idx = 0;

  noBtn.addEventListener("click", () => {
    msgEl.textContent = replies[Math.min(idx, replies.length - 1)];
    idx++;
  });
}

let openedReasons = 0;
function revealReason(cardEl) {
  if (!cardEl || cardEl.classList.contains("open")) return;
  cardEl.classList.add("open");
  cardEl.innerHTML =
    '<span class="reason-badge">♥ Unlocked</span>' +
    '<p class="reason-text">' +
    cardEl.dataset.reason +
    "</p>";
  openedReasons++;
  const counter = document.getElementById("reasonCounter");
  if (counter) counter.textContent = openedReasons;
  if (openedReasons >= 10) {
    const doneEl = document.getElementById("allReasonsDone");
    if (doneEl) doneEl.style.display = "block";
  }
}

function initLetterPage() {
  const target = document.getElementById("letterText");
  if (!target) return;

  if (letterTypingTimer) {
    clearTimeout(letterTypingTimer);
    letterTypingTimer = null;
  }

  const fullText = `My dearest love,

If I ever tried to count all the ways you mean everything to me,
I would run out of time long before I ran out of feelings.
You are not just someone I love in this world,
you have quietly become my whole world.
Every morning starts with you in my thoughts,
and every night ends with a prayer for your happiness.
When life gets heavy and noisy,
your presence is the calm that holds me together.
You make ordinary days feel warm, safe, and worth living.
Even in silence, sitting next to you feels like home.
I love the little things about you that nobody else notices.
I love how you care, how you try, and how real you are.
Whenever I feel weak or lost,
just knowing you exist gives me strength to keep going.
You have seen my softer side, my worries, and my dreams,
and still you stayed with a heart so gentle.
Sometimes my eyes well up just thinking how lucky I am
to have found someone like you in this lifetime.
If I had to choose again in every single universe,
in every timeline, in every lifetime,
it would still be you—only you, always you.
You are my favorite person, my safest place,
my loudest smile, and my quietest comfort.
I promise to stand beside you when skies are bright,
and hold your hand even tighter when storms arrive.
No distance, no busy day, and no passing time
can ever reduce the space you hold in my heart.
You are my beginning, my present, and every tomorrow I wish for.
Thank you for simply being you and loving me the way you do.
You are my everything, today and forever.

Yours endlessly,
With all my heart`;

  target.textContent = "";
  let i = 0;
  function typeNext() {
    if (i < fullText.length) {
      target.textContent += fullText.charAt(i);
      i++;
      letterTypingTimer = setTimeout(typeNext, 14);
    }
  }
  typeNext();
}

function initQuizPage() {
  const form = document.getElementById("quizForm");
  if (!form || form.dataset.bound === "true") return;
  form.dataset.bound = "true";

  const totalQ = Number(form.dataset.total || 0);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const answers = [];
    for (let i = 0; i < totalQ; i++) {
      const chosen = form.querySelector(`input[name="q${i}"]:checked`);
      answers.push(chosen ? Number(chosen.value) : null);
    }

    const res = await fetch("/api/quiz-submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers })
    });
    const data = await res.json();

    data.feedback.forEach((fb, idx) => {
      const replyEl = document.getElementById(`reply${idx}`);
      if (replyEl) {
        replyEl.textContent = "♥ " + fb.reply;
      }
    });

    const scoreEl = document.getElementById("quizScore");
    if (scoreEl) {
      scoreEl.textContent = `Answered ${data.answered} / ${data.total} questions with love 💖`;
    }
  });
}

function openGiftBox() {
  const box = document.getElementById("giftBox");
  const hint = document.getElementById("surpriseHint");
  const reveal = document.getElementById("surpriseReveal");
  if (box) box.textContent = "✨";
  if (hint) hint.textContent = "Your secret message has been unlocked.";
  if (reveal) reveal.style.display = "block";
}