/* =========================================================
   A LITTLE WORLD FOR Merii Pyaariii Didiiiii 💖
   CLEAN PERFORMANCE-FIRST SCRIPT
========================================================= */

/* ---------- ELEMENTS ---------- */

const welcomeScene = document.getElementById("welcomeScene");
const birthdayScene = document.getElementById("birthdayScene");
const giftRoom = document.getElementById("giftRoom");

const magicGift = document.getElementById("magicGift");
const yesButton = document.getElementById("yesButton");
const noButton = document.getElementById("noButton");

const cake = document.getElementById("cake");
const candles = [...document.querySelectorAll(".candle")];
const wishInstruction = document.getElementById("wishInstruction");
const smokeContainer = document.getElementById("smokeContainer");

const finalBirthday = document.getElementById("finalBirthday");
const enterGiftRoom = document.getElementById("enterGiftRoom");

const roomGifts = [...document.querySelectorAll(".room-gift")];
const giftViewer = document.getElementById("giftViewer");
const backToGifts = document.getElementById("backToGifts");
const giftViewerEyebrow = document.getElementById("giftViewerEyebrow");
const giftViewerTitle = document.getElementById("giftViewerTitle");
const giftViewerContent = document.getElementById("giftViewerContent");
const letterPlaceholder = document.getElementById("letterPlaceholder");

const burstContainer = document.getElementById("burstContainer");
const celebrationContainer = document.getElementById("celebrationContainer");

const endingScene = document.getElementById("endingScene");


/* ---------- LIGHTWEIGHT PARTICLE ENGINE ---------- */

const burstSymbols = [
  "✨","💖","💗","💕","💓","💞","💘","💝",
  "💫","⭐","🌟","🌸","🌷","🌺","🌼","🌻",
  "🦋","🎀","✦","✧","♡","🩷","💌","🪽",
  "☁️","🌙","🍀","🎈","🫶"
];

function spawnParticle(
  x,
  y,
  symbol,
  dx,
  dy,
  duration,
  size,
  delay = 0,
  rotation = 0
) {
  const particle = document.createElement("span");

  particle.className = "light-burst-particle";
  particle.textContent = symbol;

  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.fontSize = `${size}px`;

  particle.style.setProperty("--dx", `${dx}px`);
  particle.style.setProperty("--dy", `${dy}px`);
  particle.style.setProperty("--rotation", `${rotation}deg`);

  particle.style.animationDuration = `${duration}ms`;
  particle.style.animationDelay = `${delay}ms`;

  burstContainer.appendChild(particle);

  setTimeout(() => {
    particle.remove();
  }, duration + delay + 80);
}


function burst(x, y, amount = 18, power = 1) {
  for (let i = 0; i < amount; i++) {

    const angle = Math.random() * Math.PI * 2;

    const distance =
      (28 + Math.pow(Math.random(), 0.78) * 125) * power;

    spawnParticle(
      x,
      y,

      burstSymbols[
        Math.floor(Math.random() * burstSymbols.length)
      ],

      Math.cos(angle) * distance,
      Math.sin(angle) * distance,

      800 + Math.random() * 350,

      10 + Math.random() * 15,

      i * 10,

      Math.random() * 360 - 180
    );
  }
}


/* ---------- AMBIENT PARTICLES ---------- */

function createAmbientParticles() {

  const container =
    document.getElementById("particles");

  if (!container) return;

  const fragment =
    document.createDocumentFragment();

  for (let i = 0; i < 22; i++) {

    const p = document.createElement("span");

    p.className = "particle";

    p.style.left =
      `${Math.random() * 100}%`;

    p.style.top =
      `${Math.random() * 100}%`;

    p.style.width =
      `${3 + Math.random() * 4}px`;

    p.style.height =
      p.style.width;

    p.style.animationDuration =
      `${7 + Math.random() * 8}s`;

    p.style.animationDelay =
      `${Math.random() * -12}s`;

    fragment.appendChild(p);
  }

  container.appendChild(fragment);
}

createAmbientParticles();


/* ---------- GLOBAL TAP BURST ---------- */

document.addEventListener("pointerdown", (event) => {

  if (
    event.target.closest(
      "#noButton, .room-gift, .gift-viewer, .enter-gift-room, .hug-emoji"
    )
  ) {
    return;
  }

  burst(
    event.clientX,
    event.clientY,
    13,
    0.82
  );
});


/* ---------- MAGIC GIFT ---------- */

magicGift?.addEventListener("click", () => {

  burst(
    innerWidth / 2,
    innerHeight / 2,
    24,
    1.15
  );

  magicGift.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.14)" },
      { transform: "scale(.96)" },
      { transform: "scale(1)" }
    ],
    {
      duration: 500,
      easing: "ease-out"
    }
  );
});


/* ---------- NO BUTTON ---------- */

let noAttempts = 0;
let noMoving = false;
let noButtonDetached = false;

const noMessages = [
  "hehe 👀",
  "nope 😭",
  "nice try 💀",
  "too slow 😭",
  "HAHAHA",
  "try again 👀",
  "absolutely not 😂",
  "almosttt...",
  "girl no 😭",
  "you thought 💀",
  "STILL NO 😂",
  "bro 😭",
  "catch me first 👀",
  "NAHHH 💀"
];


function overlaps(a, b, gap = 0) {

  return !(
    a.right + gap < b.left ||
    a.left - gap > b.right ||
    a.bottom + gap < b.top ||
    a.top - gap > b.bottom
  );
}


function getSafeNoPosition() {

  const yesRect =
    yesButton.getBoundingClientRect();

  const w =
    noButton.offsetWidth || 115;

  const h =
    noButton.offsetHeight || 48;

  const pad = 18;

  const minX = pad;
  const minY = pad;

  const maxX =
    Math.max(
      minX,
      innerWidth - w - pad
    );

  const maxY =
    Math.max(
      minY,
      innerHeight - h - pad
    );

  for (let i = 0; i < 100; i++) {

    const x =
      minX +
      Math.random() *
      Math.max(0, maxX - minX);

    const y =
      minY +
      Math.random() *
      Math.max(0, maxY - minY);

    const candidate = {
      left: x,
      top: y,
      right: x + w,
      bottom: y + h
    };

    if (!overlaps(candidate, yesRect, 30)) {
      return { x, y };
    }
  }

  return {
    x: minX,
    y: minY
  };
}


function dodgeNoButton() {

  if (noMoving) return;

  noMoving = true;
  noAttempts++;

  if (!noButtonDetached) {

    const rect =
      noButton.getBoundingClientRect();

    document.body.appendChild(noButton);

    noButton.style.position = "fixed";
    noButton.style.left =
      `${rect.left}px`;

    noButton.style.top =
      `${rect.top}px`;

    noButton.style.zIndex = "200";

    noButtonDetached = true;
  }

  noButton.textContent =
    noMessages[
      (noAttempts - 1) %
      noMessages.length
    ];

  const pos =
    getSafeNoPosition();

  noButton.style.transition =
    "left .25s ease, top .25s ease, transform .2s ease";

  noButton.style.left =
    `${pos.x}px`;

  noButton.style.top =
    `${pos.y}px`;

  noButton.animate(
    [
      {
        transform:
          "scale(.85) rotate(-4deg)"
      },
      {
        transform:
          "scale(1.05) rotate(4deg)"
      },
      {
        transform:
          "scale(1) rotate(0)"
      }
    ],
    {
      duration: 280,
      easing: "ease-out"
    }
  );

  setTimeout(() => {
    noMoving = false;
  }, 270);
}


noButton?.addEventListener(
  "pointerenter",
  event => {

    if (
      event.pointerType === "mouse"
    ) {
      dodgeNoButton();
    }
  }
);


noButton?.addEventListener(
  "pointerdown",
  event => {

    if (
      event.pointerType !== "mouse"
    ) {
      event.preventDefault();
      dodgeNoButton();
    }
  }
);


noButton?.addEventListener(
  "click",
  event => {

    event.preventDefault();
    dodgeNoButton();
  }
);


/* ---------- YES → BIRTHDAY ---------- */

yesButton?.addEventListener(
  "click",
  () => {

    const r =
      yesButton.getBoundingClientRect();

    burst(
      r.left + r.width / 2,
      r.top + r.height / 2,
      30,
      1.15
    );

    welcomeScene.classList.remove("active");

    if (noButton) {
      noButton.style.display = "none";
    }

    setTimeout(() => {

      birthdayScene.classList.add("active");

      scrollTo({
        top: 0,
        behavior: "instant"
      });

    }, 230);
  }
);


/* ---------- CANDLES ---------- */

let blownCount = 0;
let celebrationStarted = false;


function createSmoke(candle) {

  const r =
    candle.getBoundingClientRect();

  const smoke =
    document.createElement("div");

  smoke.className = "smoke";

  smoke.style.left =
    `${r.left + r.width / 2}px`;

  smoke.style.top =
    `${r.top}px`;

  smokeContainer.appendChild(smoke);

  setTimeout(() => {
    smoke.remove();
  }, 1600);
}


function blowNextCandle() {

  if (
    !birthdayScene.classList.contains("active") ||
    celebrationStarted
  ) {
    return;
  }

  if (
    blownCount >= candles.length
  ) {
    return;
  }

  const candle =
    candles[blownCount];

  candle.classList.add("blown");

  createSmoke(candle);

  cake.classList.remove("shake");

  void cake.offsetWidth;

  cake.classList.add("shake");

  const r =
    candle.getBoundingClientRect();

  burst(
    r.left + r.width / 2,
    r.top,
    8,
    0.55
  );

  blownCount++;

  if (
    blownCount < candles.length
  ) {

    wishInstruction.innerHTML =
      "Didi first make a wish... ✨<span>keep tapping to blow the candles 🕯️</span>";

  } else {

    wishInstruction.innerHTML =
      "wish made... 💖";

    setTimeout(
      finishBirthday,
      650
    );
  }
}


birthdayScene?.addEventListener(
  "pointerdown",
  event => {

    if (
      event.target.closest(
        ".final-birthday, .enter-gift-room"
      )
    ) {
      return;
    }

    blowNextCandle();
  }
);


function finishBirthday() {

  if (celebrationStarted) {
    return;
  }

  celebrationStarted = true;

  birthdayScene.animate(
    [
      {
        filter: "brightness(1)"
      },
      {
        filter: "brightness(1.3)"
      },
      {
        filter: "brightness(1)"
      }
    ],
    {
      duration: 850,
      easing: "ease-out"
    }
  );

  createCelebration();

  setTimeout(() => {

    finalBirthday.classList.add("show");

    finalBirthday.setAttribute(
      "aria-hidden",
      "false"
    );

  }, 600);
}


/* ---------- CELEBRATION ---------- */

function createCelebration() {

  celebrationContainer.replaceChildren();

  const items = [
    "✨",
    "💖",
    "🎀",
    "🌸",
    "⭐",
    "💫",
    "🎉",
    "♡",
    "✦",
    "🩷",
    "🌷",
    "🎂"
  ];

  const fragment =
    document.createDocumentFragment();

  for (let i = 0; i < 24; i++) {

    const item =
      document.createElement("span");

    item.className =
      "celebration-particle";

    item.textContent =
      items[
        Math.floor(
          Math.random() *
          items.length
        )
      ];

    item.style.left =
      `${Math.random() * 100}%`;

    item.style.top =
      `${Math.random() * 82}%`;

    item.style.fontSize =
      `${16 + Math.random() * 17}px`;

    item.style.setProperty(
      "--dy",
      `-${25 + Math.random() * 50}px`
    );

    item.style.setProperty(
      "--duration",
      `${1700 + Math.random() * 1200}ms`
    );

    item.style.setProperty(
      "--delay",
      `${Math.random() * 700}ms`
    );

    fragment.appendChild(item);
  }

  celebrationContainer.appendChild(fragment);

  setTimeout(() => {
    celebrationContainer.replaceChildren();
  }, 4200);
}


/* ---------- GIFT DATA ---------- */

const giftData = {

  memory: {
    eyebrow: "a little memory 💭",
    title: "A Memory Just for You",
    type: "media",
    icon: "📸",
    description:
      "A little corner waiting for one of those memories that deserves to stay forever. 💖"
  },

  reasons: {
    eyebrow: "tiny reasons 💖",
    title: "Little Reasons",
    type: "reasons",
    icon: "💗",
    description:
      "A collection of little things that make you, well... YOU."
  },

  openwhen: {
    eyebrow: "open when... 💌",
    title: "Open When You Need It",
    type: "openwhen",
    icon: "💌",
    description:
      "For one of those days when you need a tiny reminder that everything doesn't have to be perfect."
  },

  secret: {
    eyebrow: "pssst... 👀",
    title: "The Secret Room",
    type: "secret",
    icon: "✨",
    description:
      "There's something hiding here. We'll fill this space with your actual surprise later."
  },

  letter: {
    eyebrow: "from me to you 💌",
    title: "A Letter for Muskan Didi",
    type: "letter",
    icon: "📜",
    description: ""
  },

  hug: {
    eyebrow: "come here 🤗",
    title: "A Virtual Hug",
    type: "hug",
    icon: "🫂",
    description:
      "Okay. No matter how far away you are right now, consider this a very big, very warm virtual hug. 🤗💖"
  }
};


/* ---------- LONG LETTER ---------- */

const longLetterHTML = `
  <div class="letter-paper">
  <div class="paperclip">♡</div>

  <p class="letter-coming">
    handwritten letter
  </p>

  <div class="letter-text">
    <p>
      Dear Muskan Didi,
    </p>

    <p class="letter-main">
      Firsttt of allll Happiweeee B'Dayyyy tooo youuu i wishh thiss is going to be one of the bestt and memorable birthdayy of your lifee and You gett whatever you cann think and desire of. You literallyy thee bestestt Didiii everrr im soo blessedd to havee yoiu in myy lifeee justt the afsos is thatt we livee at longg distance but no worries this do kodi ka distance can't be obstacle in between us. Didi kaashh mai aaj aapke paas hotaa to partyy leleta lekin koi nii jb aaungaa tb lungaaa bdii waali PARTYYY! Didii sunno sunnoo wohh kyaa haii na yeh sb bnane me bhtt jyadaa way more than expected time lggya isi wghr se wishh krne me bhii late hogyaa maaf krdeenaa ywrr. Didi you are veryyy speciall to me, you are deservingg, and you are SUPERCALIFRAGILISTICEXPIALIDOCIOUS Hehe! Keep Slaying, Stunning aur hnn Never give a fuck about anyone who try to put you down, acts jealous, or tries to hurt you—their noise isn't worth your energy. alsoo, i promisee youu i'll never leave you, will alwayss be there for you whenever you need me, will alwyss try to make you smile, laugh and will alwys give my best to make you feel special, and loved. I can't gurantee for others but from my side i can defintily do all these. So once again i wishhh youu a veryyy veryyy Goated Birthdayy to youuu! Lysmm Didii
    </p>

    <p>
      With lots of love,<br>
      Harsh aka ""Chotu Chai Wala" ♡
    </p>
  </div>

    <span>
      replace the placeholder text with your real handwritten letter later 💌
    </span>

  </div>
`;


/* ---------- GIFT CONTENT ---------- */

function mediaContent(data, label) {

if (data.type === "secret") {
  return `
    <div class="secret-room-wrap">

      <p class="secret-intro">
        Psst... something is hiding here. 👀✨
      </p>

      <div class="secret-room">

        <button class="secret-object secret-key" data-secret="key">
          🔑
        </button>

        <button class="secret-object secret-flower" data-secret="flower">
          🌸
        </button>

       <button class="secret-object secret-star" data-secret="star">
          ⭐
        </button>

        <button class="secret-object secret-box" data-secret="box">
          🎁
        </button>

        <button class="secret-object secret-envelope" data-secret="envelope">
          💌
        </button>

        <div class="secret-message" id="secretMessage">
          <span>👀</span>
          <p>Something is hiding here...</p>
        </div>

      </div>

      <p class="secret-hint" id="secretHint">
        Maybe one of these is hiding something. 🔎
      </p>

    </div>
  `;
}
  
if (data.type === "openwhen") {
  return `
    <div class="open-when-wrap">

      <p class="open-when-intro">
        A few little envelopes for a few different moments. 💌
      </p>

      <div class="envelope-list">

        <button class="open-when-envelope" data-open-when="sad">
          <span class="envelope-icon">💌</span>
          <span class="envelope-label">open when you're sad</span>
          <span class="envelope-arrow">›</span>
        </button>

        <button class="open-when-envelope" data-open-when="laugh">
          <span class="envelope-icon">💌</span>
          <span class="envelope-label">open when you need a laugh</span>
          <span class="envelope-arrow">›</span>
        </button>

        <button class="open-when-envelope" data-open-when="tired">
          <span class="envelope-icon">💌</span>
          <span class="envelope-label">open when you're tired</span>
          <span class="envelope-arrow">›</span>
        </button>

        <button class="open-when-envelope" data-open-when="miss">
          <span class="envelope-icon">💌</span>
          <span class="envelope-label">open when you miss me</span>
          <span class="envelope-arrow">›</span>
        </button>

        <button class="open-when-envelope" data-open-when="celebrate">
          <span class="envelope-icon">💌</span>
          <span class="envelope-label">open when something amazing happens</span>
          <span class="envelope-arrow">›</span>
        </button>

      </div>

      <div class="open-when-message" id="openWhenMessage">
        <div class="open-when-paper">
          <span class="open-when-paper-icon">💌</span>
          <p id="openWhenText">
            Choose an envelope whenever the moment feels right. ✨
          </p>
        </div>
      </div>

    </div>
  `;
}
  
  if (data.type === "reasons") {
  return `
    <div class="reason-jar-wrap">

      <div class="reason-jar" id="reasonJarButton">
        <div class="jar-glow"></div>
        <div class="jar-lid"></div>

        <div class="jar-notes">
          <span>💌</span>
          <span>💗</span>
          <span>✨</span>
          <span>💖</span>
          <span>🌸</span>
          <span>💫</span>
        </div>

        <div class="jar-body">
          🫙
        </div>
      </div>

      <p class="reason-jar-hint">
        Pick a little reason ✨
      </p>

      <button class="pick-reason" id="pickReasonButton">
        ✨ pick a note
      </button>

      <div class="reason-note" id="reasonNote" aria-live="polite">
        <div class="reason-note-paper">
          <span class="reason-note-icon">💌</span>
          <p id="reasonText">There's a little note waiting for you...</p>
        </div>
      </div>

    </div>
  `;
  }
  
  if (data.type === "media") {

    return `
      <div class="memory-gallery">

        <div class="memory-photo photo-1">
          <img
            src="images/image1.png"
            alt="A special memory"
          >
        </div>

        <div class="memory-photo photo-2">
          <img
            src="images/image2.jpg"
            alt="A special memory"
          >
        </div>

        <div class="memory-photo photo-3">
          <img
            src="images/image3.jpg"
            alt="A special memory"
          >
        </div>

        <div class="memory-photo photo-4">
          <img
            src="images/image4.jpg"
            alt="A special memory"
          >
        </div>

      </div>

      <p class="memory-caption">
        A few little moments worth keeping forever. 💖
      </p>
    `;
  }

  return `
    <div class="media-placeholder">

      <div class="media-icon">
        ${data.icon}
      </div>

      <p>
        ${label}
      </p>

      <span>
        This space is ready for the real content later.
      </span>

    </div>

    <p>
      ${data.description}
    </p>
  `;
}


const reasonNotes = [
  "Because you have a way of making ordinary moments feel special. 💖",
  "Because your presence can make a place feel a little more like home. 🌸",
  "Because you care about the little things. ✨",
  "Because you can make people smile without even trying. 🥹💗",
  "Because you are wonderfully, unapologetically YOU. 💕",
  "Because some memories are better simply because you were there. 📸",
  "Because your laugh deserves its own little corner in the world. 😂💖",
  "Because you bring your own kind of sunshine with you. ☀️",
  "Because you deserve to be reminded how special you are. 🌷",
  "Because even your tiny gestures can mean a lot. 💌",
  "Because life is a little more fun with you around. 😭😂",
  "Because there are so many little things about you worth appreciating. ✨",
  "Because you make being yourself look wonderfully natural. 🌸",
  "Because you have collected so many moments that are worth remembering. 💭",
  "Because you deserve lots of happy little moments this year. 🎂💖",
  "Because you're someone worth celebrating—not just today, but always. 🥳",
  "Because you somehow manage to make simple things memorable. 💫",
  "Because there is only one Muskan, and that's pretty cool. 👀💗",
  "Because you deserve a jar full of tiny reminders like these. 🫙💕",
  "And honestly... because you're YOU. That's reason enough. 💖"
];

function showRandomReason() {
  const note = document.getElementById("reasonNote");
  const text = document.getElementById("reasonText");
  const jar = document.getElementById("reasonJarButton");

  if (!note || !text) return;

  const previous = text.textContent;

  let nextReason = reasonNotes[Math.floor(Math.random() * reasonNotes.length)];

  while (reasonNotes.length > 1 && nextReason === previous) {
    nextReason = reasonNotes[Math.floor(Math.random() * reasonNotes.length)];
  }

  text.textContent = nextReason;

  note.animate(
    [
      {
        opacity: 0,
        transform: "translateY(12px) scale(0.96)"
      },
      {
        opacity: 1,
        transform: "translateY(0) scale(1)"
      }
    ],
    {
      duration: 420,
      easing: "cubic-bezier(.2,.8,.2,1)"
    }
  );

  if (jar) {
    jar.animate(
      [
        { transform: "scale(1) rotate(0deg)" },
        { transform: "scale(1.06) rotate(-2deg)" },
        { transform: "scale(0.97) rotate(2deg)" },
        { transform: "scale(1) rotate(0deg)" }
      ],
      {
        duration: 360,
        easing: "ease-out"
      }
    );
  }

  const rect = jar?.getBoundingClientRect();

  if (rect) {
    burst(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      10,
      0.65
    );
  }
}


function createHugContent(data) {

  return `
    <div class="virtual-hug">

      <button
        class="hug-emoji"
        aria-label="Send a giant virtual hug"
      >
        🫂
      </button>

      <div class="hug-hearts">
        💖 ✨ 💕 ✨ 💖
      </div>

      <p class="hug-main">
        Sending you the biggest virtual hug.
      </p>

      <p class="hug-message">
        ${data.description}
      </p>

      <p class="hug-tap">
        tap the hug 🫂
      </p>

    </div>
  `;
}


/* ---------- HUG BURST ---------- */

function createHugBurst(x, y) {

  const hugSymbols = [
    "🫂",
    "💖",
    "💗",
    "💕",
    "💓",
    "💞",
    "💘",
    "💝",
    "✨",
    "💫",
    "⭐",
    "🌟",
    "🌸",
    "🌷",
    "🌺",
    "🦋",
    "🎀",
    "✦",
    "✧",
    "♡",
    "🩷",
    "💌",
    "🪽",
    "☁️",
    "🌙",
    "🌻",
    "🍀",
    "🎈",
    "🫶"
  ];

  for (let i = 0; i < 26; i++) {

    const angle =
      Math.random() * Math.PI * 2;

    const distance =
      32 +
      Math.pow(
        Math.random(),
        0.72
      ) * 215;

    spawnParticle(
      x,
      y,

      hugSymbols[
        Math.floor(
          Math.random() *
          hugSymbols.length
        )
      ],

      Math.cos(angle) * distance,
      Math.sin(angle) * distance,

      1150 + Math.random() * 500,

      14 + Math.random() * 20,

      i * 32,

      Math.random() * 720 - 360
    );
  }
}


document.addEventListener(
  "pointerdown",
  event => {

    const hug =
      event.target.closest(
        ".hug-emoji"
      );

    if (!hug) return;

    const r =
      hug.getBoundingClientRect();

    createHugBurst(
      r.left + r.width / 2,
      r.top + r.height / 2
    );
  }
);


/* ---------- GIFTS ---------- */

const openedGifts =
  new Set();
const endingInvitation =
  document.getElementById("endingInvitation");

const goToEnding =
  document.getElementById("goToEnding");

function createGiftBurst(x, y) {

  for (let i = 0; i < 34; i++) {

    const angle =
      Math.random() * Math.PI * 2;

    const distance =
      45 +
      Math.pow(
        Math.random(),
        0.75
      ) * 150;

    spawnParticle(
      x,
      y,

      burstSymbols[
        Math.floor(
          Math.random() *
          burstSymbols.length
        )
      ],

      Math.cos(angle) * distance,
      Math.sin(angle) * distance,

      1050 + Math.random() * 400,

      12 + Math.random() * 18,

      i * 11,

      Math.random() * 540 - 270
    );
  }
}


function openGift(button) {

  const id =
    button.dataset.gift;

  if (!id) return;

  const r =
    button.getBoundingClientRect();

  createGiftBurst(
    r.left + r.width / 2,
    r.top + 45
  );

  if (!openedGifts.has(id)) {

    openedGifts.add(id);

    button.classList.add(
      "opened"
    );

    button.animate(
      [
        {
          transform:
            "scale(1) rotate(0)"
        },
        {
          transform:
            "scale(1.06) rotate(-2deg)"
        },
        {
          transform:
            "scale(.98) rotate(1deg)"
        },
        {
          transform:
            "scale(1) rotate(0)"
        }
      ],
      {
        duration: 400,
        easing: "ease-out"
      }
    );
  if (openedGifts.size === 6 && endingInvitation) {
      setTimeout(() => {
        endingInvitation.classList.add("show");

        const r =
          endingInvitation.getBoundingClientRect();

        burst(
          r.left + r.width / 2,
          r.top + 35,
          22,
          0.9
        );
      }, 450);
    }
  }

  setTimeout(() => {
    showGiftViewer(id);
  }, 320);
}


roomGifts.forEach(
  gift => {

    gift.addEventListener(
      "click",
      event => {

        event.stopPropagation();

        openGift(gift);
      }
    );
  }
);


/* ---------- VIEWER ---------- */

function showGiftViewer(id) {

  const data =
    giftData[id];

  if (!data) return;

  giftViewerEyebrow.textContent =
    data.eyebrow;

  giftViewerTitle.textContent =
    data.title;

  giftViewerContent.replaceChildren();

  letterPlaceholder.classList.remove(
    "show"
  );

  letterPlaceholder.replaceChildren();


  if (data.type === "letter") {

    letterPlaceholder.innerHTML =
      longLetterHTML;

    letterPlaceholder.classList.add(
      "show"
    );

  } else if (data.type === "media") {

    giftViewerContent.innerHTML =
      mediaContent(
        data,
        "your photo / memory goes here"
      );

  } else if (data.type === "reasons") {

    giftViewerContent.innerHTML =
      mediaContent(
        data,
        "little reasons go here"
      );

  } else if (data.type === "openwhen") {

    giftViewerContent.innerHTML =
      mediaContent(
        data,
        "an open-when card"
      );

  } else if (data.type === "secret") {

    giftViewerContent.innerHTML =
      mediaContent(
        data,
        "secret content goes here"
      );

  } else if (data.type === "hug") {

    giftViewerContent.innerHTML =
      createHugContent(data);
  }


  giftViewer.classList.add("show");

  giftViewer.setAttribute(
    "aria-hidden",
    "false"
  );
}


function closeGiftViewer() {

  giftViewer.classList.remove(
    "show"
  );

  giftViewer.setAttribute(
    "aria-hidden",
    "true"
  );
}


backToGifts?.addEventListener(
  "click",
  event => {

    event.stopPropagation();

    closeGiftViewer();
  }
);


/* ---------- ENTER GIFT ROOM ---------- */

enterGiftRoom?.addEventListener(
  "click",
  event => {

    event.stopPropagation();

    const r =
      enterGiftRoom.getBoundingClientRect();

    burst(
      r.left + r.width / 2,
      r.top + r.height / 2,
      32,
      1.2
    );

    setTimeout(() => {

      finalBirthday.classList.remove(
        "show"
      );

      finalBirthday.setAttribute(
        "aria-hidden",
        "true"
      );

      birthdayScene.classList.remove(
        "active"
      );

      giftRoom.classList.add(
        "active"
      );

      giftRoom.setAttribute(
        "aria-hidden",
        "false"
      );

      celebrationContainer.replaceChildren();

      scrollTo({
        top: 0,
        behavior: "instant"
      });

    }, 350);
  }
);


/* ---------- RESIZE SAFETY ---------- */

addEventListener(
  "resize",
  () => {

    if (
      !noButtonDetached ||
      noButton.style.display === "none"
    ) {
      return;
    }

    const pos =
      getSafeNoPosition();

    noButton.style.left =
      `${pos.x}px`;

    noButton.style.top =
      `${pos.y}px`;
  }
);

document.addEventListener("click", (event) => {
  const reasonButton = event.target.closest("#pickReasonButton");
  const reasonJar = event.target.closest("#reasonJarButton");

  if (reasonButton || reasonJar) {
    showRandomReason();
  }
});


const openWhenMessages = {
  sad: {
    title: "For the sad days 💗",
    text: "Heyie. It's okay if today isn't your day. You don't have to have everything figured out right now. Take a breath, be gentle with yourself, and remember that one difficult moment doesn't define your whole story. 💖"
  },

  laugh: {
    title: "For when you need a laugh 😂",
    text: "Congratulations. You have officially opened the envelope that contains absolutely no useful advice whatsoever. 😭😂 Now go find something ridiculous, laugh way too hard, and remember that life doesn't always have to be serious."
  },

  tired: {
    title: "For the tired days 🌙",
    text: "You don't always have to keep going at full speed. Rest is allowed. Take your time, breathe, drink some water, and let yourself recharge. Tomorrow can wait a little. 🌷"
  },

  miss: {
    title: "For when you miss me 🥹",
    text: "Distance can't delete the memories we've made. So whenever you miss me, just remember that somewhere in this little website is a tiny reminder that you're loved and remembered. 💌"
  },

  celebrate: {
    title: "For the amazing moments ✨",
    text: "WAIT—YOU HAVE SOMETHING TO CELEBRATE?! 👀🎉 Then this envelope has only one instruction: enjoy it properly! You deserve to be ridiculously happy about the good things that happen to you. 🥳💖"
  }
};

document.addEventListener("click", (event) => {
  const envelope = event.target.closest(".open-when-envelope");

  if (!envelope) return;

  const type = envelope.dataset.openWhen;
  const message = openWhenMessages[type];

  if (!message) return;

  const messageBox = document.getElementById("openWhenMessage");
  const text = document.getElementById("openWhenText");

  if (!messageBox || !text) return;

  text.innerHTML = `
    <strong>${message.title}</strong><br><br>
    ${message.text}
  `;

  messageBox.animate(
    [
      {
        opacity: 0,
        transform: "translateY(14px) scale(0.96) rotate(2deg)"
      },
      {
        opacity: 1,
        transform: "translateY(0) scale(1) rotate(0.7deg)"
      }
    ],
    {
      duration: 430,
      easing: "cubic-bezier(.2,.8,.2,1)"
    }
  );

  const rect = envelope.getBoundingClientRect();

  burst(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
    12,
    0.7
  );
});

const secretResponses = {
  key: {
    icon: "🔑",
    text: "Hmm... a key. But what does it unlock? 👀"
  },

  flower: {
    icon: "🌸",
    text: "Pretty... but I don't think this is the secret. 🌷"
  },

  star: {
    icon: "⭐",
    text: "A shiny distraction. Nice try. 😂✨"
  },

  envelope: {
    icon: "💌",
    text: "Aww... another envelope? Someone really likes surprises. 👀💌"
  },

  box: {
    icon: "🎁",
    text: "WAIT. 👀 I think you found something..."
  }
};

document.addEventListener("click", (event) => {
  const object = event.target.closest(".secret-object");

  if (!object) return;

  const type = object.dataset.secret;
  const response = secretResponses[type];

  if (!response) return;

  const message = document.getElementById("secretMessage");
  const hint = document.getElementById("secretHint");

  if (!message) return;

  message.innerHTML = `
    <span>${response.icon}</span>
    <p>${response.text}</p>
  `;

  message.animate(
    [
      {
        opacity: 0,
        transform: "scale(0.9) translateY(8px)"
      },
      {
        opacity: 1,
        transform: "scale(1) translateY(0)"
      }
    ],
    {
      duration: 350,
      easing: "cubic-bezier(.2,.8,.2,1)"
    }
  );

  if (hint) {
    hint.textContent =
      type === "box"
        ? "👀 Something definitely feels different about this one..."
        : "Hmm... keep looking. 🔎✨";
  }

  const rect = object.getBoundingClientRect();

  burst(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
    type === "box" ? 18 : 8,
    type === "box" ? 1 : 0.55
  );
});


goToEnding?.addEventListener("click", event => {
  event.stopPropagation();

  const r = goToEnding.getBoundingClientRect();

  burst(
    r.left + r.width / 2,
    r.top + r.height / 2,
    30,
    1.1
  );

  setTimeout(() => {

    endingInvitation.classList.remove("show");

    giftRoom.classList.remove("active");
    giftRoom.setAttribute("aria-hidden", "true");

    endingScene.classList.add("show");
    endingScene.setAttribute("aria-hidden", "false");

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });

  }, 320);
});