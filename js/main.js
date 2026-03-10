/* Globals & state */
const screens = {
  intro: document.getElementById("intro-screen"),
  task: document.getElementById("task-screen"),
  final: document.getElementById("final-screen"),
};

const duckTextEl = document.getElementById("duck-text");
const duckCharacterEl = document.querySelector(".duck-character");
const nameForm = document.getElementById("name-form");
const userNameInput = document.getElementById("user-name");
const statusPill = document.getElementById("status-pill");
const themeToggleBtn = document.getElementById("theme-toggle");
const taskTitleEl = document.getElementById("task-title");
const taskDescriptionEl = document.getElementById("task-description");
const taskContentEl = document.getElementById("task-content");
const taskContinueBtn = document.getElementById("task-continue-btn");
const scanOutputEl = document.getElementById("scan-output");
const consoleOutputEl = document.getElementById("console-output");
const pookieMeterFill = document.getElementById("pookie-meter-fill");
const pookieMeterLabel = document.getElementById("pookie-meter-label");
const finalMessageText = document.getElementById("final-message-text");
const sparkleLayer = document.getElementById("sparkle-layer");
const heartsContainer = document.getElementById("floating-hearts-container");
const confettiLayer = document.getElementById("confetti-layer");
const videoOverlay = document.getElementById("video-overlay");
const prankVideo = document.getElementById("prank-video");
const rickrollAudio = document.getElementById("rickroll-audio");
const backgroundAudio = document.getElementById("background-audio");

let userName = "pookie";
let currentTaskIndex = 0;
let verificationProgress = 0;
let themeMode = "cute";
let isIntroDone = false;
let heartsIntervalId;
const isTouchDevice =
  window.matchMedia &&
  window.matchMedia("(pointer: coarse)").matches ||
  "ontouchstart" in window;

/* ---------- Typewriter & duck voice ---------- */
function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const quackyVoice = voices.find((v) =>
    /child|kid|female|girl|english/i.test(v.name + v.lang)
  );
  if (quackyVoice) {
    utterance.voice = quackyVoice;
  }
  utterance.pitch = 1.6;
  utterance.rate = 1.15;

  utterance.onstart = () => {
    duckCharacterEl.classList.add("duck-speaking");
  };
  utterance.onend = () => {
    duckCharacterEl.classList.remove("duck-speaking");
  };

  window.speechSynthesis.speak(utterance);
}

function typeText(element, text, speed = 28, speak = false) {
  return new Promise((resolve) => {
    let index = 0;
    element.textContent = "";
    if (speak) {
      // small delay to sync visual with voice
      setTimeout(() => speakText(text), 120);
    }
    function step() {
      if (index <= text.length) {
        element.textContent = text.slice(0, index);
        index += 1;
        setTimeout(step, speed);
      } else {
        duckCharacterEl.classList.remove("duck-speaking");
        resolve();
      }
    }
    step();
  });
}

/* ---------- Background hearts & sparkles ---------- */
function spawnHeart() {
  const heart = document.createElement("div");
  heart.className = "heart";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.animationDuration = `${7 + Math.random() * 5}s`;
  heartsContainer.appendChild(heart);
  setTimeout(() => heart.remove(), 12000);
}

function startHearts() {
  if (heartsIntervalId) clearInterval(heartsIntervalId);
  heartsIntervalId = setInterval(spawnHeart, 900);
  for (let i = 0; i < 8; i += 1) {
    setTimeout(spawnHeart, i * 350);
  }
}

function attachSparkleCursor() {
  window.addEventListener("pointermove", (event) => {
    const sparkle = document.createElement("div");
    sparkle.className = "sparkle";
    sparkle.style.left = `${event.clientX}px`;
    sparkle.style.top = `${event.clientY}px`;
    sparkleLayer.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 700);
  });
}

/* ---------- Task system ---------- */
const tasks = [];

function registerTasks() {
  // Task 0: click button 10 times (with light annoyance)
  tasks.push({
    id: "clicker",
    title: "Tap to Prove Your Cuteness",
    description: "Click the button 10 times. Totally normal verification procedure.",
    setup(onComplete) {
      let clicks = 0;
      const wrapper = document.createElement("div");
      wrapper.className = "clicker-task";

      const countLabel = document.createElement("div");
      countLabel.className = "clicker-count";
      countLabel.textContent = "0 / 10 taps";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn primary-btn annoying-button";
      button.textContent = "Tap me gently";

      button.addEventListener("pointerdown", () => {
        // On touch, make the button jump away more aggressively for ragebait
        if (isTouchDevice && clicks >= 6 && clicks < 10) {
          const rect = wrapper.getBoundingClientRect();
          const offsetX = (Math.random() - 0.5) * rect.width * 0.6;
          const offsetY = (Math.random() - 0.5) * rect.height * 0.6;
          button.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        }

        clicks += 1;
        if (clicks < 10) {
          countLabel.textContent = `${clicks} / 10 taps`;
        } else if (clicks === 10) {
          countLabel.textContent = "10 / 10 taps – okay wow.";
          onComplete();
        } else {
          countLabel.textContent = `${clicks} / 10 taps (you really went for it)`;
        }
      });

      if (!isTouchDevice) {
        button.addEventListener("pointerenter", () => {
          if (clicks >= 6 && clicks < 10) {
            const xOffset = (Math.random() - 0.5) * 80;
            const yOffset = (Math.random() - 0.5) * 40;
            button.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
          }
        });
      }

      wrapper.appendChild(countLabel);
      wrapper.appendChild(button);
      taskContentEl.innerHTML = "";
      taskContentEl.appendChild(wrapper);
    },
  });

  // Task 1: hold to charge (better for mobile)
  tasks.push({
    id: "hold",
    title: "Hold to Charge Pookie Energy",
    description: "Press and hold the button until the bar fills up. No letting go.",
    setup(onComplete) {
      const wrapper = document.createElement("div");
      wrapper.className = "fake-loader";

      const label = document.createElement("div");
      label.className = "fake-loader-label";
      label.textContent = "Hold to charge your pookie aura.";

      const bar = document.createElement("div");
      bar.className = "fake-loader-bar";

      const inner = document.createElement("div");
      inner.className = "fake-loader-inner";
      bar.appendChild(inner);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn primary-btn";
      button.textContent = "Press & hold";

      let progress = 0;
      let intervalId = null;

      const startHolding = () => {
        if (intervalId) return;
        button.textContent = "Don't let go…";
        intervalId = setInterval(() => {
          progress += 3;
          if (progress >= 100) {
            progress = 100;
            inner.style.width = `${progress}%`;
            clearInterval(intervalId);
            intervalId = null;
            button.textContent = "Charged ✅";
            onComplete();
          } else {
            inner.style.width = `${progress}%`;
          }
        }, 120);
      };

      const stopHolding = () => {
        if (!intervalId || progress >= 100) return;
        clearInterval(intervalId);
        intervalId = null;
        progress = Math.max(0, progress - 25);
        inner.style.width = `${progress}%`;
        button.textContent = "You let go?? Try again.";
      };

      button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        startHolding();
      });
      window.addEventListener("pointerup", stopHolding);
      window.addEventListener("pointercancel", stopHolding);

      taskContentEl.innerHTML = "";
      wrapper.appendChild(label);
      wrapper.appendChild(bar);
      wrapper.appendChild(button);
      taskContentEl.appendChild(wrapper);
    },
  });

  // Task 2: fake captcha
  tasks.push({
    id: "captcha",
    title: "Totally Serious CAPTCHA",
    description: "Type the letters you see. We definitely aren't ignoring your answer.",
    setup(onComplete) {
      const box = document.createElement("div");
      box.className = "captcha-box";

      const captchaImage = document.createElement("div");
      captchaImage.className = "captcha-image";
      const token = "POOKIE";
      captchaImage.textContent = token;

      const inputRow = document.createElement("div");
      inputRow.className = "captcha-input-row";

      const input = document.createElement("input");
      input.placeholder = "Enter text";

      const refreshBtn = document.createElement("button");
      refreshBtn.type = "button";
      refreshBtn.className = "btn ghost-btn";
      refreshBtn.textContent = "↻";

      refreshBtn.addEventListener("click", () => {
        captchaImage.style.transform = "skewX(-10deg) rotate(-2deg)";
        setTimeout(() => {
          captchaImage.style.transform = "skewX(-6deg) rotate(-1deg)";
        }, 300);
      });

      input.addEventListener("input", () => {
        if (input.value.length >= token.length) {
          setTimeout(onComplete, 400);
        }
      });

      inputRow.appendChild(input);
      inputRow.appendChild(refreshBtn);

      const footer = document.createElement("div");
      footer.style.fontSize = "0.75rem";
      footer.style.opacity = "0.8";
      footer.textContent = "Verifying you are not a boring NPC…";

      box.appendChild(captchaImage);
      box.appendChild(inputRow);
      box.appendChild(footer);

      taskContentEl.innerHTML = "";
      taskContentEl.appendChild(box);
    },
  });

  // Task 3: mash random keys
  tasks.push({
    id: "keys",
    title: "Keyboard Smash Certification",
    description: "On desktop: mash random keys. On phone: tap the box like your life depends on it.",
    setup(onComplete) {
      const wrapper = document.createElement("div");
      wrapper.className = "key-mash-task";

      const box = document.createElement("div");
      box.className = "key-mash-box";
      box.textContent = isTouchDevice
        ? "Tap here repeatedly with chaotic energy."
        : "Click here and then smash your keyboard with love.";

      const countLabel = document.createElement("div");
      countLabel.className = "clicker-count";
      countLabel.textContent = "0 / 25 key presses";

      let count = 0;

      if (isTouchDevice) {
        // Mobile: treat taps as smashes so we don't rely on the software keyboard.
        box.addEventListener("pointerdown", () => {
          count += 1;
          if (count < 25) {
            countLabel.textContent = `${count} / 25 taps`;
          } else if (count === 25) {
            countLabel.textContent = "25 / 25 taps – certified chaos.";
            onComplete();
          } else {
            countLabel.textContent = `${count} / 25 (now you're just farming stats)`;
          }
        });
      } else {
        let active = false;
        box.tabIndex = 0;
        box.addEventListener("focus", () => {
          active = true;
        });
        box.addEventListener("blur", () => {
          active = false;
        });

        box.addEventListener("keydown", (event) => {
          if (!active) return;
          if (event.key.length === 1 || event.key === "Spacebar" || event.key === " ") {
            count += 1;
            if (count < 25) {
              countLabel.textContent = `${count} / 25 key presses`;
            } else if (count === 25) {
              countLabel.textContent = "25 / 25 key presses – wow.";
              onComplete();
            } else {
              countLabel.textContent = `${count} / 25 (now you're just showing off)`;
            }
          }
        });
      }

      wrapper.appendChild(box);
      wrapper.appendChild(countLabel);
      taskContentEl.innerHTML = "";
      taskContentEl.appendChild(wrapper);
    },
  });

  // Task 4: drag slider
  tasks.push({
    id: "slider",
    title: "Pookie Intensity Slider",
    description: "Drag the slider all the way to maximum pookie.",
    setup(onComplete) {
      const wrapper = document.createElement("div");
      wrapper.className = "slider-task";

      const label = document.createElement("div");
      label.textContent = "Pookie level preference:";

      const slider = document.createElement("input");
      slider.type = "range";
      slider.min = "0";
      slider.max = "100";
      slider.value = "0";

      const valueLabel = document.createElement("div");
      valueLabel.className = "clicker-count";
      valueLabel.textContent = "0% – tragically normal";

      slider.addEventListener("input", () => {
        const value = Number(slider.value);
        if (value < 30) valueLabel.textContent = `${value}% – still warming up`;
        else if (value < 70) valueLabel.textContent = `${value}% – respectable pookie energy`;
        else if (value < 95) valueLabel.textContent = `${value}% – dangerously adorable`;
        else if (value < 100) valueLabel.textContent = `${value}% – almost illegal levels`;

        if (value >= 100) {
          valueLabel.textContent = "100% – the government is now aware.";
          onComplete();
        }
      });

      wrapper.appendChild(label);
      wrapper.appendChild(slider);
      wrapper.appendChild(valueLabel);

      taskContentEl.innerHTML = "";
      taskContentEl.appendChild(wrapper);
    },
  });

  // Task 5: fake loading bar with trolling behavior
  tasks.push({
    id: "loader",
    title: "Final Verification Uploader",
    description: "Uploading your pookie credentials to the cloud. Please do not close this window ever.",
    setup(onComplete) {
      const wrapper = document.createElement("div");
      wrapper.className = "fake-loader";

      const label = document.createElement("div");
      label.className = "fake-loader-label";
      label.textContent = "Preparing extremely serious documents…";

      const bar = document.createElement("div");
      bar.className = "fake-loader-bar";

      const inner = document.createElement("div");
      inner.className = "fake-loader-inner";
      bar.appendChild(inner);

      const status = document.createElement("div");
      status.className = "fake-loader-label";
      status.textContent = "0% completed. This is totally necessary.";

      wrapper.appendChild(label);
      wrapper.appendChild(bar);
      wrapper.appendChild(status);

      taskContentEl.innerHTML = "";
      taskContentEl.appendChild(wrapper);

      let progress = 0;
      let stage = 0;

      const interval = setInterval(() => {
        if (stage === 0) {
          progress += Math.random() * 7;
          if (progress > 76) {
            stage = 1;
            status.textContent = "Encountered unexpected pookie overflow. Recalculating…";
          } else {
            status.textContent = `${Math.min(100, Math.round(progress))}% – doing super real things.`;
          }
        } else if (stage === 1) {
          progress -= Math.random() * 10;
          if (progress < 30) {
            stage = 2;
            status.textContent = "Okay fine, almost done for real.";
          } else {
            status.textContent = `${Math.max(
              0,
              Math.round(progress)
            )}% – wait no go back go back.`;
          }
        } else {
          progress += Math.random() * 14;
          if (progress >= 100) {
            progress = 100;
            status.textContent = "100% – verification uploaded to the cloud of shame.";
            clearInterval(interval);
            setTimeout(onComplete, 900);
          } else {
            status.textContent = `${Math.round(progress)}% – finishing touches…`;
          }
        }

        inner.style.width = `${Math.max(0, Math.min(100, progress))}%`;
      }, 420);
    },
  });
}

function showScreen(name) {
  Object.values(screens).forEach((screenEl) => {
    screenEl.classList.remove("active-screen");
  });
  const key = name === "intro" ? "intro" : name === "task" ? "task" : "final";
  screens[key].classList.add("active-screen");
}

function updateVerificationProgress(delta) {
  verificationProgress = Math.max(0, Math.min(100, verificationProgress + delta));
  statusPill.textContent = `Pookie verification: ${verificationProgress}%`;
  pookieMeterFill.style.width = `${verificationProgress}%`;

  if (verificationProgress < 20) {
    pookieMeterLabel.textContent = "Pookie level: suspiciously low.";
  } else if (verificationProgress < 50) {
    pookieMeterLabel.textContent = "Pookie level: cautiously optimistic.";
  } else if (verificationProgress < 80) {
    pookieMeterLabel.textContent = "Pookie level: increasingly unhinged.";
  } else if (verificationProgress < 100) {
    pookieMeterLabel.textContent = "Pookie level: almost catastrophic.";
  } else {
    pookieMeterLabel.textContent = "Pookie level: illegal in 7 countries.";
  }

  // automatic theme chaos
  if (verificationProgress >= 40 && themeMode === "cute") {
    toggleTheme();
  } else if (verificationProgress >= 85 && themeMode === "hacker") {
    toggleTheme();
  }
}

/* ---------- Fake scan & console ---------- */
function randomIp() {
  const block = () => Math.floor(Math.random() * 255);
  return `${block()}.${block()}.${block()}.${block()}`;
}

function startFakeScan() {
  const scanLines = [
    () => `Scanning IP range near ${randomIp()}…`,
    () => `Locating pookie signature in browser cookies…`,
    () => `Checking how many tabs you have open…`,
    () => `Measuring average typing chaos level…`,
    () => `Analyzing wallpaper for main character energy…`,
    () => `Cross-referencing playlists with spotify:pookie-core`,
  ];

  const consoleLines = [
    () => `[INFO] Spawned DuckProcess(id=${Math.floor(Math.random() * 9999)})`,
    () => `[WARN] User ${userName} attempted to be normal`,
    () => `[OK] Emotional damage threshold: within acceptable range`,
    () => `[TRACE] meme_engine.js:42 – giga cringe detected`,
    () => `[DEBUG] keyboard_smash() intensity increasing…`,
  ];

  setInterval(() => {
    const line = document.createElement("div");
    line.className = "scan-line";
    const textFn = scanLines[Math.floor(Math.random() * scanLines.length)];
    line.textContent = textFn();
    if (Math.random() > 0.7) line.classList.add("scan-line-strong");
    scanOutputEl.appendChild(line);
    if (scanOutputEl.children.length > 7) {
      scanOutputEl.removeChild(scanOutputEl.firstChild);
    }
  }, 1400);

  setInterval(() => {
    const line = document.createElement("div");
    line.className = "console-line";
    const textFn = consoleLines[Math.floor(Math.random() * consoleLines.length)];
    line.textContent = textFn();
    if (line.textContent.includes("[WARN]")) {
      line.classList.add("console-line-warn");
    } else if (line.textContent.includes("[OK]")) {
      line.classList.add("console-line-good");
    }
    consoleOutputEl.appendChild(line);
    if (consoleOutputEl.children.length > 7) {
      consoleOutputEl.removeChild(consoleOutputEl.firstChild);
    }
  }, 1200);
}

/* ---------- Theme handling ---------- */
function toggleTheme() {
  const body = document.body;
  if (themeMode === "cute") {
    themeMode = "hacker";
    body.classList.remove("theme-cute");
    body.classList.add("theme-hacker");
    themeToggleBtn.textContent = "Back to Cute Mode";
  } else {
    themeMode = "cute";
    body.classList.remove("theme-hacker");
    body.classList.add("theme-cute");
    themeToggleBtn.textContent = "Enable Hacker Mode";
  }
}

/* ---------- Task flow ---------- */
function runCurrentTask() {
  const task = tasks[currentTaskIndex];
  if (!task) {
    startFinale();
    return;
  }

  taskTitleEl.textContent = `Step ${currentTaskIndex + 1}: ${task.title}`;
  taskDescriptionEl.textContent = task.description;
  taskContinueBtn.disabled = true;

  const whenDone = () => {
    taskContinueBtn.disabled = false;
    updateVerificationProgress(18);
  };

  task.setup(whenDone);
}

function startFinale() {
  showScreen("final");
  document.body.classList.add("shake");
  setTimeout(() => {
    document.body.classList.remove("shake");
  }, 500);

  typeText(
    finalMessageText,
    `${userName}, you have officially unlocked: certified internet pookie. Initializing celebration protocol…`,
    26,
    false
  ).then(() => {
    triggerConfetti();
    triggerPrank();
  });
}

/* ---------- Confetti & finale ---------- */
function triggerConfetti() {
  const colors = ["#f973c9", "#fb7185", "#facc15", "#22c55e", "#60a5fa"];
  for (let i = 0; i < 150; i += 1) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = `${0.8 + Math.random() * 0.6}s`;
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 1500);
  }
}

function triggerPrank() {
  // Rickroll
  try {
    rickrollAudio.volume = 1;
    rickrollAudio.currentTime = 0;
    rickrollAudio.play().catch(() => {});
  } catch (e) {
    // ignore
  }

  // Flash to hacker theme, shake, then show video
  toggleTheme();
  document.body.classList.add("shake");
  setTimeout(() => {
    document.body.classList.remove("shake");
    videoOverlay.classList.remove("hidden");
    prankVideo.currentTime = 0;
    prankVideo.play().catch(() => {});
  }, 700);
}

/* ---------- Intro flow ---------- */
async function runIntro() {
  await typeText(
    duckTextEl,
    "Hi, I am QuackGPT, your emotional support duck. I just need to verify your pookie levels real quick.",
    26,
    true
  );
  await new Promise((resolve) => setTimeout(resolve, 600));
  await typeText(
    duckTextEl,
    "First things first… what should I call you?",
    28,
    true
  );
}

/* ---------- Video support (optional extra videos) ---------- */
function tryAutoloadVideos() {
  // Example hook: if you drop additional videos in assets/videos, we could randomly show one
  // in the side panel or as a fake "live cam" later. This keeps the implementation simple
  // and file-system-agnostic, so for now it's just a placeholder for manual wiring.
}

/* ---------- Background audio ---------- */
function startBackgroundAudio() {
  if (!backgroundAudio) return;
  try {
    backgroundAudio.volume = 0.35;
    backgroundAudio.play().catch(() => {
      // Some browsers block autoplay; on mobile we hook into the next tap
      if (isTouchDevice) {
        const resume = () => {
          try {
            backgroundAudio.play().catch(() => {});
          } catch (e) {
            // ignore
          }
          window.removeEventListener("touchstart", resume);
          window.removeEventListener("click", resume);
        };
        window.addEventListener("touchstart", resume, { once: true });
        window.addEventListener("click", resume, { once: true });
      }
    });
  } catch (e) {
    // ignore
  }
}

/* ---------- Event wiring ---------- */
nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = (userNameInput.value || "").trim();
  if (value) {
    userName = value;
  }

  typeText(
    duckTextEl,
    `Okay ${userName}, initiating extremely official multi-step pookie verification. This will be totally painless. Probably.`,
    26,
    true
  ).then(() => {
    isIntroDone = true;
    setTimeout(() => {
      showScreen("task");
      runCurrentTask();
      startBackgroundAudio();
    }, 700);
  });
});

themeToggleBtn.addEventListener("click", () => {
  toggleTheme();
});

taskContinueBtn.addEventListener("click", () => {
  currentTaskIndex += 1;
  if (currentTaskIndex >= tasks.length) {
    startFinale();
  } else {
    runCurrentTask();
  }
});

/* ---------- Init ---------- */
function init() {
  startHearts();
  attachSparkleCursor();
  startFakeScan();
  registerTasks();
  tryAutoloadVideos();
  runIntro();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

