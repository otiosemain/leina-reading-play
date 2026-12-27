/* Reading Play - voice + chimes.
   Plays pre-generated Kokoro af_bella MP3 clips first (supporting Slow 0.72x
   with pitch preservation), falling back to browser Web Speech only if a clip
   fails to load or play. */
(function () {
  var ctx = null, current = null, clipFail = {};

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

  function speak(text, slow, onDone) {
    if (!window.speechSynthesis) { if (onDone) setTimeout(onDone, 400); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; u.rate = slow ? 0.72 : 0.95; u.pitch = 1.1;
    var v = pickVoice(); if (v) u.voice = v;
    if (onDone) { u.onend = onDone; u.onerror = onDone; }
    speechSynthesis.speak(u);
  }

  function stop() {
    if (current) {
      try { current.onended = null; current.onerror = null; current.pause(); } catch (e) {}
      current = null;
    }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }

  function playClip(url, fallbackText, slow, onDone) {
    stop(); ac();
    if (!url || clipFail[url]) { speak(fallbackText || "", slow, onDone); return; }
    var a = new Audio(url);
    a.preload = "auto";
    a.playbackRate = slow ? 0.72 : 1;
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
    var done = false;
    function finish() { if (done) return; done = true; if (current === a) current = null; if (onDone) onDone(); }
    function fallback() {
      if (done) return;
      done = true;
      clipFail[url] = true;
      if (current === a) current = null;
      speak(fallbackText || "", slow, onDone);
    }
    a.addEventListener("error", fallback);
    a.addEventListener("ended", finish);
    current = a;
    var p = a.play();
    if (p && p.catch) p.catch(fallback);
  }

  function wordKey(raw) {
    return String(raw || "").toLowerCase().replace(/[^a-z']/g, "").replace(/'/g, "");
  }

  window.RPAudio = {
    playWord: function (w, slow) {
      var k = wordKey(w && (w.id || w.word || w));
      var text = (w && w.word) ? w.word : String(w || "");
      playClip("audio/words/" + k + ".mp3", text, slow);
    },
    playStoryWord: function (rawWord, slow) {
      var k = wordKey(rawWord);
      if (!k) return;
      playClip("audio/words/" + k + ".mp3", rawWord, slow);
    },
    playClip: playClip,
    say: function (text, slow) { stop(); speak(text, slow); },
    stop: stop,
    chimeOk: function () { tone(523, 0, 0.18, "triangle"); tone(659, 0.1, 0.18, "triangle"); tone(784, 0.2, 0.2, "triangle"); tone(1047, 0.3, 0.35, "triangle"); },
    chimeTry: function () { tone(330, 0, 0.16, "sine", 0.18); tone(294, 0.12, 0.22, "sine", 0.18); },
    chimeWin: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.12, 0.3, "triangle"); }); },
    chimeTap: function () { tone(880, 0, 0.08, "sine", 0.12); }
  };
  if (window.speechSynthesis) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () {}; } catch (e) {} }
})();
