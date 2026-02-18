const veryExcitedBtn = document.getElementById("veryExcitedBtn");
const notExcitedBtn = document.getElementById("notExcitedBtn");
const buttonArena = document.getElementById("buttonArena");
const statusText = document.getElementById("statusText");
const emojiStage = document.getElementById("emojiStage");
const daysValue = document.getElementById("daysValue");
const hoursValue = document.getElementById("hoursValue");
const minutesValue = document.getElementById("minutesValue");
const secondsValue = document.getElementById("secondsValue");
const countdownTargetText = document.getElementById("countdownTargetText");
const excitedModal = document.getElementById("excitedModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const excitedForm = document.getElementById("excitedForm");
const toolInput = document.getElementById("toolInput");
const formStatusText = document.getElementById("formStatusText");
const sprintMascot = document.getElementById("sprintMascot");
const mascotPupils = document.querySelectorAll(".pupil");

const noBtnMessages = [
  "> negative response rejected",
  "> momentum required",
  "> rerouting to excitement protocol",
  "> alpha mode only",
  "> council signal requires higher energy",
  "> launch intent insufficient"
];

const yesMessages = [
  "> excitement confirmed",
  "> alpha sprint protocol activated",
  "> momentum locked",
  "> execution mode online"
];

const partyEmoji = [
  "⚡", "🤖", "⚡", "🚀", "🔥", "💥", "🧠", "⚙️", "✨", "🤖"
];

let noMessageIndex = 0;
let yesMessageIndex = 0;
let celebrationInProgress = false;
let noBtnPos = { x: 0, y: 0 };
let lastDodgeAt = 0;
let mascotStateLockUntil = 0;

function isCoarsePointer() {
  return window.matchMedia("(pointer: coarse)").matches;
}

function openExcitedModal() {
  excitedModal.classList.add("is-open");
  excitedModal.setAttribute("aria-hidden", "false");
  setTimeout(() => toolInput.focus(), 40);
}

function closeExcitedModal() {
  excitedModal.classList.remove("is-open");
  excitedModal.setAttribute("aria-hidden", "true");
}

function setMascotState(state, _statusTextValue, lockMs = 0, force = false) {
  if (!sprintMascot) return;
  const now = performance.now();
  if (!force && now < mascotStateLockUntil) return;
  sprintMascot.dataset.state = state;
  if (lockMs > 0) {
    mascotStateLockUntil = now + lockMs;
  }
}

function nudgePupils(clientX, clientY) {
  if (!sprintMascot || !mascotPupils.length) return;
  const rect = sprintMascot.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = (clientX - cx) / rect.width;
  const dy = (clientY - cy) / rect.height;
  const offsetX = Math.max(-3, Math.min(3, dx * 10));
  const offsetY = Math.max(-2, Math.min(2, dy * 8));

  mascotPupils.forEach((node) => {
    node.style.setProperty("--pupil-x", `${offsetX}px`);
    node.style.setProperty("--pupil-y", `${offsetY}px`);
  });
}

function getMarchFourthTarget() {
  const now = new Date();
  const thisYearTarget = new Date(now.getFullYear(), 2, 4, 13, 0, 0, 0);
  if (now <= thisYearTarget) return thisYearTarget;
  return new Date(now.getFullYear() + 1, 2, 4, 13, 0, 0, 0);
}

const marchFourthTarget = getMarchFourthTarget();

function updateCountdown() {
  const now = new Date();
  const remainingMs = marchFourthTarget.getTime() - now.getTime();
  const safeRemaining = Math.max(0, remainingMs);
  const totalSeconds = Math.floor(safeRemaining / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysValue.textContent = String(days).padStart(2, "0");
  hoursValue.textContent = String(hours).padStart(2, "0");
  minutesValue.textContent = String(minutes).padStart(2, "0");
  secondsValue.textContent = String(seconds).padStart(2, "0");

  if (!countdownTargetText.textContent) {
    countdownTargetText.textContent = `Kickoff target: ${marchFourthTarget.toLocaleString()}`;
  }
}

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

function keepInsideArena(x, y, arenaRect, btnRect) {
  const safeX = Math.min(
    Math.max(x, 8),
    arenaRect.width - btnRect.width - 8
  );
  const safeY = Math.min(
    Math.max(y, 8),
    arenaRect.height - btnRect.height - 8
  );
  return { x: safeX, y: safeY };
}

function getNoButtonLane(arenaRect, noBtnRect) {
  const yesRect = veryExcitedBtn.getBoundingClientRect();
  const yesRight = yesRect.right - arenaRect.left;
  const lanePadding = 8;
  const gapFromYes = 22;

  const minXFromYes = yesRight + gapFromYes;
  const minXRightHalf = arenaRect.width * 0.5;
  const hardMaxX = Math.max(
    lanePadding,
    arenaRect.width - noBtnRect.width - lanePadding
  );

  // Prefer right-half lane with a gap from the YES button, but relax on narrow screens.
  let minX = Math.max(lanePadding, minXFromYes, minXRightHalf);
  if (minX > hardMaxX) {
    minX = hardMaxX;
  }
  const maxX = hardMaxX;

  return { minX, maxX };
}

function dodgeNoButton(force = false) {
  const now = performance.now();
  if (!force && now - lastDodgeAt < 110) return;
  lastDodgeAt = now;

  const arenaRect = buttonArena.getBoundingClientRect();
  const btnRect = notExcitedBtn.getBoundingClientRect();
  const coarse = isCoarsePointer();

  if (coarse) {
    const minY = Math.max(8, arenaRect.height * 0.5);
    const maxY = Math.max(minY, arenaRect.height - btnRect.height - 8);
    const nextY = randomInRange(minY, maxY);
    const safeY = Math.min(Math.max(nextY, 8), arenaRect.height - btnRect.height - 8);

    noBtnPos = { x: arenaRect.width / 2, y: safeY };
    notExcitedBtn.style.left = `${noBtnPos.x}px`;
    notExcitedBtn.style.top = `${noBtnPos.y}px`;
    notExcitedBtn.style.transform = `translateX(-50%) rotate(${randomInRange(-3, 3).toFixed(1)}deg)`;

    statusText.textContent = noBtnMessages[noMessageIndex];
    statusText.classList.remove("bounce");
    void statusText.offsetWidth;
    statusText.classList.add("bounce");
    noMessageIndex = (noMessageIndex + 1) % noBtnMessages.length;
    return;
  }

  const lane = getNoButtonLane(arenaRect, btnRect);
  const maxStepX = Math.max(90, arenaRect.width * 0.28);
  const maxStepY = Math.max(70, arenaRect.height * 0.28);
  const rawX = noBtnPos.x + randomInRange(-maxStepX, maxStepX);
  const rawY = noBtnPos.y + randomInRange(-maxStepY, maxStepY);
  const nextX = Number.isFinite(rawX) ? rawX : randomInRange(lane.minX, lane.maxX);
  const nextY = Number.isFinite(rawY) ? rawY : randomInRange(0, arenaRect.height - btnRect.height);
  const pos = keepInsideArena(nextX, nextY, arenaRect, btnRect);
  pos.x = Math.min(Math.max(pos.x, lane.minX), lane.maxX);

  noBtnPos = pos;
  notExcitedBtn.style.left = `${pos.x}px`;
  notExcitedBtn.style.top = `${pos.y}px`;
  notExcitedBtn.style.transform = `rotate(${randomInRange(-4, 4).toFixed(1)}deg)`;

  statusText.textContent = noBtnMessages[noMessageIndex];
  statusText.classList.remove("bounce");
  void statusText.offsetWidth;
  statusText.classList.add("bounce");
  noMessageIndex = (noMessageIndex + 1) % noBtnMessages.length;
}

function dodgeIfPointerIsClose(clientX, clientY) {
  const arenaRect = buttonArena.getBoundingClientRect();
  if (
    clientX < arenaRect.left ||
    clientX > arenaRect.right ||
    clientY < arenaRect.top ||
    clientY > arenaRect.bottom
  ) {
    return;
  }

  const btnRect = notExcitedBtn.getBoundingClientRect();
  const centerX = btnRect.left + btnRect.width / 2;
  const centerY = btnRect.top + btnRect.height / 2;
  const dx = clientX - centerX;
  const dy = clientY - centerY;
  const distance = Math.hypot(dx, dy);
  const triggerRadius = Math.max(btnRect.width, btnRect.height) * 0.9 + 26;

  if (distance < triggerRadius) {
    dodgeNoButton();
    setMascotState("grumpy", "ANGY MODE // NOPE-NOPE", 720);
  }
}

function updateMascotByProximity(clientX, clientY) {
  if (!veryExcitedBtn || !notExcitedBtn) return;
  nudgePupils(clientX, clientY);

  const now = performance.now();
  if (now < mascotStateLockUntil) return;

  const yesRect = veryExcitedBtn.getBoundingClientRect();
  const noRect = notExcitedBtn.getBoundingClientRect();
  const yesCx = yesRect.left + yesRect.width / 2;
  const yesCy = yesRect.top + yesRect.height / 2;
  const noCx = noRect.left + noRect.width / 2;
  const noCy = noRect.top + noRect.height / 2;
  const dYes = Math.hypot(clientX - yesCx, clientY - yesCy);
  const dNo = Math.hypot(clientX - noCx, clientY - noCy);

  // Use a dominance margin so moving "NOT EXCITED" does not steal mood near the YES button.
  if (dYes < 230 && dYes + 35 < dNo) {
    setMascotState("excited", "GENKI! // LAUNCH ENERGY");
    return;
  }
  if (dYes < 300 && dYes + 15 < dNo) {
    setMascotState("happy", "YAY! // VERY EXCITED TARGET");
    return;
  }
  if (dNo < 175 && dNo + 20 < dYes) {
    setMascotState("grumpy", "ANGY MODE // STAY HYPED");
    return;
  }
  setMascotState("idle", "KONNICHIWA // AWAITING INPUT");
}

function emitEmojiBurst(total = 32) {
  for (let i = 0; i < total; i += 1) {
    const el = document.createElement("span");
    el.className = "emoji";
    el.textContent = partyEmoji[Math.floor(Math.random() * partyEmoji.length)];
    emojiStage.appendChild(el);

    const angle = randomInRange(0, Math.PI * 2);
    const distance = randomInRange(90, 560);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const rotate = randomInRange(-360, 360);

    const animation = el.animate(
      [
        {
          transform: "translate(-50%, -50%) scale(0.62) rotate(0deg)",
          opacity: 1
        },
        {
          transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.42) rotate(${rotate}deg)`,
          opacity: 0
        }
      ],
      {
        duration: randomInRange(920, 1800),
        easing: "cubic-bezier(0.2, 0.85, 0.2, 1)"
      }
    );

    animation.onfinish = () => el.remove();
  }
}

function emitLightningStorm(total = 12) {
  for (let i = 0; i < total; i += 1) {
    const bolt = document.createElement("span");
    bolt.className = "lightning";
    bolt.textContent = "⚡";
    bolt.style.left = `${randomInRange(5, 95)}%`;
    bolt.style.top = `${randomInRange(8, 88)}%`;
    emojiStage.appendChild(bolt);

    const yDrop = randomInRange(30, 180);
    const anim = bolt.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.7)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1.2)", opacity: 1, offset: 0.2 },
        { transform: `translate(-50%, calc(-50% + ${yDrop}px)) scale(1.35)`, opacity: 0 }
      ],
      {
        duration: randomInRange(420, 820),
        delay: randomInRange(0, 260),
        easing: "cubic-bezier(0.16, 1, 0.3, 1)"
      }
    );

    anim.onfinish = () => bolt.remove();
  }
}

function playExcitedAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.value = 0.65;
  master.connect(ctx.destination);

  const notes = [392, 523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);
    gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.07, now + idx * 0.09 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.19);
    osc.connect(gain).connect(master);
    osc.start(now + idx * 0.09);
    osc.stop(now + idx * 0.09 + 0.22);
  });

  const riserOsc = ctx.createOscillator();
  const riserGain = ctx.createGain();
  riserOsc.type = "triangle";
  riserOsc.frequency.setValueAtTime(180, now);
  riserOsc.frequency.exponentialRampToValueAtTime(920, now + 0.75);
  riserGain.gain.setValueAtTime(0.0001, now);
  riserGain.gain.exponentialRampToValueAtTime(0.055, now + 0.12);
  riserGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.82);
  riserOsc.connect(riserGain).connect(master);
  riserOsc.start(now);
  riserOsc.stop(now + 0.85);

  setTimeout(() => ctx.close(), 1500);
}

function runCelebration() {
  if (celebrationInProgress) return;
  celebrationInProgress = true;

  document.body.classList.add("party-mode");
  statusText.textContent = yesMessages[yesMessageIndex];
  statusText.classList.remove("bounce");
  void statusText.offsetWidth;
  statusText.classList.add("bounce");
  yesMessageIndex = (yesMessageIndex + 1) % yesMessages.length;

  emitEmojiBurst(72);
  emitLightningStorm(14);
  setTimeout(() => emitEmojiBurst(58), 240);
  setTimeout(() => emitLightningStorm(12), 380);
  setTimeout(() => emitEmojiBurst(44), 560);
  setTimeout(() => emitLightningStorm(10), 820);
  playExcitedAudio();
  setMascotState("super", "SUPER GENKI!!! // MAX HYPE UNLOCKED", 2800, true);
  setTimeout(openExcitedModal, 450);

  setTimeout(() => {
    document.body.classList.remove("party-mode");
    celebrationInProgress = false;
  }, 4200);
}

veryExcitedBtn.addEventListener("click", runCelebration);
veryExcitedBtn.addEventListener("touchstart", () => {
  setMascotState("happy", "YAY! // VERY EXCITED TARGET", 500, true);
}, { passive: true });
modalCloseBtn.addEventListener("click", closeExcitedModal);
excitedModal.addEventListener("click", (event) => {
  if (event.target === excitedModal) {
    closeExcitedModal();
  }
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && excitedModal.classList.contains("is-open")) {
    closeExcitedModal();
  }
});

excitedForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const tool = toolInput.value.trim();
  if (!tool) {
    formStatusText.textContent = "> please complete the field";
    return;
  }

  formStatusText.textContent = "> saving to council log...";

  try {
    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ demoRequest: tool })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload.details || payload.error || `HTTP ${response.status}`;
      throw new Error(message);
    }

    formStatusText.textContent = "> saved. response captured.";
    veryExcitedBtn.classList.add("is-submitted");
    excitedForm.reset();
    setTimeout(() => {
      formStatusText.textContent = "";
      closeExcitedModal();
    }, 900);
  } catch (error) {
    formStatusText.textContent = `> save failed: ${String(error.message || error).slice(0, 120)}`;
  }
});

["pointerdown", "mousedown", "touchstart", "click", "focus", "mouseenter"].forEach((eventName) => {
  notExcitedBtn.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") {
      event.stopImmediatePropagation();
    }
    dodgeNoButton(true);
    setMascotState("grumpy", "ANGY MODE // NOT EXCITED BLOCKED", 900);
  }, { passive: false, capture: true });
});

buttonArena.addEventListener("pointermove", (event) => {
  dodgeIfPointerIsClose(event.clientX, event.clientY);
  updateMascotByProximity(event.clientX, event.clientY);
});

buttonArena.addEventListener("touchmove", (event) => {
  const touch = event.touches && event.touches[0];
  if (!touch) return;
  updateMascotByProximity(touch.clientX, touch.clientY);
}, { passive: true });

buttonArena.addEventListener("touchstart", (event) => {
  const touch = event.touches && event.touches[0];
  if (!touch) return;
  if (event.target === veryExcitedBtn || (event.target instanceof Element && event.target.closest("#veryExcitedBtn"))) {
    return;
  }
  const noRect = notExcitedBtn.getBoundingClientRect();
  const noCx = noRect.left + noRect.width / 2;
  const noCy = noRect.top + noRect.height / 2;
  const distanceToNo = Math.hypot(touch.clientX - noCx, touch.clientY - noCy);
  const tapTriggerRadius = Math.max(noRect.width, noRect.height) * 0.65;

  // On touch devices, only dodge when the user actually taps at/near NOT EXCITED.
  if (distanceToNo <= tapTriggerRadius) {
    dodgeNoButton(true);
    setMascotState("grumpy", "ANGY MODE // NOT EXCITED BLOCKED", 900);
  }
  updateMascotByProximity(touch.clientX, touch.clientY);
}, { passive: true });

veryExcitedBtn.addEventListener("mouseenter", () => {
  setMascotState("happy", "YAY! // VERY EXCITED TARGET", 300);
});

buttonArena.addEventListener("click", (event) => {
  const target = event.target;
  if (target === notExcitedBtn || (target instanceof Element && target.closest("#notExcitedBtn"))) {
    event.preventDefault();
    event.stopPropagation();
    dodgeNoButton(true);
  }
}, { capture: true });

window.addEventListener("load", () => {
  updateCountdown();
  setInterval(updateCountdown, 1000);

  const arenaRect = buttonArena.getBoundingClientRect();
  const btnRect = notExcitedBtn.getBoundingClientRect();
  const lane = getNoButtonLane(arenaRect, btnRect);
  const leftPx = isCoarsePointer()
    ? arenaRect.width / 2
    : Math.max((arenaRect.width * 0.56) || 0, lane.minX);
  const topPx = isCoarsePointer()
    ? (arenaRect.height * 0.58)
    : (arenaRect.height * 0.34);
  noBtnPos = keepInsideArena(leftPx, topPx, arenaRect, btnRect);
  if (isCoarsePointer()) {
    noBtnPos.x = arenaRect.width / 2;
    notExcitedBtn.style.transform = "translateX(-50%)";
  } else {
    noBtnPos.x = Math.min(Math.max(noBtnPos.x, lane.minX), lane.maxX);
  }
  notExcitedBtn.style.left = `${noBtnPos.x}px`;
  notExcitedBtn.style.top = `${noBtnPos.y}px`;
});

window.addEventListener("resize", () => {
  const arenaRect = buttonArena.getBoundingClientRect();
  const btnRect = notExcitedBtn.getBoundingClientRect();
  const lane = getNoButtonLane(arenaRect, btnRect);
  const currentLeft = parseFloat(notExcitedBtn.style.left || String(noBtnPos.x || 0));
  const currentTop = parseFloat(notExcitedBtn.style.top || String(noBtnPos.y || 0));
  const safe = keepInsideArena(currentLeft, currentTop, arenaRect, btnRect);
  if (isCoarsePointer()) {
    safe.x = arenaRect.width / 2;
    safe.y = Math.max(safe.y, arenaRect.height * 0.54);
    notExcitedBtn.style.transform = "translateX(-50%)";
  } else {
    safe.x = Math.min(Math.max(safe.x, lane.minX), lane.maxX);
  }
  noBtnPos = safe;
  notExcitedBtn.style.left = `${safe.x}px`;
  notExcitedBtn.style.top = `${safe.y}px`;
});
