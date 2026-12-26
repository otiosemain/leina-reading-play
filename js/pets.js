/* Reading Play - cute SVG buddies: Kitty, Rabbit, Unicorn */
(function () {
  function eyes(cx1, cx2, cy) {
    return '<g class="pet-eyes">' +
      '<ellipse cx="' + cx1 + '" cy="' + cy + '" rx="7" ry="9" fill="#2b2d42"/>' +
      '<ellipse cx="' + cx2 + '" cy="' + cy + '" rx="7" ry="9" fill="#2b2d42"/>' +
      '<circle cx="' + (cx1 + 2.5) + '" cy="' + (cy - 3) + '" r="2.6" fill="#fff"/>' +
      '<circle cx="' + (cx2 + 2.5) + '" cy="' + (cy - 3) + '" r="2.6" fill="#fff"/>' +
      '</g>' +
      '<ellipse cx="' + (cx1 - 12) + '" cy="' + (cy + 12) + '" rx="7" ry="4.5" fill="#ff9fbd" opacity=".75"/>' +
      '<ellipse cx="' + (cx2 + 12) + '" cy="' + (cy + 12) + '" rx="7" ry="4.5" fill="#ff9fbd" opacity=".75"/>';
  }
  function smile(cx, cy) {
    return '<path d="M' + (cx - 7) + ' ' + cy + ' Q' + cx + ' ' + (cy + 8) + ' ' + (cx + 7) + ' ' + cy + '" stroke="#2b2d42" stroke-width="3" fill="none" stroke-linecap="round"/>';
  }
  function bow(x, y, s, c) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M0 0 C-22 -16 -26 12 0 4 Z" fill="' + c + '"/>' +
      '<path d="M0 0 C22 -16 26 12 0 4 Z" fill="' + c + '"/>' +
      '<circle r="5" fill="#ffd6e6" stroke="' + c + '" stroke-width="2"/></g>';
  }
  var kitty =
    '<svg viewBox="0 0 200 200" class="pet-svg" role="img" aria-label="Kitty">' +
    '<path d="M150 150 C185 150 188 110 165 108" stroke="#f7a8c4" stroke-width="12" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="100" cy="150" rx="46" ry="34" fill="#ffc6da"/>' +
    '<path d="M52 70 L44 24 L84 50 Z" fill="#ffb3cc"/><path d="M148 70 L156 24 L116 50 Z" fill="#ffb3cc"/>' +
    '<path d="M56 64 L52 36 L76 52 Z" fill="#ff7fa8"/><path d="M144 64 L148 36 L124 52 Z" fill="#ff7fa8"/>' +
    '<ellipse cx="100" cy="98" rx="62" ry="54" fill="#ffc6da"/>' +
    '<ellipse cx="100" cy="112" rx="40" ry="30" fill="#ffe3ee"/>' +
    eyes(78, 122, 94) +
    '<path d="M95 112 L105 112 L100 118 Z" fill="#e0557f"/>' + smile(100, 120) +
    '<g stroke="#d96a90" stroke-width="2" stroke-linecap="round"><path d="M60 112 L34 106"/><path d="M60 120 L34 124"/><path d="M140 112 L166 106"/><path d="M140 120 L166 124"/></g>' +
    bow(140, 50, 1, "#e0557f") +
    '<circle cx="100" cy="150" r="7" fill="#ffd166" stroke="#c98a00" stroke-width="2"/>' +
    '</svg>';
  var rabbit =
    '<svg viewBox="0 0 200 200" class="pet-svg" role="img" aria-label="Rabbit">' +
    '<ellipse cx="74" cy="44" rx="15" ry="40" fill="#fff6fb" stroke="#f3c6dc" stroke-width="3"/>' +
    '<ellipse cx="126" cy="44" rx="15" ry="40" fill="#fff6fb" stroke="#f3c6dc" stroke-width="3"/>' +
    '<ellipse cx="74" cy="46" rx="7" ry="28" fill="#ffb3cc"/><ellipse cx="126" cy="46" rx="7" ry="28" fill="#ffb3cc"/>' +
    '<ellipse cx="100" cy="152" rx="44" ry="32" fill="#fff6fb" stroke="#f3c6dc" stroke-width="3"/>' +
    '<ellipse cx="100" cy="104" rx="60" ry="50" fill="#fff6fb" stroke="#f3c6dc" stroke-width="3"/>' +
    eyes(80, 120, 100) +
    '<ellipse cx="100" cy="118" rx="6" ry="4.5" fill="#e0557f"/>' + smile(100, 124) +
    bow(66, 70, 0.9, "#7c5cff") +
    '<path d="M70 146 Q100 160 130 146 L134 160 Q100 176 66 160 Z" fill="#b9a4ff"/>' +
    '</svg>';
  var unicorn =
    '<svg viewBox="0 0 200 200" class="pet-svg" role="img" aria-label="Unicorn">' +
    '<path d="M100 6 L90 52 L110 52 Z" fill="#ffd166" stroke="#e0a800" stroke-width="2"/>' +
    '<path d="M92 40 L108 36 M93 28 L107 24" stroke="#e0a800" stroke-width="2"/>' +
    '<path d="M62 60 C40 70 36 120 52 140 C60 110 58 84 74 70 Z" fill="#ff8fc0"/>' +
    '<path d="M60 66 C46 80 44 112 54 130" stroke="#ffd166" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M138 60 C160 70 164 120 148 140 C140 110 142 84 126 70 Z" fill="#8fd3ff"/>' +
    '<path d="M140 66 C154 80 156 112 146 130" stroke="#b9a4ff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M70 40 L62 16 L86 32 Z" fill="#fff"/><path d="M130 40 L138 16 L114 32 Z" fill="#fff"/>' +
    '<ellipse cx="100" cy="152" rx="44" ry="32" fill="#ffffff" stroke="#e6dcf5" stroke-width="3"/>' +
    '<ellipse cx="100" cy="100" rx="58" ry="52" fill="#ffffff" stroke="#e6dcf5" stroke-width="3"/>' +
    '<ellipse cx="100" cy="124" rx="30" ry="20" fill="#ffe6f2"/>' +
    eyes(80, 120, 98) +
    '<circle cx="93" cy="124" r="2" fill="#c98ab0"/><circle cx="107" cy="124" r="2" fill="#c98ab0"/>' +
    smile(100, 130) +
    '<path d="M84 56 Q100 70 116 56 Q108 50 100 54 Q92 50 84 56Z" fill="#ff8fc0"/>' +
    '<circle cx="100" cy="150" r="6" fill="#b9a4ff"/>' +
    '</svg>';
  var PETS = {
    kitty: { id: "kitty", name: "Kitty", svg: kitty, hello: "Meow! Let's play!" },
    rabbit: { id: "rabbit", name: "Rabbit", svg: rabbit, hello: "Hop hop! Ready to read?" },
    unicorn: { id: "unicorn", name: "Unicorn", svg: unicorn, hello: "Sparkle time! Let's read!" }
  };
  window.RPPets = {
    list: ["kitty", "rabbit", "unicorn"],
    get: function (id) { return PETS[id] || null; },
    svg: function (id) { return (PETS[id] || PETS.kitty).svg; }
  };
})();
