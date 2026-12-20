// Offline sound banks. The build routes recordings by their Hebrew label.
const clips = "VOICEBANK".split("|"),
  recordings = { left: "LEFTBANK".split("|"), right: "RIGHTBANK".split("|") },
  radioClips = [],
  field = { left: [], right: [] };
let voiceVolume = 2,
  playingVoice = null,
  playingField = null,
  suspendedField = null,
  nextFieldAt = 3.4,
  playlist = [],
  lastField = null;
function loadVoices() {
  if (!ac || radioClips.length) return;
  function decode(bank, out) {
    out.length = bank.length;
    bank.forEach((b64, i) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer)
        .then((buffer) => {
          out[i] = buffer;
        })
        .catch(() => {
          out[i] = null;
          console.warn("שגיאה בטעינת קול " + i);
        });
    });
  }
  decode(clips, radioClips);
  for (const side of ["left", "right"]) decode(recordings[side], field[side]);
}
function voiceScale() {
  return [0, 0.5, 1][voiceVolume];
}
function stopRadio() {
  if (playingVoice) {
    playingVoice.stop();
    playingVoice = null;
  }
}
function stopField(keep = false) {
  if (playingField) {
    const { node, side, started, offset } = playingField;
    const pos = offset + ac.currentTime - started;
    suspendedField =
      keep && pos < node.buffer.duration - 0.25
        ? { buffer: node.buffer, offset: pos, side }
        : null;
    playingField = null;
    node.stop();
  }
  if (!keep) suspendedField = null;
}
function stopVoice() {
  stopRadio();
  stopField(mode === "pause" || mode === "map" || mode === "break");
}
function resetVoices() {
  stopRadio();
  stopField();
  playlist = [];
  lastField = null;
  nextFieldAt = 3.4;
}
// The only synthetic clips remaining are police radio and public address.
function voiceClip(id) {
  const buffer = radioClips[id - 14];
  if (!ac || !buffer || muted || !voiceVolume || mode !== "play") return false;
  stopRadio();
  const node = ac.createBufferSource(),
    gain = ac.createGain();
  node.buffer = buffer;
  gain.gain.value = 0.32 * voiceScale();
  node.connect(gain).connect(master);
  node.onended = () => {
    if (playingVoice === node) playingVoice = null;
    node.disconnect();
    gain.disconnect();
  };
  playingVoice = node;
  node.start();
  return true;
}
function nextFieldBuffer() {
  if (!playlist.length) {
    // Wait for every decode to settle so small files cannot jump the queue.
    const bank = field[crowdChoice];
    if (!bank.length || bank.includes(undefined)) return null;
    playlist = bank.filter(Boolean);
    for (let i = playlist.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [playlist[i], playlist[j]] = [playlist[j], playlist[i]];
    }
    if (playlist.length > 1 && playlist[0] === lastField) {
      const j = 1 + Math.floor(r() * (playlist.length - 1));
      [playlist[0], playlist[j]] = [playlist[j], playlist[0]];
    }
  }
  lastField = playlist.shift() || null;
  return lastField;
}
function fieldLevel() {
  const distance = clamp(startSpan / dist, 0.73, 1.17);
  const size = 0.3 + 0.12 * Math.sqrt(min(1, people.length / 500));
  return (
    voiceScale() *
    size *
    distance *
    (playingVoice ? 0.32 : 1) *
    (1 + 0.12 * crowdVolume)
  );
}
function soundDispatch(shouts) {
  if (!ac || muted || !voiceVolume || mode !== "play" || !people.length) {
    if (playingField)
      stopField(mode === "pause" || mode === "map" || mode === "break");
    return;
  }
  if (playingField) {
    playingField.gain.gain.setTargetAtTime(fieldLevel(), ac.currentTime, 0.14);
    return;
  }
  const saved = suspendedField?.side === crowdChoice ? suspendedField : null;
  if (!saved && (elapsed < nextFieldAt || !shouts || playingVoice)) return;
  const buffer = saved?.buffer || nextFieldBuffer();
  if (!buffer) return;
  suspendedField = null;
  const node = ac.createBufferSource(),
    gain = ac.createGain(),
    offset = saved?.offset || 0;
  node.buffer = buffer;
  node.connect(gain).connect(master);
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(fieldLevel(), ac.currentTime, 0.1);
  playingField = {
    node,
    gain,
    side: crowdChoice,
    started: ac.currentTime,
    offset,
  };
  node.onended = () => {
    node.disconnect();
    gain.disconnect();
    if (playingField?.node !== node) return;
    playingField = null;
    nextFieldAt = elapsed + 1.4 + 2.1 * r();
  };
  node.start(0, offset);
}
