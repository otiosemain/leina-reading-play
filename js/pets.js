/* Reading Play - cute SVG buddies: Kitty, Rabbit, Unicorn, Piggy.
   Phase 3: colour swaps (palette parameters) + dress-up accessories rendered on the SVG. */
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

  /* Colour themes. "classic" keeps each buddy's original look (palette = null). */
  var COLORS = [
    { id: "classic", name: "Classic", free: true, swatch: "#ffc6da", p: null },
    { id: "strawberry", name: "Strawberry Pink", swatch: "#ff6fa5",
      p: { body: "#ff9cc2", light: "#ffd0e2", inner: "#ff5f97", line: "#d94a80", dark: "#c9356c", mane1: "#ff5f97", mane2: "#ffd166", mane3: "#ff8fbd" } },
    { id: "lavender", name: "Lavender Dream", swatch: "#b79cff",
      p: { body: "#d3c2ff", light: "#ece5ff", inner: "#a98cf5", line: "#8a6fd6", dark: "#6f52c4", mane1: "#b79cff", mane2: "#ff9fd0", mane3: "#8fd3ff" } },
    { id: "mint", name: "Mint Cream", swatch: "#8fe3c0",
      p: { body: "#b5efd6", light: "#e2fbf0", inner: "#6fd3aa", line: "#4fb58c", dark: "#2f8f6a", mane1: "#6fd3aa", mane2: "#fff1a8", mane3: "#a8e6cf" } },
    { id: "buttercup", name: "Buttercup Sunny", swatch: "#ffd95a",
      p: { body: "#ffe28a", light: "#fff4c9", inner: "#ffc93c", line: "#d9a520", dark: "#b8860b", mane1: "#ffc93c", mane2: "#ff9fbd", mane3: "#ffe28a" } },
    { id: "sky", name: "Sky Blue", swatch: "#8fd3ff",
      p: { body: "#aee0ff", light: "#e0f4ff", inner: "#6cc0f5", line: "#4a9fd8", dark: "#2f7fb8", mane1: "#6cc0f5", mane2: "#b79cff", mane3: "#8fd3ff" } },
    { id: "peachy", name: "Peachy Gold", swatch: "#ffb98a",
      p: { body: "#ffc9a3", light: "#ffe6d4", inner: "#ffa46e", line: "#e0864f", dark: "#c26a36", mane1: "#ffa46e", mane2: "#ffd166", mane3: "#ffb98a" } }
  ];
  var ACCESSORIES = [
    { id: "none", name: "None", icon: "🚫" },
    { id: "bow", name: "Pink Bow", icon: "🎀" },
    { id: "crown", name: "Sparkle Crown", icon: "👑" },
    { id: "starglasses", name: "Star Glasses", icon: "🌟" },
    { id: "flower", name: "Flower Clip", icon: "🌸" },
    { id: "heartshades", name: "Heart Shades", icon: "💗" },
    { id: "halo", name: "Magic Halo", icon: "😇" }
  ];
  function colorById(id) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i]; return null; }
  function accById(id) { for (var i = 0; i < ACCESSORIES.length; i++) if (ACCESSORIES[i].id === id) return ACCESSORIES[i]; return null; }

  /* Per-buddy anchor points so accessories sit nicely on every head. */
  var ANCHORS = {
    kitty:   { eyeY: 94,  glasses: [78, 122], crown: [100, 52], halo: [100, 22], side: [150, 58], wand: [168, 150] },
    rabbit:  { eyeY: 100, glasses: [80, 120], crown: [100, 64], halo: [100, 8],  side: [128, 72], wand: [168, 150] },
    unicorn: { eyeY: 98,  glasses: [80, 120], crown: [136, 50], halo: [100, 10], side: [66, 60],  wand: [168, 150] },
    piggy:   { eyeY: 92,  glasses: [78, 122], crown: [100, 54], halo: [100, 16], side: [150, 62], wand: [168, 150] }
  };

  function star(cx, cy, r, fill, stroke) {
    var pts = [], i, a, rr;
    for (i = 0; i < 10; i++) {
      a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? r * 0.45 : r;
      pts.push((cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(" ") + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  function heart(cx, cy, s, fill, stroke) {
    return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" d="M0 8 C-14 -2 -10 -14 0 -7 C10 -14 14 -2 0 8 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>';
  }
  function flower(x, y, s) {
    var petals = "", i, a;
    for (i = 0; i < 5; i++) {
      a = i * 72;
      petals += '<ellipse cx="0" cy="-9" rx="6" ry="8" fill="#ff8fbd" stroke="#e0557f" stroke-width="1.5" transform="rotate(' + a + ')"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + petals + '<circle r="4.5" fill="#ffd166" stroke="#c98a00" stroke-width="1.5"/></g>';
  }

  function accessorySvg(id, acc) {
    var a = ANCHORS[id] || ANCHORS.kitty, g = ANCHORS[id] ? a.glasses : a.glasses;
    var ex1 = g[0], ex2 = g[1], ey = a.eyeY;
    if (!acc || acc === "none") return "";
    if (acc === "bow") {
      return '<g class="acc acc-bow">' + bow(a.side[0], a.side[1], 1.15, "#ff4f9a") +
        '<circle cx="' + a.side[0] + '" cy="' + a.side[1] + '" r="5" fill="#fff0f6" stroke="#ff4f9a" stroke-width="2"/></g>';
    }
    if (acc === "crown") {
      var cx = a.crown[0], cy = a.crown[1];
      return '<g class="acc acc-crown" transform="translate(' + cx + ' ' + cy + ')">' +
        '<path d="M-30 8 L-32 -20 L-16 -6 L0 -26 L16 -6 L32 -20 L30 8 Z" fill="#ffd166" stroke="#c98a00" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="-30" y="4" width="60" height="9" rx="4" fill="#ffbf1f" stroke="#c98a00" stroke-width="2"/>' +
        '<circle cx="-16" cy="8.5" r="3" fill="#ff4f9a"/><circle cx="0" cy="8.5" r="3" fill="#7c5cff"/><circle cx="16" cy="8.5" r="3" fill="#3fb0e0"/>' +
        star(0, -27, 5, "#fff6c2", "#c98a00") + '</g>';
    }
    if (acc === "starglasses") {
      return '<g class="acc acc-starglasses">' +
        '<path d="M' + (ex1 - 16) + ' ' + (ey - 2) + ' L' + (ex1 - 30) + ' ' + (ey - 8) + ' M' + (ex2 + 16) + ' ' + (ey - 2) + ' L' + (ex2 + 30) + ' ' + (ey - 8) + '" stroke="#e0a800" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M' + (ex1 + 16) + ' ' + (ey - 2) + ' Q100 ' + (ey - 10) + ' ' + (ex2 - 16) + ' ' + (ey - 2) + '" stroke="#e0a800" stroke-width="3" fill="none"/>' +
        star(ex1, ey, 18, "#ffe27a", "#e0a800") + star(ex2, ey, 18, "#ffe27a", "#e0a800") +
        '<circle cx="' + (ex1 + 1) + '" cy="' + (ey + 1) + '" r="3.2" fill="#2b2d42"/><circle cx="' + (ex2 + 1) + '" cy="' + (ey + 1) + '" r="3.2" fill="#2b2d42"/></g>';
    }
    if (acc === "flower") {
      return '<g class="acc acc-flower">' + flower(a.side[0], a.side[1], 1.15) + '</g>';
    }
    if (acc === "heartshades") {
      return '<g class="acc acc-heartshades">' +
        '<path d="M' + (ex1 - 16) + ' ' + (ey - 3) + ' L' + (ex1 - 30) + ' ' + (ey - 9) + ' M' + (ex2 + 16) + ' ' + (ey - 3) + ' L' + (ex2 + 30) + ' ' + (ey - 9) + '" stroke="#c2185b" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M' + (ex1 + 15) + ' ' + (ey - 3) + ' Q100 ' + (ey - 11) + ' ' + (ex2 - 15) + ' ' + (ey - 3) + '" stroke="#c2185b" stroke-width="3.5" fill="none"/>' +
        heart(ex1, ey - 4, 1.55, "#ff5c9d", "#c2185b") + heart(ex2, ey - 4, 1.55, "#ff5c9d", "#c2185b") +
        '<path d="M' + (ex1 - 8) + ' ' + (ey - 8) + ' q4 -4 8 -2" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>' +
        '<path d="M' + (ex2 - 8) + ' ' + (ey - 8) + ' q4 -4 8 -2" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>';
    }
    if (acc === "halo") {
      var hx = a.halo[0], hy = a.halo[1];
      return '<g class="acc acc-halo">' +
        '<ellipse cx="' + hx + '" cy="' + hy + '" rx="34" ry="9" fill="none" stroke="#ffd166" stroke-width="6"/>' +
        '<ellipse cx="' + hx + '" cy="' + hy + '" rx="34" ry="9" fill="none" stroke="#fff3bf" stroke-width="2"/>' +
        star(hx + 40, hy - 6, 6, "#fff6c2", "#e0a800") + star(hx - 42, hy + 4, 4.5, "#fff6c2", "#e0a800") + '</g>';
    }
    return "";
  }

  function kitty(c) {
    c = c || { body: "#ffc6da", light: "#ffe3ee", inner: "#ff7fa8", line: "#d96a90", dark: "#e0557f", ear: "#ffb3cc", tail: "#f7a8c4" };
    var ear = c.ear || c.light, tail = c.tail || c.body;
    return '<path d="M150 150 C185 150 188 110 165 108" stroke="' + tail + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="100" cy="150" rx="46" ry="34" fill="' + c.body + '"/>' +
    '<path d="M52 70 L44 24 L84 50 Z" fill="' + ear + '"/><path d="M148 70 L156 24 L116 50 Z" fill="' + ear + '"/>' +
    '<path d="M56 64 L52 36 L76 52 Z" fill="' + c.inner + '"/><path d="M144 64 L148 36 L124 52 Z" fill="' + c.inner + '"/>' +
    '<ellipse cx="100" cy="98" rx="62" ry="54" fill="' + c.body + '"/>' +
    '<ellipse cx="100" cy="112" rx="40" ry="30" fill="' + c.light + '"/>' +
    eyes(78, 122, 94) +
    '<path d="M95 112 L105 112 L100 118 Z" fill="' + c.dark + '"/>' + smile(100, 120) +
    '<g stroke="' + c.line + '" stroke-width="2" stroke-linecap="round"><path d="M60 112 L34 106"/><path d="M60 120 L34 124"/><path d="M140 112 L166 106"/><path d="M140 120 L166 124"/></g>' +
    bow(140, 50, 1, c.dark) +
    '<circle cx="100" cy="150" r="7" fill="#ffd166" stroke="#c98a00" stroke-width="2"/>';
  }
  function rabbit(c) {
    c = c || { body: "#fff6fb", light: "#ffb3cc", inner: "#ffb3cc", line: "#f3c6dc", dark: "#e0557f" };
    return '<ellipse cx="74" cy="44" rx="15" ry="40" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="126" cy="44" rx="15" ry="40" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="74" cy="46" rx="7" ry="28" fill="' + c.inner + '"/><ellipse cx="126" cy="46" rx="7" ry="28" fill="' + c.inner + '"/>' +
    '<ellipse cx="100" cy="152" rx="44" ry="32" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="100" cy="104" rx="60" ry="50" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    eyes(80, 120, 100) +
    '<ellipse cx="100" cy="118" rx="6" ry="4.5" fill="#e0557f"/>' + smile(100, 124) +
    bow(66, 70, 0.9, "#7c5cff") +
    '<path d="M70 146 Q100 160 130 146 L134 160 Q100 176 66 160 Z" fill="#b9a4ff"/>';
  }
  function unicorn(c) {
    c = c || { body: "#ffffff", light: "#ffe6f2", inner: "#ffd6e8", line: "#e6dcf5", dark: "#c98ab0", mane1: "#ff8fc0", mane2: "#ffd166", mane3: "#8fd3ff" };
    var m1 = c.mane1, m3 = c.mane3 || "#8fd3ff";
    return '<path d="M100 6 L90 52 L110 52 Z" fill="#ffd166" stroke="#e0a800" stroke-width="2"/>' +
    '<path d="M92 40 L108 36 M93 28 L107 24" stroke="#e0a800" stroke-width="2"/>' +
    '<path d="M62 60 C40 70 36 120 52 140 C60 110 58 84 74 70 Z" fill="' + m1 + '"/>' +
    '<path d="M60 66 C46 80 44 112 54 130" stroke="' + (c.mane2 || "#ffd166") + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M138 60 C160 70 164 120 148 140 C140 110 142 84 126 70 Z" fill="' + m3 + '"/>' +
    '<path d="M140 66 C154 80 156 112 146 130" stroke="#b9a4ff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M70 40 L62 16 L86 32 Z" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="2"/><path d="M130 40 L138 16 L114 32 Z" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="2"/>' +
    '<ellipse cx="100" cy="152" rx="44" ry="32" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="100" cy="100" rx="58" ry="52" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="100" cy="124" rx="30" ry="20" fill="' + c.light + '"/>' +
    eyes(80, 120, 98) +
    '<circle cx="93" cy="124" r="2" fill="#c98ab0"/><circle cx="107" cy="124" r="2" fill="#c98ab0"/>' +
    smile(100, 130) +
    '<path d="M84 56 Q100 70 116 56 Q108 50 100 54 Q92 50 84 56Z" fill="' + m1 + '"/>' +
    '<circle cx="100" cy="150" r="6" fill="#b9a4ff"/>';
  }
  function piggy(c) {
    c = c || { body: "#ffc1d6", light: "#ffd9e6", inner: "#ff8fb5", line: "#e58aad", dark: "#d9557f" };
    return '<path d="M146 150 q16 -4 12 -16 q-4 -8 -12 -2 q8 2 4 10" stroke="' + c.line + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="100" cy="152" rx="46" ry="32" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="62" cy="182" rx="12" ry="7" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="138" cy="182" rx="12" ry="7" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    /* rounded floppy ears */
    '<path d="M50 66 C36 34 52 18 74 30 C84 36 84 52 76 62 Z" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M150 66 C164 34 148 18 126 30 C116 36 116 52 124 62 Z" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M56 58 C48 40 56 30 70 36 C76 40 76 50 72 56 Z" fill="' + c.inner + '"/>' +
    '<path d="M144 58 C152 40 144 30 130 36 C124 40 124 50 128 56 Z" fill="' + c.inner + '"/>' +
    '<ellipse cx="100" cy="98" rx="62" ry="52" fill="' + c.body + '" stroke="' + c.line + '" stroke-width="3"/>' +
    eyes(78, 122, 92) +
    /* little snout */
    '<ellipse cx="100" cy="118" rx="24" ry="16" fill="' + c.light + '" stroke="' + c.line + '" stroke-width="3"/>' +
    '<ellipse cx="92" cy="118" rx="3.5" ry="5" fill="' + c.dark + '"/><ellipse cx="108" cy="118" rx="3.5" ry="5" fill="' + c.dark + '"/>' +
    smile(100, 136) +
    bow(140, 52, 0.85, "#e0557f");
  }

  var DRAW = { kitty: kitty, rabbit: rabbit, unicorn: unicorn, piggy: piggy };
  var PETS = {
    kitty: { id: "kitty", name: "Kitty", hello: "Meow! Let's play!" },
    rabbit: { id: "rabbit", name: "Rabbit", hello: "Hop hop! Ready to read?" },
    unicorn: { id: "unicorn", name: "Unicorn", hello: "Sparkle time! Let's read!" },
    piggy: { id: "piggy", name: "Piggy", hello: "Oink oink! Let's play!" }
  };

  /* render(petId, colorId, accessoryId) -> SVG string with colour + accessory applied. */
  function render(id, colorId, accId) {
    if (!DRAW[id]) id = "kitty";
    var col = colorById(colorId);
    var pal = col ? col.p : null;
    var acc = accById(accId) ? accId : "none";
    var name = PETS[id].name;
    return '<svg viewBox="0 0 200 200" class="pet-svg" role="img" aria-label="' + name + '" data-pet-id="' + id +
      '" data-color="' + (col ? col.id : "classic") + '" data-accessory="' + acc + '">' +
      DRAW[id](pal) + accessorySvg(id, acc) + '</svg>';
  }
  Object.keys(PETS).forEach(function (id) { PETS[id].svg = render(id, "classic", "none"); });

  window.RPPets = {
    list: ["kitty", "rabbit", "unicorn", "piggy"],
    get: function (id) { return PETS[id] || null; },
    svg: function (id) { return render(id, "classic", "none"); },
    render: render,
    colors: COLORS.map(function (c) { return { id: c.id, name: c.name, free: !!c.free, swatch: c.swatch }; }),
    accessories: ACCESSORIES.map(function (a) { return { id: a.id, name: a.name, icon: a.icon }; }),
    isColor: function (id) { return !!colorById(id); },
    isAccessory: function (id) { return !!accById(id); },
    colorName: function (id) { var c = colorById(id); return c ? c.name : ""; },
    accessoryName: function (id) { var a = accById(id); return a ? a.name : ""; }
  };
})();
