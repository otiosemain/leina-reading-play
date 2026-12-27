/* Reading Play - vivid 4:3 picture-book SVG illustrations for Storybook */
(function () {
  function skyMeadow(skyTop, skyBot, hill1, hill2, sun) {
    return (
      '<rect width="400" height="300" fill="' + skyTop + '"/>' +
      '<rect y="120" width="400" height="180" fill="' + skyBot + '" opacity=".55"/>' +
      (sun !== false
        ? '<circle cx="336" cy="54" r="28" fill="#ffd166"/>' +
          '<circle cx="336" cy="54" r="36" fill="#ffd166" opacity=".28"/>'
        : '') +
      '<g fill="#ffffff" opacity=".9">' +
        '<ellipse cx="78" cy="56" rx="28" ry="14"/><ellipse cx="100" cy="50" rx="22" ry="16"/><ellipse cx="58" cy="58" rx="18" ry="11"/>' +
        '<ellipse cx="222" cy="44" rx="24" ry="12"/><ellipse cx="242" cy="40" rx="18" ry="13"/>' +
      '</g>' +
      '<ellipse cx="110" cy="285" rx="190" ry="74" fill="' + hill1 + '"/>' +
      '<ellipse cx="315" cy="292" rx="185" ry="76" fill="' + hill2 + '"/>'
    );
  }

  function roomBg(wall, floor) {
    return (
      '<rect width="400" height="215" fill="' + wall + '"/>' +
      '<rect y="215" width="400" height="85" fill="' + floor + '"/>' +
      '<rect y="212" width="400" height="6" fill="#e5c8a8"/>' +
      '<rect x="28" y="34" width="84" height="72" rx="10" fill="#dff3ff" stroke="#ffffff" stroke-width="5"/>' +
      '<line x1="70" y1="34" x2="70" y2="106" stroke="#ffffff" stroke-width="4"/>' +
      '<line x1="28" y1="70" x2="112" y2="70" stroke="#ffffff" stroke-width="4"/>'
    );
  }

  function sparkles(pts) {
    return pts.map(function (p) {
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + (p[2] || 1) + ')" fill="#ffd166">' +
        '<path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z"/></g>';
    }).join("");
  }

  function cuteEyes(x1, x2, y, happy) {
    if (happy) {
      return '<path d="M' + (x1 - 5) + ' ' + y + ' Q' + x1 + ' ' + (y - 7) + ' ' + (x1 + 5) + ' ' + y + '" stroke="#2b2d42" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (x2 - 5) + ' ' + y + ' Q' + x2 + ' ' + (y - 7) + ' ' + (x2 + 5) + ' ' + y + '" stroke="#2b2d42" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="' + (x1 - 8) + '" cy="' + (y + 7) + '" rx="5" ry="3" fill="#ff9fbd" opacity=".8"/>' +
        '<ellipse cx="' + (x2 + 8) + '" cy="' + (y + 7) + '" rx="5" ry="3" fill="#ff9fbd" opacity=".8"/>';
    }
    return '<ellipse cx="' + x1 + '" cy="' + y + '" rx="4.5" ry="6" fill="#2b2d42"/>' +
      '<ellipse cx="' + x2 + '" cy="' + y + '" rx="4.5" ry="6" fill="#2b2d42"/>' +
      '<circle cx="' + (x1 + 1.6) + '" cy="' + (y - 2) + '" r="1.8" fill="#fff"/>' +
      '<circle cx="' + (x2 + 1.6) + '" cy="' + (y - 2) + '" r="1.8" fill="#fff"/>' +
      '<ellipse cx="' + (x1 - 8) + '" cy="' + (y + 7) + '" rx="5" ry="3" fill="#ff9fbd" opacity=".8"/>' +
      '<ellipse cx="' + (x2 + 8) + '" cy="' + (y + 7) + '" rx="5" ry="3" fill="#ff9fbd" opacity=".8"/>';
  }

  function redHat(x, y, s, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')">' +
      '<ellipse cx="0" cy="14" rx="44" ry="12" fill="#c9373d"/>' +
      '<path d="M-28 12 C-28 -22 28 -22 28 12 Z" fill="#e64850"/>' +
      '<rect x="-28" y="3" width="56" height="9" rx="4" fill="#ffd166"/>' +
      '<circle cx="16" cy="-4" r="6" fill="#ff9fbd"/>' +
      '<circle cx="16" cy="-4" r="2.5" fill="#fff"/></g>';
  }

  function kittyChar(x, y, s, happy) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M36 42 C60 40 62 12 46 12" stroke="#f7a8c4" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="40" rx="32" ry="25" fill="#ffc6da"/>' +
      '<path d="M-32 -14 L-38 -48 L-10 -26 Z" fill="#ffb3cc"/>' +
      '<path d="M32 -14 L38 -48 L10 -26 Z" fill="#ffb3cc"/>' +
      '<path d="M-29 -18 L-32 -39 L-14 -25 Z" fill="#ff7fa8"/>' +
      '<path d="M29 -18 L32 -39 L14 -25 Z" fill="#ff7fa8"/>' +
      '<ellipse cx="0" cy="4" rx="42" ry="36" fill="#ffc6da"/>' +
      '<ellipse cx="0" cy="14" rx="26" ry="20" fill="#ffe3ee"/>' +
      cuteEyes(-14, 14, 2, happy) +
      '<path d="M-4 13 L4 13 L0 18 Z" fill="#e0557f"/>' +
      '<path d="M-6 20 Q0 26 6 20" stroke="#2b2d42" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="0" cy="40" r="5" fill="#ffd166" stroke="#c98a00" stroke-width="1.5"/>' +
    '</g>';
  }

  function dogChar(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M34 38 C52 28 54 10 44 8" stroke="#c98b55" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="38" rx="34" ry="24" fill="#e2a86e"/>' +
      '<ellipse cx="-38" cy="4" rx="14" ry="28" fill="#b7773f" transform="rotate(14 -38 4)"/>' +
      '<ellipse cx="38" cy="4" rx="14" ry="28" fill="#b7773f" transform="rotate(-14 38 4)"/>' +
      '<ellipse cx="0" cy="2" rx="38" ry="33" fill="#e2a86e"/>' +
      '<ellipse cx="0" cy="14" rx="22" ry="16" fill="#fff0dc"/>' +
      cuteEyes(-13, 13, -1, false) +
      '<ellipse cx="0" cy="10" rx="7" ry="5" fill="#3a2a24"/>' +
      '<path d="M-6 18 Q0 24 6 18" stroke="#2b2d42" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<rect x="-24" y="29" width="48" height="8" rx="4" fill="#1f6fbf"/>' +
    '</g>';
  }

  function pigChar(x, y, s, happy) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<ellipse cx="0" cy="42" rx="38" ry="28" fill="#ffb8cf"/>' +
      '<path d="M-30 -18 L-38 -42 L-12 -28 Z" fill="#ff96b9"/>' +
      '<path d="M30 -18 L38 -42 L12 -28 Z" fill="#ff96b9"/>' +
      '<ellipse cx="0" cy="2" rx="42" ry="36" fill="#ffb8cf"/>' +
      cuteEyes(-15, 15, -4, happy) +
      '<ellipse cx="0" cy="12" rx="16" ry="11" fill="#ff89b0"/>' +
      '<circle cx="-5" cy="12" r="2.8" fill="#8f234b"/><circle cx="5" cy="12" r="2.8" fill="#8f234b"/>' +
      '<path d="M-7 25 Q0 31 7 25" stroke="#2b2d42" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '</g>';
  }

  function duckChar(x, y, s, happy) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<ellipse cx="0" cy="38" rx="34" ry="24" fill="#ffd95a"/>' +
      '<ellipse cx="-26" cy="38" rx="14" ry="10" fill="#f7c431" transform="rotate(-18 -26 38)"/>' +
      '<ellipse cx="26" cy="38" rx="14" ry="10" fill="#f7c431" transform="rotate(18 26 38)"/>' +
      '<circle cx="0" cy="0" r="32" fill="#ffe173"/>' +
      '<path d="M-6 -32 Q0 -44 8 -32" stroke="#f7c431" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      cuteEyes(-12, 12, -4, happy) +
      '<ellipse cx="0" cy="10" rx="15" ry="8" fill="#ff8c38"/>' +
      '<path d="M-9 10 Q0 15 9 10" stroke="#b4530a" stroke-width="2" fill="none"/>' +
    '</g>';
  }

  function busArt(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<rect x="-86" y="-44" width="172" height="82" rx="18" fill="#ffc233" stroke="#c98a00" stroke-width="4"/>' +
      '<rect x="-74" y="-32" width="40" height="30" rx="6" fill="#dff3ff" stroke="#1f6fbf" stroke-width="2.5"/>' +
      '<rect x="-24" y="-32" width="40" height="30" rx="6" fill="#dff3ff" stroke="#1f6fbf" stroke-width="2.5"/>' +
      '<rect x="26" y="-32" width="48" height="30" rx="6" fill="#dff3ff" stroke="#1f6fbf" stroke-width="2.5"/>' +
      '<rect x="-86" y="8" width="172" height="10" fill="#e64850"/>' +
      '<circle cx="-50" cy="40" r="16" fill="#2b2d42"/><circle cx="-50" cy="40" r="7" fill="#d9e0e8"/>' +
      '<circle cx="50" cy="40" r="16" fill="#2b2d42"/><circle cx="50" cy="40" r="7" fill="#d9e0e8"/>' +
      '<circle cx="84" cy="22" r="6" fill="#fff8dc"/>' +
    '</g>';
  }

  function fishChar(x, y, s, happy) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M-32 0 L-58 -22 L-54 0 L-58 22 Z" fill="#ff7fa8"/>' +
      '<ellipse cx="0" cy="0" rx="38" ry="25" fill="#46b3e6"/>' +
      '<ellipse cx="8" cy="4" rx="22" ry="15" fill="#8ad8fa" opacity=".7"/>' +
      '<path d="M-6 -24 Q8 -38 18 -20" fill="#ff7fa8"/>' +
      cuteEyes(10, 24, -4, happy) +
      '<path d="M16 8 Q22 14 28 8" stroke="#2b2d42" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '</g>';
  }

  function cakeArt(x, y, s, withStar) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<ellipse cx="0" cy="30" rx="52" ry="12" fill="#e8eef5" stroke="#9aa8b8" stroke-width="2"/>' +
      '<rect x="-40" y="-12" width="80" height="40" rx="10" fill="#f7c58b" stroke="#c98a4b" stroke-width="2.5"/>' +
      '<path d="M-42 -10 Q-28 8 -14 -8 Q0 8 14 -8 Q28 8 42 -10 L42 -18 Q0 -26 -42 -18 Z" fill="#ff9fbd"/>' +
      '<circle cx="-18" cy="-14" r="5" fill="#e64850"/><circle cx="18" cy="-14" r="5" fill="#e64850"/>' +
      (withStar
        ? '<rect x="-2" y="-36" width="4" height="20" fill="#ffd166"/>' +
          '<path d="M0 -54 L5 -42 L18 -42 L8 -34 L12 -22 L0 -29 L-12 -22 L-8 -34 L-18 -42 L-5 -42 Z" fill="#ffd166" stroke="#c98a00" stroke-width="2"/>'
        : '') +
    '</g>';
  }

  function appleArt(x, y, s, color) {
    var fill = color || "#e64850";
    var hi = color === "#ffd166" ? "#fff3b0" : "#ff8e96";
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M0 -18 C-16 -24 -28 -8 -24 10 C-20 26 -6 28 0 22 C6 28 20 26 24 10 C28 -8 16 -24 0 -18 Z" fill="' + fill + '" stroke="#8f2329" stroke-width="2" stroke-opacity=".35"/>' +
      '<ellipse cx="-9" cy="-4" rx="5" ry="9" fill="' + hi + '" opacity=".65" transform="rotate(-15 -9 -4)"/>' +
      '<path d="M0 -18 Q2 -30 8 -32" stroke="#7a4e22" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="11" cy="-24" rx="10" ry="5" fill="#237a36" transform="rotate(-20 11 -24)"/>' +
    '</g>';
  }

  function cupArt(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M26 -14 C44 -14 44 16 24 16" stroke="#1f6fbf" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-28 -22 L28 -22 L22 28 C20 34 -20 34 -22 28 Z" fill="#6cc1ff" stroke="#1f6fbf" stroke-width="3"/>' +
      '<ellipse cx="0" cy="-22" rx="28" ry="7" fill="#dff3ff" stroke="#1f6fbf" stroke-width="3"/>' +
      '<path d="M-12 2 L0 -8 L12 2 L0 12 Z" fill="#ffd166"/>' +
    '</g>';
  }

  function bedArt(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<rect x="-78" y="-34" width="14" height="72" rx="5" fill="#9b6a43"/>' +
      '<rect x="64" y="-12" width="14" height="50" rx="5" fill="#9b6a43"/>' +
      '<rect x="-68" y="-8" width="136" height="32" rx="8" fill="#ffffff" stroke="#c9d1da" stroke-width="2"/>' +
      '<rect x="-64" y="-18" width="38" height="18" rx="8" fill="#ffe3ee" stroke="#f7a8c4" stroke-width="2"/>' +
      '<rect x="-24" y="-10" width="90" height="34" rx="10" fill="#a875ff"/>' +
      '<rect x="-72" y="20" width="144" height="12" rx="4" fill="#b7773f"/>' +
    '</g>';
  }

  function monkeyChar(x, y, s, happy) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M30 42 C58 46 66 12 48 6" stroke="#9b6036" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="40" rx="30" ry="24" fill="#9b6036"/>' +
      '<ellipse cx="0" cy="42" rx="18" ry="16" fill="#f3cfa8"/>' +
      '<circle cx="-38" cy="0" r="14" fill="#9b6036"/><circle cx="-38" cy="0" r="8" fill="#f3cfa8"/>' +
      '<circle cx="38" cy="0" r="14" fill="#9b6036"/><circle cx="38" cy="0" r="8" fill="#f3cfa8"/>' +
      '<circle cx="0" cy="0" r="35" fill="#9b6036"/>' +
      '<ellipse cx="0" cy="10" rx="26" ry="20" fill="#f3cfa8"/>' +
      '<circle cx="-11" cy="-4" r="13" fill="#f3cfa8"/><circle cx="11" cy="-4" r="13" fill="#f3cfa8"/>' +
      cuteEyes(-12, 12, -4, happy) +
      '<ellipse cx="0" cy="8" rx="5" ry="3.5" fill="#6b3e1f"/>' +
      '<path d="M-8 16 Q0 23 8 16" stroke="#2b2d42" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '</g>';
  }

  function unicornChar(x, y, s, happy) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<ellipse cx="0" cy="42" rx="34" ry="24" fill="#ffffff" stroke="#d9c6f7" stroke-width="2.5"/>' +
      '<path d="M-26 -22 L-34 -50 L-8 -30 Z" fill="#fff" stroke="#d9c6f7" stroke-width="2.5"/>' +
      '<path d="M26 -22 L34 -50 L8 -30 Z" fill="#fff" stroke="#d9c6f7" stroke-width="2.5"/>' +
      '<path d="M-9 -30 L0 -68 L9 -30 Z" fill="#ffd166" stroke="#c98a00" stroke-width="2"/>' +
      '<path d="M-30 -16 C-42 0 -42 22 -30 30" stroke="#ff9fbd" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 -16 C42 0 42 22 30 30" stroke="#8ad8fa" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="2" rx="38" ry="34" fill="#ffffff" stroke="#d9c6f7" stroke-width="2.5"/>' +
      '<ellipse cx="0" cy="14" rx="22" ry="15" fill="#fff1f7"/>' +
      cuteEyes(-13, 13, 0, happy) +
      '<path d="M-6 17 Q0 23 6 17" stroke="#2b2d42" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '</g>';
  }

  function starArt(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M0 -34 L9 -11 L34 -11 L14 4 L21 28 L0 14 L-21 28 L-14 4 L-34 -11 L-9 -11 Z" fill="#ffd166" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/>' +
    '</g>';
  }

  function windSwirl(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85">' +
      '<path d="M0 0 Q26 -14 48 0 Q60 8 52 16"/>' +
      '<path d="M12 18 Q36 8 58 20"/></g>';
  }

  function wrap(inner, label) {
    return '<svg viewBox="0 0 400 300" class="story-svg" role="img" aria-label="' + (label || "Story picture") + '">' + inner + '</svg>';
  }

  var SCENES = {
    /* ---------- Story 1: The Cat's Big Hat ---------- */
    "s01-cover": wrap(
      skyMeadow("#d7f0ff", "#fef6e4", "#9be09b", "#77cc77") +
      sparkles([[76, 98, 0.9], [312, 118, 1.1]]) +
      kittyChar(200, 178, 1.25, true) +
      redHat(200, 112, 1.15, -6),
      "Kitty wearing a big red hat"
    ),
    "s01-p1": wrap(
      skyMeadow("#d7f0ff", "#fef6e4", "#9be09b", "#77cc77") +
      kittyChar(195, 184, 1.2, true) +
      redHat(195, 118, 1.12, -4) +
      sparkles([[115, 108, 0.9], [285, 116, 1]]),
      "The cat has a big red hat"
    ),
    "s01-p2": wrap(
      skyMeadow("#cfe9ff", "#fff5e4", "#9be09b", "#77cc77") +
      windSwirl(64, 96) +
      kittyChar(92, 198, 0.85, false) +
      dogChar(272, 186, 1.15) +
      redHat(272, 128, 1.0, 8),
      "The red hat is on the dog"
    ),
    "s01-p3": wrap(
      skyMeadow("#d9f1ff", "#fff4df", "#9be09b", "#77cc77") +
      windSwirl(72, 86) +
      kittyChar(88, 200, 0.82, false) +
      pigChar(268, 186, 1.12, false) +
      redHat(268, 124, 1.0, -8),
      "The red hat is on the pig"
    ),
    "s01-p4": wrap(
      skyMeadow("#d7f0ff", "#fff8ea", "#b8e6a1", "#8ad68a") +
      '<rect y="232" width="400" height="40" fill="#7d8a97"/>' +
      '<line x1="0" y1="252" x2="400" y2="252" stroke="#ffd166" stroke-width="4" stroke-dasharray="22 16"/>' +
      busArt(246, 196, 1.02) +
      redHat(246, 136, 0.95, 4) +
      kittyChar(76, 204, 0.78, false),
      "The red hat is on the bus"
    ),
    "s01-p5": wrap(
      skyMeadow("#d7f0ff", "#dff6ff", "#9be09b", "#77cc77") +
      '<ellipse cx="235" cy="242" rx="145" ry="44" fill="#4ec1f5"/>' +
      '<ellipse cx="235" cy="246" rx="115" ry="26" fill="#8ad8fa" opacity=".6"/>' +
      kittyChar(82, 198, 0.82, false) +
      fishChar(248, 208, 0.95, false) +
      redHat(252, 166, 0.95, -6),
      "The red hat is on a tiny fish"
    ),
    "s01-p6": wrap(
      skyMeadow("#ffe8f3", "#dff6ff", "#9be09b", "#77cc77") +
      '<ellipse cx="215" cy="248" rx="155" ry="42" fill="#4ec1f5"/>' +
      sparkles([[120, 96, 1.1], [298, 92, 1.2], [218, 66, 0.9]]) +
      kittyChar(96, 196, 0.9, true) +
      fishChar(238, 202, 1.1, true) +
      redHat(242, 152, 1.1, -4) +
      '<path d="M226 116 L232 100 L242 110 L252 100 L258 116 Z" fill="#ffd166" stroke="#c98a00" stroke-width="2"/>',
      "The fish is a happy hat king"
    ),

    /* ---------- Story 2: A Cake for Duck ---------- */
    "s02-cover": wrap(
      roomBg("#fff1db", "#f3d5b5") +
      '<rect x="75" y="198" width="250" height="22" rx="8" fill="#d49a6a"/>' +
      pigChar(136, 152, 0.95, true) +
      duckChar(276, 160, 0.95, true) +
      cakeArt(206, 178, 0.95, true) +
      sparkles([[206, 98, 1.0]]),
      "Pig and Duck with a big star cake"
    ),
    "s02-p1": wrap(
      roomBg("#fff1db", "#f3d5b5") +
      '<rect x="70" y="198" width="260" height="22" rx="8" fill="#d49a6a"/>' +
      pigChar(145, 154, 1.05, true) +
      cakeArt(258, 176, 0.95, false) +
      sparkles([[258, 122, 0.9]]),
      "The pig makes a big cake for Duck"
    ),
    "s02-p2": wrap(
      roomBg("#fff1db", "#f3d5b5") +
      '<rect x="70" y="198" width="260" height="22" rx="8" fill="#d49a6a"/>' +
      pigChar(132, 154, 1.0, true) +
      cupArt(264, 176, 1.15) +
      appleArt(264, 134, 0.85, "#e64850"),
      "The pig puts an apple in the cup"
    ),
    "s02-p3": wrap(
      roomBg("#fff1db", "#f3d5b5") +
      '<rect x="70" y="198" width="260" height="22" rx="8" fill="#d49a6a"/>' +
      pigChar(130, 154, 1.0, true) +
      cakeArt(256, 178, 1.05, true) +
      sparkles([[206, 108, 0.9], [306, 114, 1.0]]),
      "The pig puts a star on the cake"
    ),
    "s02-p4": wrap(
      roomBg("#fff1db", "#f3d5b5") +
      '<rect x="70" y="198" width="260" height="22" rx="8" fill="#d49a6a"/>' +
      duckChar(136, 160, 1.08, false) +
      cakeArt(258, 178, 1.05, true) +
      appleArt(210, 186, 0.55, "#e64850"),
      "Duck looks at the big apple cake"
    ),
    "s02-p5": wrap(
      roomBg("#ffe8e8", "#f3d5b5") +
      '<rect x="70" y="210" width="260" height="20" rx="8" fill="#d49a6a"/>' +
      pigChar(104, 168, 0.9, false) +
      duckChar(256, 186, 1.05, false) +
      redHat(256, 146, 0.82, -5) +
      cakeArt(256, 112, 0.8, true),
      "Duck puts the cake on his hat"
    ),
    "s02-p6": wrap(
      roomBg("#fff4d6", "#f3d5b5") +
      sparkles([[86, 86, 1.0], [316, 88, 1.1], [202, 58, 0.9]]) +
      pigChar(118, 176, 1.0, true) +
      duckChar(258, 184, 1.08, true) +
      redHat(258, 142, 0.82, 4) +
      cakeArt(258, 108, 0.82, true),
      "Duck has a yummy hat cake"
    ),

    /* ---------- Story 3: Monkey and the Star ---------- */
    "s03-cover": wrap(
      skyMeadow("#d7e8ff", "#efe6ff", "#93d99d", "#74c481") +
      sparkles([[80, 92, 1.0], [310, 96, 1.1]]) +
      monkeyChar(136, 188, 1.05, true) +
      unicornChar(268, 180, 1.05, true) +
      starArt(204, 96, 0.85),
      "Monkey and Unicorn with a bright yellow star"
    ),
    "s03-p1": wrap(
      skyMeadow("#d7e8ff", "#efe6ff", "#93d99d", "#74c481") +
      monkeyChar(196, 184, 1.15, false) +
      '<g opacity=".55" transform="translate(290 98) scale(0.75)">' + starArt(0, 0, 1) + '</g>' +
      '<text x="275" y="156" font-size="38" font-weight="700" fill="#1f6fbf">?</text>',
      "Monkey lost his big yellow star"
    ),
    "s03-p2": wrap(
      roomBg("#ebe8ff", "#f3d5b5") +
      bedArt(246, 198, 1.08) +
      monkeyChar(102, 186, 1.0, false),
      "Monkey checks in the bed"
    ),
    "s03-p3": wrap(
      roomBg("#e6f4ff", "#f3d5b5") +
      '<rect x="70" y="204" width="260" height="20" rx="8" fill="#d49a6a"/>' +
      monkeyChar(132, 162, 1.0, false) +
      cupArt(266, 174, 1.3),
      "Monkey checks in the cup"
    ),
    "s03-p4": wrap(
      skyMeadow("#d7f0ff", "#fff8ea", "#b8e6a1", "#8ad68a") +
      '<rect y="232" width="400" height="40" fill="#7d8a97"/>' +
      busArt(246, 196, 1.02) +
      monkeyChar(86, 196, 0.92, false),
      "Monkey checks on the bus"
    ),
    "s03-p5": wrap(
      skyMeadow("#d7e8ff", "#ffe8f6", "#93d99d", "#74c481") +
      sparkles([[268, 76, 1.2], [326, 108, 0.9], [208, 96, 0.9]]) +
      monkeyChar(114, 194, 1.0, true) +
      unicornChar(268, 188, 1.08, true) +
      appleArt(268, 114, 0.85, "#ffd166"),
      "Something bright yellow is on Unicorn's horn"
    ),
    "s03-p6": wrap(
      skyMeadow("#fff3d6", "#ffe8f6", "#93d99d", "#74c481") +
      sparkles([[96, 86, 1.0], [312, 86, 1.1], [200, 62, 1.0]]) +
      monkeyChar(122, 192, 1.05, true) +
      unicornChar(268, 188, 1.08, true) +
      appleArt(268, 114, 0.92, "#ffd166"),
      "Ha ha! It is a big yellow apple!"
    ),

    /* ---------- Picture Question Prop Cards ---------- */
    "prop-fish": wrap('<rect width="400" height="300" fill="#dff6ff"/>' + fishChar(200, 160, 2.2, true) + redHat(206, 94, 1.4, -6), "Fish"),
    "prop-bus": wrap('<rect width="400" height="300" fill="#fff6d9"/>' + busArt(200, 160, 1.65), "Bus"),
    "prop-cup": wrap('<rect width="400" height="300" fill="#eaf5ff"/>' + cupArt(200, 160, 2.6), "Cup"),
    "prop-cake": wrap('<rect width="400" height="300" fill="#fff1e0"/>' + cakeArt(200, 176, 2.1, true), "Cake"),
    "prop-bed": wrap('<rect width="400" height="300" fill="#f1ebff"/>' + bedArt(200, 168, 1.85), "Bed"),
    "prop-unicorn": wrap('<rect width="400" height="300" fill="#ffeef8"/>' + unicornChar(200, 172, 2.1, true) + appleArt(200, 52, 1.0, "#ffd166"), "Unicorn")
  };

  function fallback(emoji, label) {
    return '<svg viewBox="0 0 400 300" class="story-svg" role="img" aria-label="' + (label || "Story picture") + '">' +
      '<rect width="400" height="300" fill="#fff4d6"/>' +
      '<circle cx="200" cy="140" r="82" fill="#ffe3ee"/>' +
      '<text x="200" y="168" text-anchor="middle" font-size="96">' + (emoji || "📖") + '</text></svg>';
  }

  window.RPStoryArt = {
    get: function (key, emoji, label) {
      return SCENES[key] || fallback(emoji, label);
    }
  };
})();
