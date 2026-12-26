/* Reading Play - local save layer (localStorage key: leina-reading-play-v1).
   Cloud sync comes later; mergeState() is ready for it and never lets a chosen
   pet revert to a default or an empty value. */
(function () {
  var KEY = "leina-reading-play-v1";
  var PETS = ["kitty", "rabbit", "unicorn"];

  function fresh() {
    return { v: 1, selectedPet: null, petUpdatedAt: 0, coins: 0, stars: 0,
             mastered: [], rounds: { listen: 0, spell: 0 }, level: 1, updatedAt: 0 };
  }
  function validPet(p) { return PETS.indexOf(p) !== -1; }

  function load() {
    var s = fresh();
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === "object") {
          for (var k in s) if (Object.prototype.hasOwnProperty.call(o, k)) s[k] = o[k];
          if (!validPet(s.selectedPet)) s.selectedPet = null;
          s.coins = Math.max(0, Number(s.coins) || 0);
          s.stars = Math.max(0, Number(s.stars) || 0);
          if (!Array.isArray(s.mastered)) s.mastered = [];
          if (!s.rounds || typeof s.rounds !== "object") s.rounds = { listen: 0, spell: 0 };
        }
      }
    } catch (e) { /* storage blocked: play in memory */ }
    return s;
  }

  var state = load();

  function save() {
    state.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* Additive, zero-penalty merge. Pet: newest explicit choice wins; a set pet is
     never replaced by null/empty. */
  function mergeState(local, cloud) {
    var out = fresh(), k;
    local = local || fresh(); cloud = cloud || fresh();
    for (k in out) if (local[k] !== undefined) out[k] = local[k];
    out.coins = Math.max(Number(local.coins) || 0, Number(cloud.coins) || 0);
    out.stars = Math.max(Number(local.stars) || 0, Number(cloud.stars) || 0);
    var set = {};
    (local.mastered || []).concat(cloud.mastered || []).forEach(function (w) { set[w] = 1; });
    out.mastered = Object.keys(set);
    out.rounds = {
      listen: Math.max((local.rounds || {}).listen || 0, (cloud.rounds || {}).listen || 0),
      spell: Math.max((local.rounds || {}).spell || 0, (cloud.rounds || {}).spell || 0)
    };
    var lp = validPet(local.selectedPet) ? local.selectedPet : null;
    var cp = validPet(cloud.selectedPet) ? cloud.selectedPet : null;
    if (lp && cp) {
      var pick = (Number(cloud.petUpdatedAt) || 0) > (Number(local.petUpdatedAt) || 0) ? "c" : "l";
      out.selectedPet = pick === "c" ? cp : lp;
      out.petUpdatedAt = Math.max(Number(local.petUpdatedAt) || 0, Number(cloud.petUpdatedAt) || 0);
    } else if (lp || cp) {
      out.selectedPet = lp || cp;
      out.petUpdatedAt = lp ? (Number(local.petUpdatedAt) || 0) : (Number(cloud.petUpdatedAt) || 0);
    } else { out.selectedPet = null; out.petUpdatedAt = 0; }
    return out;
  }

  window.RPStore = {
    KEY: KEY, PETS: PETS,
    get: function () { return state; },
    save: save,
    setPet: function (p) {
      if (!validPet(p)) return;
      state.selectedPet = p; state.petUpdatedAt = Date.now(); save();
    },
    addCoins: function (n) { state.coins += Math.max(0, n | 0); save(); },
    addStars: function (n) { state.stars += Math.max(0, n | 0); save(); },
    master: function (id) { if (state.mastered.indexOf(id) === -1) state.mastered.push(id); save(); },
    finishRound: function (mode) { state.rounds[mode] = (state.rounds[mode] || 0) + 1; save(); },
    setLevel: function (l) { state.level = l; save(); },
    mergeState: mergeState,
    applyCloud: function (cloud) { state = mergeState(state, cloud); save(); return state; },
    reload: function () { state = load(); return state; }
  };
})();
