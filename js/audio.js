/* Reading Play - voice + chimes.
   Step 1 uses the browser voice (Web Speech API). Recorded voice clips are added
   later: playWord() checks audio/<id>.mp3 first and falls back to speech. */
(function () {
  var ctx = null, current = null, clipOk = {};
  function ac() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
    } catch (e) {}
    return ctx;
  }
  function tone(freq, start, dur, type, vol) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    var t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    var vs = speechSynthesis.getVoices() || [];
    var pref = ["Samantha", "Karen", "Google US English", "Google UK English Female", "Moira", "Tessa"];
    for (var i = 0; i < pref.length; i++)
      for (var j = 0; j < vs.length; j++) if (vs[j].name.indexOf(pref[i]) !== -1) return vs[j];
    for (var k = 0; k < vs.length; k++) if (/^en/i.test(vs[k].lang)) return vs[k];
    return null;
  }
  function speak(text, slow) {
    if (!window.speechSynthesis) return;
    try { speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = slow ? 0.72 : 0.95; u.pitch = 1.1;
    var v = pickVoice(); if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  function stop() {
    if (current) { try { current.pause(); } catch (e) {} current = null; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  /* id: clip name (e.g. "cat"); text: what to say if no clip */
  function play(id, text, slow) {
    stop(); ac();
    /* Recorded clips are not bundled yet (added after Step 1): speak directly, no 404 requests. */
    if (!window.RP_DATA.clipsReady || clipOk[id] === false) { speak(text, slow); return; }
    var a = new Audio("audio/" + id + ".mp3");
    a.preload = "auto";
    a.playbackRate = slow ? 0.72 : 1;
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
    var fell = false;
    function fallback() { if (fell) return; fell = true; clipOk[id] = false; if (current === a) current = null; speak(text, slow); }
    a.addEventListener("error", fallback);
    a.addEventListener("playing", function () { clipOk[id] = true; });
    current = a;
    var p = a.play();
    if (p && p.catch) p.catch(fallback);
  }
  window.RPAudio = {
    playWord: function (w, slow) { play(w.id, w.word, slow); },
    say: function (text, slow) { stop(); speak(text, slow); },
    stop: stop,
    chimeOk: function () { tone(523, 0, 0.18, "triangle"); tone(659, 0.1, 0.18, "triangle"); tone(784, 0.2, 0.2, "triangle"); tone(1047, 0.3, 0.35, "triangle"); },
    chimeTry: function () { tone(330, 0, 0.16, "sine", 0.18); tone(294, 0.12, 0.22, "sine", 0.18); },
    chimeWin: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.12, 0.3, "triangle"); }); },
    chimeTap: function () { tone(880, 0, 0.08, "sine", 0.12); }
  };
  if (window.speechSynthesis) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () {}; } catch (e) {} }
})();
