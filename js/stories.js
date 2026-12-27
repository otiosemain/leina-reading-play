/* Reading Play - Phase 2 Storybook: 3 Level 1 mini-books (English-only, silly endings) */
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
  }
];
