/**
 * CENTRAL EDITABLE CONTENT HUB FOR KHUSHI'S BIRTHDAY EXPERIENCE
 * --------------------------------------------------------------------------
 * Harsh: Warm, ready-made wishes, letters, and promises are pre-filled below
 * so everything reads beautifully right away—and you can personalize any text,
 * photo, video, voice note, or background music right here anytime!
 *
 * How to supply personal media (supports BOTH local files and external URLs):
 *   1. Local files: Drop files into `public/media/photos/`, `public/media/videos/`,
 *      or `public/media/audio/` and set `src: '/media/photos/your-file.jpg'`.
 *   2. External links: Paste any direct https:// media link into `src`.
 *   3. While `src` is empty (`''`) or a local file hasn't been added yet,
 *      the site renders graceful keepsake frames & synthesized music-box audio.
 */

export interface MediaAsset {
  src: string;
  mediaType?: 'auto' | 'image' | 'video';
  poster?: string;
  title?: string;
  subtitle?: string;
  caption: string;
  uploadHint: string;
  alt: string;
}

export type VideoAsset = MediaAsset;

export interface VoiceNoteItem {
  id: string;
  title: string;
  subtitle: string;
  durationSeconds: number;
  src: string;
  uploadHint: string;
  notePreview: string;
}

export interface AppreciationItem {
  id: string;
  kind: 'flower-card' | 'cloud-note' | 'polaroid';
  title: string;
  message: string;
  media?: MediaAsset;
}

export interface ScrapbookNote {
  id: string;
  label: string;
  title: string;
  body: string;
  signature: string;
  paperTone: 'lavender' | 'blush' | 'cream' | 'mint';
}

export interface OpenWhenEnvelope {
  id: string;
  triggerTitle: string;
  subtitle: string;
  accentColor: string;
  messageTitle: string;
  paragraphs: string[];
  signOff: string;
}

export interface StarlightMiniReward {
  charmId: 'boxes' | 'jar' | 'memory' | 'riddle' | 'secret';
  charmName: string;
  clueText: string;
  rewardNote: string;
}

export interface PromiseCardItem {
  id: string;
  title: string;
  emoji: string;
  body: string;
}

export const GENERATED_ARTWORK = {
  doorFrame: '/src/assets/images/k_door_frame_1796476871740.jpg',
  cakeCenterpiece: '/src/assets/images/k_cake_illustration_1796476872103.jpg',
  moonSurface: '/src/assets/images/k_moon_surface_1796476871765.jpg',
  teddyKeepsake: '/src/assets/images/k_teddy_keepsake_1796476873002.jpg',
  constellationMeadow: '/src/assets/images/k_constellation_meadow_1796476873644.jpg',
} as const;

export const BIRTHDAY_CONTENT = {
  recipientName: 'Khushi',
  creatorName: 'Harsh',

  // Continuous Background Music (supports local '/media/audio/bgm.mp3' or external URL)
  backgroundMusic: {
    title: 'Soft Birthday Instrumental',
    src: '', // e.g. '/media/audio/birthday-instrumental.mp3'
    uploadHint: 'Drop your birthday instrumental MP3 into public/media/audio/bgm.mp3 and set src here.',
  },

  // Page 1: Bouncing Gift Teaser + Ribboned Entrance Door
  entrance: {
    teaserEyebrow: 'For Someone Very Special ✨',
    teaserTitle: 'A Little Surprise Wrapped Just for You, Khushi 🎁',
    teaserSubtitle: 'From Harsh—tap the bouncing gift below to step up to your birthday doorway.',
    teaserButton: 'Open Your Gift ✨',
    archTitle: 'Happy Birthday, Khushi',
    subtitle: 'A quiet little world made just for you—drag the scissors across the ribbon to step inside.',
    soundPrompt: 'Tap to begin with birthday music & celebration chimes',
  },

  // Page 2: Celebration, Cake & Virtual High-Five
  celebration: {
    heading: 'Make a Birthday Celebration',
    scratchPhoto: {
      src: '/assets/aistudio/lv_0_20261206113336_3452b6ff.mp4',
      caption: 'Your Birthday Scratch Card Surprise',
      uploadHint: 'Drop any photo (.jpg/.png) or video (.mp4) here whenever ready',
      alt: 'Birthday scratch card surprise media for Khushi',
    } satisfies MediaAsset,
    candleLabels: ['Joy', 'Peace', 'Laughter', 'Dreams', 'Warmth'],
    floatingWishes: [
      'May today feel soft, bright, and wonderfully yours from sunrise to night.',
      'Here is to every pure smile and gentle laugh you bring into the room.',
      'Wishing you peaceful mornings, golden evenings, and zero unnecessary stress.',
      'May this new year of your life treat your heart with extra kindness and magic.',
    ],
    celebrationVideo: {
      src: '/assets/aistudio/Snapchat-450018030_6443c620.jpg',
      title: 'A Little Birthday Moment',
      subtitle: 'Little fairy princess moment kept right here for your special day.',
      caption: 'A Little Birthday Moment',
      uploadHint: 'Optional photo or video in public/media/',
      alt: 'Personal birthday moment media',
    } satisfies MediaAsset,
    virtualHighFive: {
      title: 'A Big Birthday High-Five!',
      subtitle: 'Tap for a celebratory virtual high-five across the miles—celebrating your day together!',
      buttonText: 'Give a High-Five 🙌',
      againText: 'High-Five Back! 🔥',
    },
  },

  // Page 3: Appreciation Garden & Harsh's Traditional Feet-Touching Respect Gesture
  appreciation: {
    heading: 'Why You Are So Special',
    intro: 'Tap every pressed flower, floating cloud, and polaroid to flip it over and reveal a note.',
    items: [
      {
        id: 'app-kindness',
        kind: 'flower-card',
        title: 'The Gentle Way You Care',
        message:
          'You notice the tiny details nobody else catches—how you check in, remember small things, and make people around you feel genuinely valued.',
      },
      {
        id: 'app-smile',
        kind: 'cloud-note',
        title: 'Your Contagious Smile',
        message:
          'Even on a tired or ordinary day, one genuine smile or laugh from you effortlessly turns the whole mood brighter and warmer.',
      },
      {
        id: 'app-memory-1',
        kind: 'polaroid',
        title: 'A Cherished Memory Frame',
        message:
          'Some moments stay special forever simply because you were right there in them, bringing your warmth along.',
        media: {
          src: '/assets/aistudio/IMG_20261206_141114_8698037b.png',
          caption: 'Forever Cherished',
          uploadHint: 'Place photo at public/media/photos/memory-polaroid-1.jpg',
          alt: 'Personal memory photograph #1',
        },
      },
      {
        id: 'app-strength',
        kind: 'flower-card',
        title: 'Your Quiet Grace & Strength',
        message:
          'I genuinely admire the calm strength you carry—even when things get busy or overwhelming, you keep going with so much grace and heart.',
      },
      {
        id: 'app-memory-2',
        kind: 'polaroid',
        title: 'Another Little Highlight',
        message:
          'Here is to collecting a hundred more happy photographs, laughs, and memories like this one.',
        media: {
          src: '/assets/aistudio/Snapchat-143107236_52e5fcc6.mp4',
          caption: 'Favorite Moments',
          uploadHint: 'Place photo at public/media/photos/memory-polaroid-2.jpg',
          alt: 'Personal memory photograph #2',
        },
      },
      {
        id: 'app-laughter',
        kind: 'cloud-note',
        title: 'Effortless Comfort',
        message:
          'Being able to talk, laugh, and share little everyday thoughts with you feels easy and comforting—never stop being unapologetically YOU.',
      },
    ] satisfies AppreciationItem[],
    feetTouchingGesture: {
      title: 'A Respectful Traditional Gesture From Harsh 🙇🏻🛐',
      line: 'Harsh wants to touch your feet out of pure respect—allow him to touch them and give him your aashirwad.',
      subLine:
        'Right here—with a lit diya and a full heart—Harsh is bowing down with pure respect, gratitude, and belongingness, wishing only joy and protection over your path.',
      buttonInitial: 'Allow Harsh to Touch Your Feet & Give Aashirwad 🙇🏻🛐',
      buttonDone: 'Aashirwad Given — Tap to Bless Harsh Again 🛐🌼',
      responseLine:
        'Harsh touched your feet with pure respect and folded hands—thank you for your aashirwad, Khushi! 🙇🏻🛐🪔✨',
    },
  },

  // Page 4: Letters & Voice Notes Sanctuary
  lettersAndVoice: {
    heading: 'Words & Voices Kept for You',
    mainLetter: {
      envelopeLabel: 'For Khushi — Open When Ready',
      greeting: 'Dearest Khushi,',
      paragraphs: [
        'Happiest Birthday to someone truly special! Wishing that this year turns out to be one of the happiest, calmest, and most unforgettable chapters of your life—and that everything your heart quietly hopes for finds its way to you.',
        'Even if distance keeps us from celebrating right beside each other today, distance has never stopped genuine care. I wanted to put my time and heart into making something special just for you so you never doubt how much you matter.',
        'Never let anyone’s negativity dim your light or make you second-guess your worth. Keep shining, keep smiling, take care of yourself, and know that Harsh is always in your corner cheering the loudest for your happiness.',
      ],
      signOff: 'With lots of respect and affection,\nHarsh',
    },
    scrapbookNotes: [
      {
        id: 'scrap-1',
        label: 'Little Note 01',
        title: 'Never Forget Your Worth',
        body: 'You bring a kind of warmth and sweetness that makes every conversation better. Please never forget how wonderfully rare that is.',
        signature: '— Harsh',
        paperTone: 'lavender',
      },
      {
        id: 'scrap-2',
        label: 'Little Note 02',
        title: 'A Tiny Birthday Toast',
        body: 'Here is to slow happy mornings, great music, good food, zero pointless drama, and a birthday full of reasons to grin.',
        signature: '— Always cheering for you',
        paperTone: 'blush',
      },
      {
        id: 'scrap-3',
        label: 'Little Note 03',
        title: 'For Quiet Evenings',
        body: 'Whenever a day feels too loud or heavy, pause, breathe deep, grab a warm drink, and remember someone out there genuinely wishes the best for you.',
        signature: '— Warmly, Harsh',
        paperTone: 'cream',
      },
    ] satisfies ScrapbookNote[],
    voiceNotes: [
      {
        id: 'vn-1',
        title: 'Birthday Morning Wish',
        subtitle: 'Voice Note 1 — Warm wishes to start your day',
        durationSeconds: 24,
        src: '', // e.g. '/media/audio/voice-note-1.mp3'
        uploadHint: 'Drop MP3/M4A into public/media/audio/voice-note-1.mp3',
        notePreview: 'Press play to listen while everything else quiets down softly.',
      },
      {
        id: 'vn-2',
        title: 'A Little Thank You & Appreciation',
        subtitle: 'Voice Note 2 — A quiet thank you from the heart',
        durationSeconds: 28,
        src: '', // e.g. '/media/audio/voice-note-2.mp3'
        uploadHint: 'Drop MP3/M4A into public/media/audio/voice-note-2.mp3',
        notePreview: 'A gentle reminder of how appreciated you truly are.',
      },
      {
        id: 'vn-3',
        title: 'Something From the Heart',
        subtitle: 'Voice Note 3 — One more message saved for you',
        durationSeconds: 22,
        src: '', // e.g. '/media/audio/voice-note-3.mp3'
        uploadHint: 'Drop MP3/M4A into public/media/audio/voice-note-3.mp3',
        notePreview: 'Press play anytime for a warm birthday chime & thought.',
      },
    ] satisfies VoiceNoteItem[],
    blessingGesture: {
      title: 'A Gentle Birthday Blessing',
      message: 'May calm skies, vibrant health, steady peace, and bright joy walk beside you everywhere this year.',
    },
  },

  // Page 5: Starlight Gift Room, 20-Note Reason Jar & Hidden Object Secret Room
  starlightQuest: {
    heading: 'The Starlight Gift Room',
    subtitle: 'Open every 3D gift cube, shake the 20-note Reason Jar, match the memory pairs, solve the riddle, and search the Secret Room!',
    charms: [
      {
        charmId: 'boxes',
        charmName: 'Lantern of Laughter',
        clueText: 'Open the 3D isometric gift cubes to stamp them opened.',
        rewardNote: 'Gift cubes stamped! Every smile of yours is worth celebrating.',
      },
      {
        charmId: 'jar',
        charmName: '20-Reason Compass',
        clueText: 'Draw folded notes from the 20-reason bubbling jar.',
        rewardNote: 'Reason Jar unlocked! There are 20 little reminders inside waiting anytime.',
      },
      {
        charmId: 'memory',
        charmName: 'Ribbon of Warmth',
        clueText: 'Match all 4 illustrated pastel pairs.',
        rewardNote: 'All pairs matched cleanly!',
      },
      {
        charmId: 'riddle',
        charmName: 'Star of Smiles',
        clueText: 'Answer the playful birthday riddle.',
        rewardNote: 'Star claimed!',
      },
      {
        charmId: 'secret',
        charmName: 'Secret Key Charm',
        clueText: 'Inspect the 5 objects inside the Secret Room to uncover what’s hiding.',
        rewardNote: 'Secret Box uncovered!',
      },
    ] satisfies StarlightMiniReward[],
    jarReasons20: [
      'Because you have a way of making even ordinary moments feel warm and special. 💖',
      'Because your presence effortlessly brings calm and comfort wherever you go. 🌸',
      'Because you care deeply about the small things most people overlook. ✨',
      'Because you can make people smile without even trying. 🥹💗',
      'Because you are wonderfully, unapologetically YOU. 💕',
      'Because favorite memories are twice as good simply because you were there. 📸',
      'Because your laugh deserves its own little corner in the universe. 😂💖',
      'Because you carry your own quiet kind of sunshine everywhere. ☀️',
      'Because you deserve to be reminded on hard days how genuinely special you are. 🌷',
      'Because even your tiny thoughtful gestures mean way more than you realize. 💌',
      'Because life feels lighter, kinder, and more fun with you around. 🥳',
      'Because your strength through busy days is honestly inspiring. 💫',
      'Because you stay true to your kind heart no matter what. 💛',
      'Because you listen with real patience and warmth. 🦋',
      'Because you deserve slow, cozy mornings and warm coffee/tea every day. ☕✨',
      'Because someone out here is genuinely proud of everything you’re becoming. 🌟',
      'Because you turn simple talks into memories worth keeping. 💭',
      'Because there is only one Khushi—and that alone makes today worth celebrating! 🎂💖',
      'Because you deserve a whole bubbling jar packed with happy little reminders. 🫧💕',
      'And honestly… just because being YOU is more than reason enough. 💖',
    ],
    secretObjects: [
      { id: 'key', emoji: '🔑', label: 'Golden Key', clue: 'Hmm… a little golden key! But what is it meant to unlock? 👀' },
      { id: 'flower', emoji: '🌸', label: 'Sakura Blossom', clue: 'So pretty—just like a spring morning! Still, keep peeking around… 🌷' },
      { id: 'star', emoji: '⭐', label: 'Wishing Star', clue: 'A shiny star decoy! Close, look right next to the gifts… ✨' },
      { id: 'envelope', emoji: '💌', label: 'Tiny Envelope', clue: 'Aww, another love-note envelope—almost warm! Check the gift box! 💌' },
      { id: 'box', emoji: '🎁', label: 'Mystery Box', clue: 'WAIT—YOU FOUND IT! 🎉 Inside sits a bonus truth: Harsh is always grateful for you! 💖' },
    ],
    riddle: {
      question: 'Which wish fits this whole birthday world best?',
      options: [
        'That every ordinary day feels a little bit magical for Khushi',
        'To keep smiling even on busy, sleepy Mondays',
        'Both of these—plus a giant slice of birthday cake too 🎂',
      ],
      correctIndex: 2,
    },
    chestRewardPhoto: {
      src: '/assets/aistudio/Snapchat-520096824_dbe9d822.jpg',
      caption: 'Starlight Gift Room Reward',
      uploadHint: 'Optional surprise photo at public/media/photos/quest-chest-surprise.jpg',
      alt: 'Starlight Quest reward photo',
    } satisfies MediaAsset,
  },

  // Page 6 (NEW): The Giant Teddy Gift Box Inside the Gift Room
  giantTeddyGift: {
    heading: 'The Giant Gift Box Waiting for You 🎁🧸',
    subtitle:
      'All 5 charms unlocked Harsh’s biggest birthday surprise right here in the Gift Room—knock on the rattling giant box 3 times to wake who is hiding inside!',
    knockPrompts: [
      '“Huh?! Wait… who’s knocking out there?! 👀”',
      '“Wait—is that KHUSHI?! Hold on, untying my big ribbon right now!! 🎀✨”',
    ],
    revealGreeting:
      'HAPPY BIRTHDAY, KHUSHI!! 🧸🎉 Harsh packed me inside this giant box just to jump out, cheer for you, and give you the fluffiest birthday hug today!',
    speechLines: [
      'Happy Birthday, Khushi!! 🎂💖 Look how awesome you are—even a giant plush bear had to jump out and celebrate you!',
      'Harsh told me a little secret: he wanted you to have a cozy, alive little buddy cheering for your happiness all day long! 🧸✨',
      'Boop my nose, tickle my tummy, or tap my paw anytime, Khushi—I am officially your birthday hype-bear! 🥳💛',
      'Wishing you slow warm mornings, zero unnecessary stress, and a million bright smiles this year, Khushi! 🌟',
      'High-paw, birthday girl Khushi! Whenever you need a smile, remember this fuzzy friend is right here! 🐾🎉',
    ],
  },

  // Page 7: Dedicated Promises & Keep-Promise Pact
  promisesPage: {
    heading: 'Promises Kept Between Us',
    subtitle:
      'Birthdays are for celebration—and for promises worth keeping. Seal the promises Harsh makes to you, then write or choose promises you want to keep too!',
    harshPromises: [
      {
        id: 'hp-always-corner',
        emoji: '🤝',
        title: 'Always In Your Corner',
        body: 'I promise that no matter how busy life gets or how far apart we are, whenever you truly need someone, I will show up and listen without hesitation.',
      },
      {
        id: 'hp-respect',
        emoji: '🙏',
        title: 'Unconditional Respect',
        body: 'I promise to always value your boundaries, your dreams, your silence when you need space, and your voice whenever you speak.',
      },
      {
        id: 'hp-cheerleader',
        emoji: '📣',
        title: 'Your Loudest Cheerleader',
        body: 'I promise to celebrate your smallest victories just as enthusiastically as your biggest milestones—you will never celebrate alone.',
      },
      {
        id: 'hp-honesty',
        emoji: '💛',
        title: 'Honesty & Care',
        body: 'I promise never to let petty ego or distance get in the way of being genuine, kind, and honest with you.',
      },
      {
        id: 'hp-smiles',
        emoji: '😊',
        title: 'Effort for Your Smile',
        body: 'I promise to always put real thought and effort into making your ordinary days lighter and your special days unforgettable.',
      },
      {
        id: 'hp-safe-space',
        emoji: '🛡️',
        title: 'A Judgment-Free Safe Space',
        body: 'I promise you can always share your stress, tired days, silly thoughts, or big dreams with me safely—without fear of judgment.',
      },
    ] satisfies PromiseCardItem[],
    khushiPromptPills: [
      'I promise to be gentler with myself on stressful days 🌸',
      'I promise to look after my health, rest, and peace first 💖',
      'I promise never to hide how I feel when things get heavy 🤝',
      'I promise to chase my dreams boldly without doubting myself ⭐',
    ],
    pinkyPromiseLine:
      'Both sides sealed cleanly—a pinky promise between Khushi & Harsh to protect joy, kindness, and genuine friendship.',
  },

  // Page 7: Open When Notes
  openWhen: {
    heading: 'Open When...',
    subtitle: 'Little envelopes to keep for any mood—tap any envelope to unfold it.',
    envelopes: [
      {
        id: 'ow-sad',
        triggerTitle: "Open when you're feeling low",
        subtitle: 'For heavy or quiet days',
        accentColor: '#C97A7E',
        messageTitle: 'Be Gentle With Yourself Today',
        paragraphs: [
          'Hey Khushi. It is completely okay if today does not feel bright. You do not have to carry everything at once or pretend you are fine when you are tired.',
          'Take a slow breath, drink some water, rest a bit, and remember that one rough chapter never erases how loved, strong, and valued you are.',
        ],
        signOff: 'Always in your corner, Harsh',
      },
      {
        id: 'ow-miss',
        triggerTitle: 'Open when you miss someone',
        subtitle: 'A pocketful of closeness',
        accentColor: '#8B7EC8',
        messageTitle: 'Distance Never Shrinks Care',
        paragraphs: [
          'Distance cannot erase good memories or genuine care. Whenever distance feels heavy, remember you can open this little world anytime and feel a bit closer.',
        ],
        signOff: 'Close at heart, Harsh',
      },
      {
        id: 'ow-motivation',
        triggerTitle: 'Open when you need motivation',
        subtitle: 'A gentle nudge forward',
        accentColor: '#C28A5B',
        messageTitle: 'You Have Everything It Takes',
        paragraphs: [
          'Take one small step at a time—you do not have to climb the whole staircase in one evening. I have seen how capable and thoughtful you are; trust yourself and keep going!',
        ],
        signOff: 'Cheering loudest for you, Harsh',
      },
      {
        id: 'ow-proud',
        triggerTitle: 'Open when you feel proud of yourself',
        subtitle: 'Time to celebrate a win',
        accentColor: '#6D9B86',
        messageTitle: 'Look How Far You Came!',
        paragraphs: [
          'YESSS! Celebrate yourself properly today—whether it was a massive milestone or a quiet personal win. You earned every bit of this pride!',
        ],
        signOff: 'So proud of you, Harsh',
      },
      {
        id: 'ow-happiness',
        triggerTitle: 'Open when you need a little laugh',
        subtitle: 'Instant pocket sunshine',
        accentColor: '#D6789E',
        messageTitle: 'Mandatory Smile Reminder 😄',
        paragraphs: [
          'Congratulations—this envelope contains zero serious advice and 100% reminder that life is too short not to laugh at silly moments. Go treat yourself to your favorite snack!',
        ],
        signOff: 'Keep smiling, Harsh',
      },
    ] satisfies OpenWhenEnvelope[],
  },

  // Page 8: Pre-Moon Dodging-No Gate + Moon Photo Wipe-to-Pop, Constellation Sky & Wishes
  moonAndWishes: {
    gateQuestion: 'Are you ready for the biggest surprise Harsh created for you?',
    gateSub: 'One last playful question before the full moon and wishing stars open up…',
    gateYesLabel: 'YES, OF COURSE!! 🤩💖✨',
    gateNoLabel: 'no… I don’t want to 😒',
    gateNoQuips: [
      'no… wait why are you chasing me?! 😭',
      'oops—too slow! 👀',
      'nope, wrong button 🙄',
      'HAHA nice try 😂',
      'still not happening 💀',
      'just tap YESSS already! ✨',
    ],
    heading: 'Under the Luminous Moon',
    subtitle: 'Unwrap the moon’s ribbon, wipe the full moon away to pop up your surprise, and send wishes into the sky.',
    moonPhoto: {
      src: '/assets/aistudio/lv_0_20261206111605_6358c87d.mp4',
      caption: 'Your Full Moon Birthday Surprise',
      uploadHint: 'Add your personal photo or edited birthday video here',
      alt: 'Personal birthday media surprise for Khushi inside the full moon',
    } satisfies MediaAsset,
    constellationWhispers: [
      { id: 'star-1', x: 18, y: 24, label: 'Star I', whisper: 'May your nights always feel peaceful under gentle, kind skies.' },
      { id: 'star-2', x: 82, y: 22, label: 'Star II', whisper: 'You carry a quiet radiance that lifts everyone lucky enough to know you.' },
      { id: 'star-3', x: 24, y: 72, label: 'Star III', whisper: 'Every small dream you hold gently in your heart matters.' },
      { id: 'star-4', x: 78, y: 70, label: 'Star IV', whisper: 'Here is to another bright, fearless, joyous year ahead of you.' },
    ],
    wishPrivacyNotice:
      'Every wish you write here floats into your sky and is sent privately to Harsh—so maybe one day a few of them can quietly come true.',
  },

  // Page 9: Night-Sky Crescent Finale, Virtual Hug Counter Station & Closing Door
  finale: {
    heading: 'Even From Far Away…',
    subHeading: 'Until We Celebrate Together 🌙',
    crescentQuote: 'Some people never really feel far away. Goodbye for NOW—never goodbye forever. 💖',
    goodbyeLetter: {
      title: 'A Final Birthday Note',
      paragraphs: [
        'I could not be physically present right beside you on this birthday, so I poured my time and heart into building this little universe to carry my warmth to you anyway.',
        'Please enjoy every single bit of your birthday, protect your bright smile, keep every promise we sealed today close, and know there is always a corner here waiting whenever you want to visit again.',
      ],
      hint: 'Harsh: Edit these paragraphs in src/content/birthdayContent.ts anytime if you want custom wording.',
      signOff: 'Happy Birthday once again, Khushi.\n— Yours truly, Harsh 🌙✨',
    },
    finaleVideo: {
      src: '/assets/aistudio/lv_0_20261206100915_c9aa1562.mp4',
      title: 'A Final Birthday Keepsake for You',
      subtitle: 'A heartfelt birthday keepsake made just for you',
      caption: 'A Final Birthday Keepsake for You',
      uploadHint: 'Add a personal video or photo in public/media/',
      alt: 'Final birthday media keepsake for Khushi',
    } satisfies MediaAsset,
    closingVoiceNote: {
      id: 'vn-closing',
      title: 'One Last Voice Note',
      subtitle: 'A quiet closing message before the doors shut',
      durationSeconds: 18,
      src: '', // e.g. '/media/audio/closing-voice-note.mp3'
      uploadHint: 'Drop MP3/M4A at public/media/audio/closing-voice-note.mp3',
      notePreview: 'Press play whenever you are ready for one last warm wish.',
    } satisfies VoiceNoteItem,
    virtualHug: {
      title: 'Sending One Last Giant Virtual Hug Across the Distance 🫂',
      subtitle: 'Tap the hug button as many times as you want before we say goodbye for now!',
    },
    feedbackPrivacyNotice:
      'Your answers are sent privately to Harsh’s inbox so he knows how this birthday gift felt to you.',
    closingCaption: 'Happy Birthday, Khushi — Always. 🌙💖',
  },
} as const;
