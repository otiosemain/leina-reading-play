/* Reading Play - Storybook: 3 Level 1 mini-books + 2 Level 2 digraph mini-books (English-only, silly endings) */
window.RP_STORIES = [
  {
    id: "s01-cat-hat",
    title: "The Cat's Big Hat",
    level: 1,
    accent: "#c9373d",
    coverArt: "s01-cover",
    fallbackEmoji: "🎩",
    titleAudio: "audio/stories/s01-cat-hat/title.mp3",
    fullAudio: "audio/stories/s01-cat-hat/full.mp3",
    pages: [
      { text: "The cat has a big red hat.", art: "s01-p1", audio: "audio/stories/s01-cat-hat/p1.mp3", emoji: "🐱" },
      { text: "Oh no! The hat is on the dog.", art: "s01-p2", audio: "audio/stories/s01-cat-hat/p2.mp3", emoji: "🐶" },
      { text: "Oh no! The hat is on the pig.", art: "s01-p3", audio: "audio/stories/s01-cat-hat/p3.mp3", emoji: "🐷" },
      { text: "Oh no! The hat is on the bus.", art: "s01-p4", audio: "audio/stories/s01-cat-hat/p4.mp3", emoji: "🚌" },
      { text: "Look! The hat is on a tiny fish!", art: "s01-p5", audio: "audio/stories/s01-cat-hat/p5.mp3", emoji: "🐟" },
      { text: "Ha ha! The fish is a hat king!", art: "s01-p6", audio: "audio/stories/s01-cat-hat/p6.mp3", emoji: "👑" }
    ],
    question: {
      text: "Who got the big red hat at the end?",
      audio: "audio/stories/s01-cat-hat/q1.mp3",
      options: [
        { id: "fish", label: "fish", art: "prop-fish", emoji: "🐟", correct: true },
        { id: "bus", label: "bus", art: "prop-bus", emoji: "🚌", correct: false },
        { id: "cup", label: "cup", art: "prop-cup", emoji: "🥤", correct: false }
      ]
    }
  },
  {
    id: "s02-pig-cake",
    title: "A Cake for Duck",
    level: 1,
    accent: "#b4530a",
    coverArt: "s02-cover",
    fallbackEmoji: "🍰",
    titleAudio: "audio/stories/s02-pig-cake/title.mp3",
    fullAudio: "audio/stories/s02-pig-cake/full.mp3",
    pages: [
      { text: "The pig makes a big cake for Duck.", art: "s02-p1", audio: "audio/stories/s02-pig-cake/p1.mp3", emoji: "🐷" },
      { text: "The pig puts an apple in the cup.", art: "s02-p2", audio: "audio/stories/s02-pig-cake/p2.mp3", emoji: "🍎" },
      { text: "The pig puts a star on the cake.", art: "s02-p3", audio: "audio/stories/s02-pig-cake/p3.mp3", emoji: "⭐" },
      { text: "Duck looks at the big apple cake.", art: "s02-p4", audio: "audio/stories/s02-pig-cake/p4.mp3", emoji: "🦆" },
      { text: "Oh no! Duck puts the cake on his hat!", art: "s02-p5", audio: "audio/stories/s02-pig-cake/p5.mp3", emoji: "🎩" },
      { text: "Ha ha! Duck has a yummy hat cake!", art: "s02-p6", audio: "audio/stories/s02-pig-cake/p6.mp3", emoji: "🍰" }
    ],
    question: {
      text: "What did the pig make for Duck?",
      audio: "audio/stories/s02-pig-cake/q1.mp3",
      options: [
        { id: "cake", label: "cake", art: "prop-cake", emoji: "🍰", correct: true },
        { id: "bed", label: "bed", art: "prop-bed", emoji: "🛏️", correct: false },
        { id: "bus", label: "bus", art: "prop-bus", emoji: "🚌", correct: false }
      ]
    }
  },
  {
    id: "s03-monkey-star",
    title: "Monkey and the Star",
    level: 1,
    accent: "#1f6fbf",
    coverArt: "s03-cover",
    fallbackEmoji: "⭐",
    titleAudio: "audio/stories/s03-monkey-star/title.mp3",
    fullAudio: "audio/stories/s03-monkey-star/full.mp3",
    pages: [
      { text: "Monkey lost his big yellow star.", art: "s03-p1", audio: "audio/stories/s03-monkey-star/p1.mp3", emoji: "🐵" },
      { text: "Is the star in the bed? No!", art: "s03-p2", audio: "audio/stories/s03-monkey-star/p2.mp3", emoji: "🛏️" },
      { text: "Is the star in the cup? No!", art: "s03-p3", audio: "audio/stories/s03-monkey-star/p3.mp3", emoji: "🥤" },
      { text: "Is the star on the bus? No!", art: "s03-p4", audio: "audio/stories/s03-monkey-star/p4.mp3", emoji: "🚌" },
      { text: "Look up! The star is on Unicorn!", art: "s03-p5", audio: "audio/stories/s03-monkey-star/p5.mp3", emoji: "🦄" },
      { text: "Ha ha! It is a big yellow apple!", art: "s03-p6", audio: "audio/stories/s03-monkey-star/p6.mp3", emoji: "🍎" }
    ],
    question: {
      text: "Where did Monkey find the star?",
      audio: "audio/stories/s03-monkey-star/q1.mp3",
      options: [
        { id: "unicorn", label: "Unicorn", art: "prop-unicorn", emoji: "🦄", correct: true },
        { id: "bed", label: "bed", art: "prop-bed", emoji: "🛏️", correct: false },
        { id: "cup", label: "cup", art: "prop-cup", emoji: "🥤", correct: false }
      ]
    }
  }  ,
  {
    id: "s04-shell-ship",
    title: "The Shell on the Ship",
    level: 2,
    accent: "#1f6fbf",
    coverArt: "s04-cover",
    fallbackEmoji: "🐚",
    titleAudio: "audio/stories/s04-shell-ship/title.mp3",
    fullAudio: "audio/stories/s04-shell-ship/full.mp3",
    pages: [
      { text: "The fish has a shell.", art: "s04-p1", audio: "audio/stories/s04-shell-ship/p1.mp3", emoji: "🐚" },
      { text: "The fish is on a ship.", art: "s04-p2", audio: "audio/stories/s04-shell-ship/p2.mp3", emoji: "🚢" },
      { text: "Oh no! The shell is in the shop!", art: "s04-p3", audio: "audio/stories/s04-shell-ship/p3.mp3", emoji: "🏪" },
      { text: "The chick sees the shell.", art: "s04-p4", audio: "audio/stories/s04-shell-ship/p4.mp3", emoji: "🐤" },
      { text: "The chick puts the shell in a bath!", art: "s04-p5", audio: "audio/stories/s04-shell-ship/p5.mp3", emoji: "🛁" },
      { text: "Ha ha! The shell is a bath for chips!", art: "s04-p6", audio: "audio/stories/s04-shell-ship/p6.mp3", emoji: "🍟" }
    ],
    question: {
      text: "Where is the shell at the end?",
      audio: "audio/stories/s04-shell-ship/q1.mp3",
      options: [
        { id: "bath", label: "bath", art: "prop-bath", emoji: "🛁", correct: true },
        { id: "ship", label: "ship", art: "prop-ship", emoji: "🚢", correct: false },
        { id: "shop", label: "shop", art: "prop-shop", emoji: "🏪", correct: false }
      ]
    }
  },
  {
    id: "s05-king-sock",
    title: "The King's Lost Sock",
    level: 2,
    accent: "#6b3fb5",
    coverArt: "s05-cover",
    fallbackEmoji: "🧦",
    titleAudio: "audio/stories/s05-king-sock/title.mp3",
    fullAudio: "audio/stories/s05-king-sock/full.mp3",
    pages: [
      { text: "The king has a pink sock.", art: "s05-p1", audio: "audio/stories/s05-king-sock/p1.mp3", emoji: "🧦" },
      { text: "Oh no! The sock is lost!", art: "s05-p2", audio: "audio/stories/s05-king-sock/p2.mp3", emoji: "🤴" },
      { text: "Is the sock on the clock? No!", art: "s05-p3", audio: "audio/stories/s05-king-sock/p3.mp3", emoji: "⏰" },
      { text: "Is the sock in the lock? No!", art: "s05-p4", audio: "audio/stories/s05-king-sock/p4.mp3", emoji: "🔒" },
      { text: "Look! A duck has the sock!", art: "s05-p5", audio: "audio/stories/s05-king-sock/p5.mp3", emoji: "🦆" },
      { text: "Ha ha! The duck sings a sock song!", art: "s05-p6", audio: "audio/stories/s05-king-sock/p6.mp3", emoji: "🎵" }
    ],
    question: {
      text: "Who has the king's sock?",
      audio: "audio/stories/s05-king-sock/q1.mp3",
      options: [
        { id: "duck", label: "duck", art: "prop-ducksock", emoji: "🦆", correct: true },
        { id: "clock", label: "clock", art: "prop-clock", emoji: "⏰", correct: false },
        { id: "lock", label: "lock", art: "prop-lock", emoji: "🔒", correct: false }
      ]
    }
  }
];
