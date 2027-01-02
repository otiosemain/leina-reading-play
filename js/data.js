/* Reading Play - Level 1 vocabulary (CVC + easy everyday words)
   Level 2 vocabulary (digraphs sh, ch, th, ng, ck + easy everyday words).
   Level 2 words carry "chunk" (the digraph) + "at" (where the chunk starts) for Fill the Letter.
   Everyday Level 2 words have no chunk: Fill the Letter hides one letter instead. */
window.RP_DATA = {
  levels: [
    { id: 1, name: "Level 1", sub: "CVC Words", open: true },
    { id: 2, name: "Level 2", sub: "Digraphs", open: true },
    { id: 3, name: "Level 3", sub: "Blends", open: false },
    { id: 4, name: "Level 4", sub: "Long Vowels", open: false },
    { id: 5, name: "Level 5", sub: "Big Words", open: false }
  ],
  digraphs: ["sh", "ch", "th", "ng", "ck"],
  words: [
    { id: "cat", word: "cat", level: 1, category: "phonics", emoji: "🐱", blank: 0, choices: ["c", "k", "b", "t"] },
    { id: "dog", word: "dog", level: 1, category: "phonics", emoji: "🐶", blank: 1, choices: ["o", "a", "u", "e"] },
    { id: "sun", word: "sun", level: 1, category: "phonics", emoji: "☀️", blank: 0, choices: ["s", "z", "c", "f"] },
    { id: "hat", word: "hat", level: 1, category: "phonics", emoji: "🎩", blank: 1, choices: ["a", "o", "e", "i"] },
    { id: "cup", word: "cup", level: 1, category: "phonics", emoji: "🥤", blank: 2, choices: ["p", "b", "t", "d"] },
    { id: "pig", word: "pig", level: 1, category: "phonics", emoji: "🐷", blank: 0, choices: ["p", "b", "d", "g"] },
    { id: "bus", word: "bus", level: 1, category: "phonics", emoji: "🚌", blank: 1, choices: ["u", "a", "o", "i"] },
    { id: "bed", word: "bed", level: 1, category: "phonics", emoji: "🛏️", blank: 2, choices: ["d", "b", "t", "p"] },
    { id: "apple", word: "apple", level: 1, category: "everyday", emoji: "🍎", blank: 0, choices: ["a", "e", "o", "u"] },
    { id: "monkey", word: "monkey", level: 1, category: "everyday", emoji: "🐵", blank: 1, choices: ["o", "a", "u", "e"] },
    { id: "duck", word: "duck", level: 1, category: "everyday", emoji: "🦆", blank: 0, choices: ["d", "b", "p", "t"] },
    { id: "star", word: "star", level: 1, category: "everyday", emoji: "⭐", blank: 0, choices: ["s", "z", "c", "f"] },
    { id: "fish", word: "fish", level: 1, category: "everyday", emoji: "🐟", blank: 1, choices: ["i", "e", "a", "o"] },
    { id: "cake", word: "cake", level: 1, category: "everyday", emoji: "🍰", blank: 1, choices: ["a", "o", "e", "i"] },

    { id: "ship", word: "ship", level: 2, category: "phonics", emoji: "🚢", chunk: "sh", at: 0 },
    { id: "shop", word: "shop", level: 2, category: "phonics", emoji: "🏪", chunk: "sh", at: 0 },
    { id: "shell", word: "shell", level: 2, category: "phonics", emoji: "🐚", chunk: "sh", at: 0 },
    { id: "fish", word: "fish", level: 2, category: "phonics", emoji: "🐟", chunk: "sh", at: 2 },
    { id: "chick", word: "chick", level: 2, category: "phonics", emoji: "🐤", chunk: "ch", at: 0 },
    { id: "chips", word: "chips", level: 2, category: "phonics", emoji: "🍟", chunk: "ch", at: 0 },
    { id: "cheese", word: "cheese", level: 2, category: "phonics", emoji: "🧀", chunk: "ch", at: 0 },
    { id: "bath", word: "bath", level: 2, category: "phonics", emoji: "🛁", chunk: "th", at: 2 },
    { id: "moth", word: "moth", level: 2, category: "phonics", emoji: "🦋", chunk: "th", at: 2 },
    { id: "ring", word: "ring", level: 2, category: "phonics", emoji: "💍", chunk: "ng", at: 2 },
    { id: "king", word: "king", level: 2, category: "phonics", emoji: "🤴", chunk: "ng", at: 2 },
    { id: "song", word: "song", level: 2, category: "phonics", emoji: "🎵", chunk: "ng", at: 2 },
    { id: "duck", word: "duck", level: 2, category: "phonics", emoji: "🦆", chunk: "ck", at: 2 },
    { id: "sock", word: "sock", level: 2, category: "phonics", emoji: "🧦", chunk: "ck", at: 2 },
    { id: "clock", word: "clock", level: 2, category: "phonics", emoji: "⏰", chunk: "ck", at: 3 },
    { id: "lock", word: "lock", level: 2, category: "phonics", emoji: "🔒", chunk: "ck", at: 2 },
    { id: "banana", word: "banana", level: 2, category: "everyday", emoji: "🍌", blank: 1, choices: ["a", "o", "e", "u"] },
    { id: "rabbit", word: "rabbit", level: 2, category: "everyday", emoji: "🐰", blank: 1, choices: ["a", "o", "u", "e"] },
    { id: "pencil", word: "pencil", level: 2, category: "everyday", emoji: "✏️", blank: 1, choices: ["e", "a", "i", "o"] }
  ],
  cheer: ["Great job!", "Yay! You got it!", "Super star!", "You did it!"],
  roundSize: 6
};
