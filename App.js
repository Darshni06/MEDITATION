import { useState, useEffect, useRef } from "react";
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Dimensions, StatusBar, Vibration, Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import Svg, { Circle } from "react-native-svg";

const { width: SW } = Dimensions.get("window");

// ─── GITA QUOTES ──────────────────────────────────────────────────────────────
const GITA_QUOTES = [
  "Hold your plans lightly, not tightly.",
  "Intelligence means to know what to do when we don't know what to do.",
  "Pleasure is too fragile a purpose to sustain us through life's troubles.",
  "To keep small things small, keep big things big.",
  "Determination is distilled desire directed decisively.",
  "We are the makers of our destiny, but not the masters of our destiny.",
  "Some limits restrict; some protect — knowing which does what is intelligence.",
  "Never lose faith in your potential to improve.",
  "Don't run from pain or rush towards pleasure — refocus on your purpose.",
  "To free yourself from self-consciousness, find a purpose bigger than the self.",
  "For changing yourself, focus on understanding yourself, not criticizing yourself.",
  "No one has a right to mistreat you, not even you.",
  "We are our greatest hope — and our greatest horror.",
  "The essence of discipline is to make our intelligence faster than our mind.",
  "Meditation is not the antithesis of action — it is the basis of action.",
  "Time can be a fire in which we burn or a teacher from whom we learn.",
  "What we achieve depends not just on how we strive but also on what we believe.",
  "Humility grants us access to a strength beyond our own.",
  "Attachment makes us psychologically stiff; detachment makes us flexible.",
  "To be brave, we just need a purpose bigger than our fear.",
  "Intelligence is meant to be the mind's instructor, not its instrument.",
  "Envy targets the envied but torments the envious.",
  "Words are not just vehicles of thought — they are engines of thought.",
  "Self-acceptance should open the door for self-improvement, not shut it.",
  "Regulate emotion with reason; animate reason with emotion.",
  "There is more to us than what faces us.",
  "Life is a school where everyone thinks their exam is the toughest.",
  "We can't change our past, but we can change how we see it.",
  "Life may be full of problems, but we don't have to be one of them.",
  "Resilience comes when we accept what is unchangeable, but don't accept that everything is.",
  "To put something behind us, we need to put something ahead of us.",
  "If we prayed as much as we worried, we would worry a lot less.",
  "God doesn't promise a stormless sea — he provides an unsinkable ship.",
  "Stop blaming your outer world; start building your inner world.",
  "The bigger our purpose, the smaller our problems become.",
  "Even if we can't understand Krishna, we can still stand under Krishna.",
  "Happiness is a state of being, not a status symbol.",
  "Our loudest desires won't lead us to happiness — our deepest desires will.",
  "Satisfaction comes by knowing ourselves, not by making ourselves known.",
  "The mind overvalues things it doesn't have and undervalues things it does have.",
  "To savor what is most sweet, we often need to shed the most sweat.",
  "Everything is not in the mind, but everything comes through the mind.",
  "Watch yourself as if you are someone you don't know.",
  "The mind stops us not just from achieving our dreams, but from pursuing them.",
  "Watch the mind, or the mind will catch you.",
  "The mind overpowers us by making us believe that we are powerless.",
  "We don't know the future — our mind's fears reflect the past, not the future.",
  "Stop struggling to turn off inner darkness; start striving to turn on inner light.",
  "We don't have to outweigh our urges — we just have to out-wait them.",
  "When fighting temptation, focus just on surviving the present battle.",
  "God keeps the door to him unlocked from his side till every soul arrives.",
  "When we make God our friend, we become our own friend.",
  "Krishna is just one thought away from us — always.",
  "Praying to get our need fulfilled isn't our need — praying is our need.",
  "Don't ask God to fix your problems — ask God to fix you.",
  "The human spirit is too big to stay satisfied within any material cage.",
  "Spiritual growth is defined not by the possessions we give up, but the conceptions.",
  "The choices you make, make you.",
  "Science is the study of matter; spirituality is the study of what matters.",
  "Karma is not mysterious — it is logical, not diabolical.",
  "Never make irreversible decisions based on reversible emotions.",
  "Humility means to focus on how we can serve, not what we deserve.",
  "The causes of anger rarely hurt us as much as the consequences of anger.",
  "Make judgments, but don't be judgmental.",
  "Detachment is the absence of emotional dependence, not the absence of emotion.",
  "Just as our body needs physical nutrition, our soul needs metaphysical orientation.",
  "Everything expensive is not valuable; everything valuable is not expensive.",
];

function getDailyGitaQuote() {
  const start = new Date("2024-01-01");
  const today = new Date();
  const day = Math.floor((today - start) / 86400000);
  return GITA_QUOTES[day % GITA_QUOTES.length];
}

// ─── AUDIO ────────────────────────────────────────────────────────────────────
// VOICE FILES — place your recorded MP3s in assets/audio/
//   inhale.mp3, exhale.mp3, hold.mp3, begin.mp3, rest.mp3, complete.mp3
//
// BEEP FILES — generated WAVs already included in assets/audio/
//   beep_inhale.wav, beep_hold.wav, beep_exhale.wav, beep_complete_1/2/3.wav

const SOUND_FILES = {
  // voice cues (user's recordings)
  inhale:         require("./assets/audio/inhale.mp3"),
  exhale:         require("./assets/audio/exhale.mp3"),
  hold:           require("./assets/audio/hold.mp3"),
  begin:          require("./assets/audio/begin.mp3"),
  rest:           require("./assets/audio/rest.mp3"),
  complete:       require("./assets/audio/complete.mp3"),
  // beep cues (generated tones)
  beep_inhale:    require("./assets/audio/beep_inhale.wav"),
  beep_hold:      require("./assets/audio/beep_hold.wav"),
  beep_exhale:    require("./assets/audio/beep_exhale.wav"),
  beep_complete_1:require("./assets/audio/beep_complete_1.wav"),
  beep_complete_2:require("./assets/audio/beep_complete_2.wav"),
  beep_complete_3:require("./assets/audio/beep_complete_3.wav"),
};

const _sounds = {};

async function loadSounds() {
  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    allowsRecordingIOS: false,
    staysActiveInBackground: true,
  });
  for (const [key, src] of Object.entries(SOUND_FILES)) {
    try {
      const { sound } = await Audio.Sound.createAsync(src);
      _sounds[key] = sound;
    } catch {}
  }
}

async function _play(key) {
  try {
    const s = _sounds[key];
    if (!s) return;
    await s.setPositionAsync(0);
    await s.playAsync();
  } catch {}
}

// Vibration using React Native Vibration API (works on Android)
function vib(pattern) {
  try { Vibration.vibrate(pattern); } catch {}
}

// Haptics (works on iOS and some Android)
function hapticLight()  { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(()=>{}); }
function hapticMedium() { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(()=>{}); }
function hapticSuccess(){ Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(()=>{}); }

let _voiceMode = false;

// ── Cue functions — used throughout the breathing logic ──────────────────────
function cuInhale() {
  vib(60); hapticLight();
  if (_voiceMode) _play("inhale"); else _play("beep_inhale");
}
function cuHold() {
  vib([40, 40, 40]); hapticLight();
  if (_voiceMode) _play("hold"); else _play("beep_hold");
}
function cuExhale() {
  vib(100); hapticMedium();
  if (_voiceMode) _play("exhale"); else _play("beep_exhale");
}
function cuRest() {
  vib(80); hapticMedium();
  if (_voiceMode) _play("rest"); else _play("beep_exhale");
}
function cuBegin() {
  if (_voiceMode) _play("begin");
  // no beep for begin — silence is fine
}
async function cuComplete() {
  vib([200, 80, 200, 80, 300]); hapticSuccess();
  if (_voiceMode) {
    _play("complete");
  } else {
    // play three descending beeps in sequence
    await _play("beep_complete_1");
    setTimeout(() => _play("beep_complete_2"), 200);
    setTimeout(() => _play("beep_complete_3"), 400);
  }
}

// ─── EXERCISE DATA ────────────────────────────────────────────────────────────
const MORNING_STEPS = [
  {
    id:"vagus", name:"Vagus Nerve Reset", subtitle:"Tongue Activation",
    color:"#EC4899", icon:"👅", type:"timed_rounds",
    rounds:3, activeSeconds:40, restSeconds:60,
    get totalBreaths(){ return this.rounds; },
    get duration(){ return this.rounds*(this.activeSeconds+this.restSeconds); },
    guide:[
      "Sit completely upright. Drop your shoulders fully.",
      "Stick your tongue straight out as far as comfortably possible.",
      "Breathe continuously in and out through your nose.",
      "Hold this position. Breathe smoothly.",
      "Feel your nervous system beginning to downshift.",
      "Rest now — tongue in, mouth closed. Breathe naturally.",
    ],
    tip:"3 rounds · 40s active + 60s rest each",
  },
  {
    id:"kapalbhati", name:"Kapalbhati", subtitle:"Skull Shining Breath",
    color:"#F97316", icon:"☀️", type:"breath_count",
    breathCycle:1, totalBreaths:40,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Sit straight, spine tall, hands on knees.",
      "Forceful exhale — navel pulls sharply inward.",
      "Passive inhale — belly relaxes naturally.",
      "Keep the rhythm rapid and steady.",
      "Feel the detox energy rising with each pump.",
    ],
    tip:"Rapid pump · 1 breath per second",
  },
  {
    id:"nadi_shodhana", name:"Nadi Shodhana", subtitle:"Alternate Nostril Breathing",
    color:"#8B5CF6", icon:"🌿", type:"breath_count",
    breathCycle:12, totalBreaths:18,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Close right nostril with thumb. Inhale left — 4 counts.",
      "Hold. Close both nostrils — 4 counts.",
      "Release right. Exhale right — 4 counts.",
      "Inhale right — 4 counts.",
      "Hold. Close both — 4 counts.",
      "Release left. Exhale left — 4 counts.",
    ],
    tip:"4s inhale · 4s hold · 4s exhale",
  },
  {
    id:"bhastrika", name:"Bhastrika", subtitle:"Bellows Breath",
    color:"#EF4444", icon:"🔥", type:"breath_count",
    breathCycle:8, totalBreaths:10,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Sit tall, shoulders relaxed.",
      "Inhale DEEPLY and forcefully — 4 counts.",
      "Exhale FORCEFULLY and completely — 4 counts.",
      "Equal force in and out — like a bellows.",
      "Feel blood circulation warming your body.",
    ],
    tip:"4s strong inhale · 4s strong exhale",
  },
  {
    id:"meditation_morning", name:"Still Meditation", subtitle:"Mindful Stillness",
    color:"#0EA5E9", icon:"🧘", type:"breath_count",
    breathCycle:12, totalBreaths:15,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Sit in stillness. Eyes gently closed.",
      "Inhale naturally and slowly — 4 counts.",
      "Hold gently — 4 counts.",
      "Exhale completely — 4 counts.",
      "You are the observer, not the thought.",
      "Return to breath whenever the mind wanders.",
    ],
    tip:"Natural breath · Pure awareness",
  },
];

const NIGHT_STEPS = [
  {
    id:"diaphragmatic", name:"Diaphragmatic Breathing", subtitle:"Belly Breathing Reset",
    color:"#10B981", icon:"🫁", type:"breath_count",
    breathCycle:12, totalBreaths:15, isExtendedExhale:true,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Lie flat. One hand on chest, one on belly.",
      "Inhale through your nose — 4 counts. Belly rises.",
      "Exhale through your mouth — 8 counts. Belly falls.",
      "The extended exhale activates your vagus nerve.",
      "Cortisol drops within minutes of this signal.",
      "Feel your body releasing tension with every breath.",
    ],
    tip:"4s inhale · 8s slow exhale · Belly only",
  },
  {
    id:"deergha_swasam", name:"Deergha Swasam", subtitle:"Deep Belly Breathing",
    color:"#6366F1", icon:"🌊", type:"breath_count",
    breathCycle:12, totalBreaths:15,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Lie on your back, completely relaxed.",
      "Inhale — belly rises like a balloon — 4 counts.",
      "Hold softly — 4 counts.",
      "Exhale slowly — belly falls — 4 counts.",
      "Your chest barely moves. Only belly.",
      "Feel your body shifting out of tension.",
    ],
    tip:"4s in · 4s hold · 4s out",
  },
  {
    id:"bhramari", name:"Bhramari", subtitle:"Humming Bee Breath",
    color:"#A855F7", icon:"🐝", type:"breath_count",
    breathCycle:12, totalBreaths:8, isHumming:true,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Sit upright. Thumbs gently in ears.",
      "Index fingers on forehead, eyes closed.",
      "Inhale deeply through your nose — 4 counts.",
      "Exhale with a steady low HUM — feel the vibration.",
      "The hum fills your skull and chest.",
      "Each hum longer, deeper, more resonant.",
    ],
    tip:"Inhale 4s · Hum exhale 8s",
  },
  {
    id:"chandra_bhedana", name:"Chandra Bhedana", subtitle:"Left Nostril Breathing",
    color:"#0891B2", icon:"🌙", type:"breath_count",
    breathCycle:12, totalBreaths:15,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Close your RIGHT nostril with your right thumb.",
      "Inhale through LEFT nostril only — 4 counts.",
      "Hold softly — 4 counts.",
      "Exhale through LEFT nostril only — 4 counts.",
      "Activating your cooling, calming energy.",
      "Mind quieting. Body cooling.",
    ],
    tip:"Left nostril only · Cooling energy",
  },
  {
    id:"mindful_closing", name:"Mindful Closing", subtitle:"Heartbeat & Breath",
    color:"#10B981", icon:"💚", type:"breath_count",
    breathCycle:12, totalBreaths:10,
    get duration(){ return this.totalBreaths*this.breathCycle; },
    guide:[
      "Let go of all technique now.",
      "Place a hand over your heart.",
      "Inhale — feel your heartbeat — 4 counts.",
      "Hold — listen to the silence — 4 counts.",
      "Exhale — release everything — 4 counts.",
      "You are complete. You are at peace. 🙏",
    ],
    tip:"Rest into stillness",
  },
];

const REWARDS = [
  { days:1,   icon:"🌱", title:"First Breath",     desc:"You began. That is everything." },
  { days:3,   icon:"🌿", title:"Three Days",        desc:"Consistency is taking root in you." },
  { days:7,   icon:"🌙", title:"One Week Warrior",  desc:"A full cycle of the moon in your breath." },
  { days:14,  icon:"🦋", title:"Transformation",    desc:"Two weeks. Your nervous system is changing." },
  { days:21,  icon:"🔥", title:"Habit Forged",      desc:"21 days. Science says this is real now." },
  { days:30,  icon:"⭐", title:"Month Master",      desc:"A month of devotion to your breath." },
  { days:60,  icon:"🏔️", title:"Mountain Mind",     desc:"60 days. Unshakeable." },
  { days:90,  icon:"🌟", title:"Pranayama Sage",    desc:"90 days. You have become the practice." },
  { days:108, icon:"🪷", title:"Sacred 108",        desc:"108 — the most sacred number in yoga." },
  { days:365, icon:"🌞", title:"Year of Breath",    desc:"A full year. You are transformed." },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function todayKey() { return new Date().toISOString().split("T")[0]; }
function fmt(s) { return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,"0")}`; }

async function loadData() {
  try {
    const r = await AsyncStorage.getItem("prana_v4");
    return r ? JSON.parse(r) : { history:{}, streak:0, longestStreak:0, totalSessions:0 };
  } catch { return { history:{}, streak:0, longestStreak:0, totalSessions:0 }; }
}
async function saveData(d) {
  try { await AsyncStorage.setItem("prana_v4", JSON.stringify(d)); } catch {}
}
async function loadVoicePref() {
  try { return (await AsyncStorage.getItem("prana_voice")) === "true"; } catch { return false; }
}

function computeStreak(history) {
  let s = 0;
  const d = new Date();
  for (let i = 0; i < 500; i++) {
    const k = d.toISOString().split("T")[0];
    const h = history[k];
    if (!h || (!h.morning && !h.night)) break;
    s++; d.setDate(d.getDate()-1);
  }
  return s;
}

// ─── CIRCULAR TIMER ──────────────────────────────────────────────────────────
function CircularTimer({ total, remaining, color, children }) {
  const R = 52, C = 2 * Math.PI * R;
  const prog = total > 0 ? remaining / total : 0;
  return (
    <View style={{ width:136, height:136, alignItems:"center", justifyContent:"center" }}>
      <Svg width="136" height="136" viewBox="0 0 120 120"
        style={{ position:"absolute", transform:[{ rotate:"-90deg" }] }}>
        <Circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="7"/>
        <Circle cx="60" cy="60" r={R} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={`${C*prog} ${C}`} strokeLinecap="round"/>
      </Svg>
      <View style={{ alignItems:"center" }}>{children}</View>
    </View>
  );
}

// ─── PHASE BAR ────────────────────────────────────────────────────────────────
function PhaseBar({ phase, progress }) {
  const cols  = { inhale:"#4ade80", hold:"#facc15", exhale:"#60a5fa", active:"#EC4899", rest:"#a1a1aa", hum:"#A855F7" };
  const labels = { inhale:"INHALE", hold:"HOLD", exhale:"EXHALE", active:"TONGUE OUT · BREATHE", rest:"REST", hum:"HUM" };
  const c = cols[phase] || "#fff";
  return (
    <View style={{ alignItems:"center", gap:4 }}>
      <View style={{ width:100, height:7, borderRadius:4, backgroundColor:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
        <View style={{ height:"100%", width:`${Math.min(100, progress*100)}%`, backgroundColor:c, borderRadius:4 }}/>
      </View>
      <Text style={{ color:c, fontSize:10, fontWeight:"800", letterSpacing:1.5 }}>{labels[phase]||phase.toUpperCase()}</Text>
    </View>
  );
}

// ─── SESSION SCREEN ───────────────────────────────────────────────────────────
function SessionScreen({ type, steps, onComplete, onClose }) {
  const [stepIdx,      setStepIdx]      = useState(-1);
  const [phase,        setPhase]        = useState("intro");
  const [timeLeft,     setTimeLeft]     = useState(0);
  const [breathsLeft,  setBreathsLeft]  = useState(0);
  const [breathPhase,  setBreathPhase]  = useState("inhale");
  const [phaseProgress,setPhaseProgress]= useState(0);
  const [phaseCd,      setPhaseCd]      = useState(4);
  const [guideIdx,     setGuideIdx]     = useState(0);
  const [countdown,    setCountdown]    = useState(3);
  const [roundInfo,    setRoundInfo]    = useState({ round:1, subPhase:"active", subLeft:40 });
  const tickRef = useRef(null);

  const step = stepIdx >= 0 ? steps[stepIdx] : null;
  const clearTick = () => { if (tickRef.current) clearInterval(tickRef.current); };

  function doCountdown(nextIdx) {
    setCountdown(3); setPhase("countdown");
    let c = 3;
    const id = setInterval(() => {
      c--;
      if (c <= 0) { clearInterval(id); beginStep(nextIdx); }
      else setCountdown(c);
    }, 1000);
  }

  function beginStep(idx) {
    const s = steps[idx];
    setStepIdx(idx); setTimeLeft(s.duration); setBreathsLeft(s.totalBreaths);
    setGuideIdx(0); setBreathPhase("inhale"); setPhaseProgress(0); setPhaseCd(4);
    setPhase("running");
    setTimeout(() => cuBegin(), 300);
  }

  useEffect(() => {
    if (phase !== "running" || !step) return;
    clearTick();
    let elapsed = 0;
    const total = step.duration;

    tickRef.current = setInterval(() => {
      elapsed++;
      setTimeLeft(total - elapsed);
      const gI = Math.max(1, Math.floor(total / step.guide.length));
      setGuideIdx(Math.min(Math.floor(elapsed / gI), step.guide.length - 1));

      // ── VAGUS ROUNDS ──────────────────────────────────────────────────────
      if (step.type === "timed_rounds") {
        const cLen = step.activeSeconds + step.restSeconds;
        const pos  = elapsed % cLen;
        const rnd  = Math.floor(elapsed / cLen) + 1;
        const isAct = pos < step.activeSeconds;
        const sub  = isAct ? step.activeSeconds - pos : step.restSeconds - (pos - step.activeSeconds);
        setRoundInfo({ round: Math.min(rnd, step.rounds), subPhase: isAct?"active":"rest", subLeft: sub });
        setBreathPhase(isAct ? "active" : "rest");
        setPhaseProgress(isAct ? pos/step.activeSeconds : (pos-step.activeSeconds)/step.restSeconds);
        setBreathsLeft(step.rounds - Math.floor(elapsed/cLen));
        if (pos === 0 && elapsed > 0) cuInhale();
        if (pos === step.activeSeconds) cuRest();
      }
      // ── KAPALBHATI ────────────────────────────────────────────────────────
      else if (step.breathCycle === 1) {
        setBreathPhase(elapsed%2===0?"exhale":"inhale");
        setPhaseProgress(0);
        setBreathsLeft(Math.max(0, step.totalBreaths - elapsed));
      }
      // ── EXTENDED EXHALE (4s inhale + 8s exhale = 12s) ────────────────────
      else if (step.isExtendedExhale) {
        const pos = elapsed % 12;
        if (pos < 4)  { setBreathPhase("inhale"); setPhaseProgress(pos/4);     setPhaseCd(4-pos);  if(pos===0&&elapsed>0) cuInhale(); }
        else          { setBreathPhase("exhale"); setPhaseProgress((pos-4)/8);  setPhaseCd(12-pos); if(pos===4) cuExhale(); }
        setBreathsLeft(Math.max(0, step.totalBreaths - Math.floor(elapsed/12)));
      }
      // ── BHRAMARI (4s inhale + 8s hum = 12s) ──────────────────────────────
      else if (step.isHumming) {
        const pos = elapsed % 12;
        if (pos < 4)  { setBreathPhase("inhale"); setPhaseProgress(pos/4);     setPhaseCd(4-pos);  if(pos===0&&elapsed>0) cuInhale(); }
        else          { setBreathPhase("hum");    setPhaseProgress((pos-4)/8);  setPhaseCd(12-pos); if(pos===4) cuExhale(); }
        setBreathsLeft(Math.max(0, step.totalBreaths - Math.floor(elapsed/12)));
      }
      // ── BHASTRIKA (4s inhale + 4s exhale = 8s) ───────────────────────────
      else if (step.breathCycle === 8) {
        const pos = elapsed % 8;
        if (pos < 4)  { setBreathPhase("inhale"); setPhaseProgress(pos/4);     setPhaseCd(4-pos);  if(pos===0&&elapsed>0) cuInhale(); }
        else          { setBreathPhase("exhale"); setPhaseProgress((pos-4)/4);  setPhaseCd(8-pos);  if(pos===4) cuExhale(); }
        setBreathsLeft(Math.max(0, step.totalBreaths - Math.floor(elapsed/8)));
      }
      // ── STANDARD 4-4-4 ───────────────────────────────────────────────────
      else {
        const pos = elapsed % 12;
        if (pos < 4)      { setBreathPhase("inhale"); setPhaseProgress(pos/4);     setPhaseCd(4-pos);  if(pos===0&&elapsed>0) cuInhale(); }
        else if (pos < 8) { setBreathPhase("hold");   setPhaseProgress((pos-4)/4); setPhaseCd(8-pos);  if(pos===4) cuHold();   }
        else              { setBreathPhase("exhale");  setPhaseProgress((pos-8)/4); setPhaseCd(12-pos); if(pos===8) cuExhale(); }
        setBreathsLeft(Math.max(0, step.totalBreaths - Math.floor(elapsed/12)));
      }

      if (elapsed >= total) {
        clearTick(); cuComplete();
        if (stepIdx < steps.length - 1) setPhase("between");
        else setPhase("done");
      }
    }, 1000);

    return clearTick;
  }, [phase, stepIdx]);

  const accent = step?.color || "#8B5CF6";
  const isVagus = step?.type === "timed_rounds";

  // INTRO
  if (phase === "intro") return (
    <View style={ss.overlay}>
      <ScrollView contentContainerStyle={ss.card}>
        <TouchableOpacity onPress={onClose} style={ss.closeBtn}>
          <Text style={{ color:"#555", fontSize:14 }}>✕</Text>
        </TouchableOpacity>
        <Text style={{ fontSize:50 }}>{type==="morning"?"☀️":"🌙"}</Text>
        <Text style={ss.title}>{type==="morning"?"Morning":"Night"} Pranayama</Text>
        <Text style={{ color:"#555", fontSize:13, marginBottom:20 }}>
          {type==="morning"?"~22 min · Energize & Reset":"~18 min · Wind Down & Relax"}
        </Text>
        {steps.map(s => (
          <View key={s.id} style={[ss.stepRow, { borderLeftColor: s.color }]}>
            <Text style={{ fontSize:18 }}>{s.icon}</Text>
            <View style={{ flex:1 }}>
              <Text style={{ color:s.color, fontWeight:"700", fontSize:13 }}>{s.name}</Text>
              <Text style={{ color:"#444", fontSize:11 }}>
                {s.type==="timed_rounds"?`${s.rounds} rounds`:`${s.totalBreaths} breaths`} · {fmt(s.duration)}
              </Text>
            </View>
          </View>
        ))}
        <TouchableOpacity onPress={() => doCountdown(0)}
          style={[ss.bigBtn, { backgroundColor: type==="morning"?"#F97316":"#6366F1", marginTop:20 }]}>
          <Text style={ss.bigBtnTxt}>Begin →</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  // COUNTDOWN
  if (phase === "countdown") return (
    <View style={ss.overlay}>
      <View style={ss.card}>
        <Text style={{ fontSize:80, fontWeight:"800", color:"#fff" }}>{countdown}</Text>
        <Text style={{ color:"#555", marginTop:10 }}>Get ready…</Text>
      </View>
    </View>
  );

  // BETWEEN
  if (phase === "between") {
    const next = steps[stepIdx+1];
    return (
      <View style={ss.overlay}>
        <View style={ss.card}>
          <Text style={{ fontSize:44 }}>✅</Text>
          <Text style={{ color:"#fff", fontSize:19, fontWeight:"700", marginTop:10 }}>{step.name} done</Text>
          <Text style={{ color:"#555", fontSize:12, marginBottom:18 }}>Well done. Breathe naturally for a moment.</Text>
          <View style={{ backgroundColor:"rgba(255,255,255,0.04)", borderRadius:13, padding:14, marginBottom:18, width:"100%" }}>
            <Text style={{ color:"#444", fontSize:10, marginBottom:3 }}>NEXT UP</Text>
            <Text style={{ color:next.color, fontWeight:"700", fontSize:16 }}>{next.icon} {next.name}</Text>
            <Text style={{ color:"#555", fontSize:12 }}>{next.subtitle}</Text>
          </View>
          <TouchableOpacity onPress={() => doCountdown(stepIdx+1)}
            style={[ss.bigBtn, { backgroundColor: next.color }]}>
            <Text style={ss.bigBtnTxt}>Start {next.name} →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // DONE
  if (phase === "done") return (
    <View style={ss.overlay}>
      <View style={ss.card}>
        <Text style={{ fontSize:60 }}>🙏</Text>
        <Text style={{ color:"#fff", fontSize:22, fontWeight:"800", marginTop:10 }}>Session Complete</Text>
        <Text style={{ color:"#aaa", fontSize:13, textAlign:"center", lineHeight:22, marginTop:6, marginBottom:22 }}>
          You showed up for yourself today.{"\n"}That is everything.
        </Text>
        <TouchableOpacity onPress={onComplete} style={ss.bigBtn}>
          <Text style={ss.bigBtnTxt}>Save Progress ✓</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // RUNNING
  return (
    <View style={ss.overlay}>
      <ScrollView contentContainerStyle={[ss.card, { paddingVertical:20 }]}>
        <TouchableOpacity onPress={onClose} style={ss.closeBtn}>
          <Text style={{ color:"#555", fontSize:14 }}>✕</Text>
        </TouchableOpacity>

        {/* Progress dots */}
        <View style={{ flexDirection:"row", gap:4, marginBottom:14 }}>
          {steps.map((s,i) => (
            <View key={s.id} style={{
              width: i===stepIdx?16:6, height:6, borderRadius:3,
              backgroundColor: i<stepIdx?"#4ade80":i===stepIdx?step.color:"rgba(255,255,255,0.1)",
            }}/>
          ))}
        </View>

        <Text style={{ fontSize:30, marginBottom:2 }}>{step.icon}</Text>
        <Text style={{ color:step.color, fontWeight:"700", fontSize:16 }}>{step.name}</Text>
        <Text style={{ color:"#444", fontSize:11, marginBottom:14 }}>{step.subtitle}</Text>

        <CircularTimer total={step.duration} remaining={timeLeft} color={step.color}>
          <Text style={{ color:"#fff", fontSize:24, fontWeight:"800" }}>{fmt(timeLeft)}</Text>
          {isVagus ? (
            <>
              <Text style={{ color:step.color, fontSize:16, fontWeight:"800" }}>R{roundInfo.round}/3</Text>
              <Text style={{ color:"#444", fontSize:9 }}>{roundInfo.subPhase==="active"?"tongue out":"rest"}</Text>
            </>
          ) : (
            <>
              <Text style={{ color:step.color, fontSize:18, fontWeight:"800" }}>{breathsLeft}</Text>
              <Text style={{ color:"#444", fontSize:9 }}>breaths left</Text>
            </>
          )}
        </CircularTimer>

        <View style={{ marginVertical:12 }}>
          <PhaseBar phase={breathPhase} progress={phaseProgress}/>
          {!isVagus && step.breathCycle !== 1 && (
            <Text style={{ color:"#333", fontSize:11, textAlign:"center", marginTop:3 }}>{phaseCd}s</Text>
          )}
          {isVagus && (
            <Text style={{ color:"#444", fontSize:11, textAlign:"center", marginTop:3 }}>
              {roundInfo.subPhase==="active"?"Tongue out · nose breathe":"Rest · breathe naturally"} — {roundInfo.subLeft}s
            </Text>
          )}
        </View>

        <View style={{ backgroundColor:"rgba(255,255,255,0.04)", borderRadius:11, padding:14,
          borderLeftWidth:3, borderLeftColor:step.color, width:"100%", minHeight:52 }}>
          <Text style={{ color:"#ccc", fontSize:13, lineHeight:22 }}>{step.guide[guideIdx]}</Text>
        </View>
        <Text style={{ color:step.color, fontSize:10, fontWeight:"800", letterSpacing:1, marginTop:10 }}>{step.tip}</Text>
      </ScrollView>
    </View>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [data,       setData]       = useState({ history:{}, streak:0, longestStreak:0, totalSessions:0 });
  const [screen,     setScreen]     = useState("home");
  const [session,    setSession]    = useState(null);
  const [newReward,  setNewReward]  = useState(null);
  const [voiceMode,  setVoiceModeState] = useState(false);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    async function init() {
      await loadSounds();
      const d = await loadData();
      const vm = await loadVoicePref();
      setData(d); setVoiceModeState(vm); _voiceMode = vm; setLoading(false);
    }
    init();
  }, []);

  async function toggleVoice() {
    const next = !voiceMode;
    _voiceMode = next;
    setVoiceModeState(next);
    await AsyncStorage.setItem("prana_voice", String(next));
  }

  async function completeSession(type) {
    const today = todayKey();
    const history = { ...data.history };
    history[today] = { ...(history[today]||{}), [type]:true };
    const streak = computeStreak(history);
    const longestStreak = Math.max(data.longestStreak||0, streak);
    const totalSessions = (data.totalSessions||0) + 1;
    const next = { history, streak, longestStreak, totalSessions };
    setData(next); await saveData(next);
    const earned = REWARDS.find(r => r.days === streak);
    if (earned) setNewReward(earned);
    setSession(null);
  }

  if (loading) return (
    <View style={{ flex:1, backgroundColor:"#070710", alignItems:"center", justifyContent:"center" }}>
      <Text style={{ color:"#8B5CF6", fontSize:32 }}>🪷</Text>
      <Text style={{ color:"#444", marginTop:8 }}>Loading…</Text>
    </View>
  );

  const today = todayKey();
  const todayData = data.history[today] || { morning:false, night:false };
  const streak = data.streak || 0;
  const nextReward = REWARDS.find(r => streak < r.days);
  const gitaQuote = getDailyGitaQuote();

  if (session) {
    const steps = session==="morning" ? MORNING_STEPS : NIGHT_STEPS;
    return <SessionScreen type={session} steps={steps}
      onComplete={() => completeSession(session)} onClose={() => setSession(null)}/>;
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#070710"/>

      {/* Reward popup */}
      {newReward && (
        <TouchableOpacity style={styles.rewardOverlay} onPress={() => setNewReward(null)} activeOpacity={1}>
          <View style={styles.rewardPop}>
            <Text style={{ fontSize:58 }}>{newReward.icon}</Text>
            <Text style={{ color:"#FFD700", fontSize:10, fontWeight:"700", letterSpacing:1.5, marginTop:6 }}>REWARD UNLOCKED</Text>
            <Text style={{ color:"#fff", fontSize:20, fontWeight:"800", marginTop:4 }}>{newReward.title}</Text>
            <Text style={{ color:"#aaa", fontSize:13, textAlign:"center", marginTop:4 }}>{newReward.desc}</Text>
            <TouchableOpacity onPress={() => setNewReward(null)}
              style={{ marginTop:18, backgroundColor:"#FFD700", borderRadius:12, paddingVertical:12, paddingHorizontal:28 }}>
              <Text style={{ color:"#000", fontWeight:"800", fontSize:15 }}>Claim 🎉</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Prana</Text>
          <Text style={styles.headerSub}>Your Breath Practice</Text>
        </View>
        <View style={{ flexDirection:"row", alignItems:"center", gap:8 }}>
          <TouchableOpacity onPress={toggleVoice} style={[styles.voiceBtn, voiceMode && styles.voiceBtnActive]}>
            <Text style={{ fontSize:18 }}>{voiceMode?"🎙":"🔔"}</Text>
            <Text style={{ color: voiceMode?"#8B5CF6":"#444", fontSize:9, fontWeight:"700" }}>
              {voiceMode?"VOICE":"BEEP"}
            </Text>
          </TouchableOpacity>
          <View style={styles.streakBadge}>
            <Text style={{ fontSize:18 }}>🔥</Text>
            <View>
              <Text style={{ color:"#FF6B35", fontWeight:"800", fontSize:20, lineHeight:22 }}>{streak}</Text>
              <Text style={{ color:"#444", fontSize:9 }}>streak</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Nav */}
      <View style={styles.nav}>
        {[["home","🏠 Home"],["progress","📊 Progress"],["rewards","🏆 Rewards"]].map(([s,l]) => (
          <TouchableOpacity key={s} onPress={() => setScreen(s)} style={styles.navBtn}>
            <Text style={{ color: screen===s?"#fff":"#444", fontSize:12, fontWeight:"700" }}>{l}</Text>
            {screen===s && <View style={styles.navDot}/>}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={{ flex:1 }} contentContainerStyle={styles.content}>

        {/* HOME */}
        {screen==="home" && <>
          {/* Gita quote */}
          <View style={styles.gitaCard}>
            <Text style={{ color:"#FFD700", fontSize:10, fontWeight:"700", letterSpacing:1, marginBottom:6 }}>
              🪷 TODAY'S WISDOM · BHAGAVAD GITA
            </Text>
            <Text style={{ color:"#e2e8f0", fontSize:13, lineHeight:22, fontStyle:"italic" }}>
              "{gitaQuote}"
            </Text>
          </View>

          <Text style={styles.sectionLabel}>TODAY'S PRACTICE</Text>

          {[
            { type:"morning", icon:"☀️", title:"Morning Routine",
              sub:`${MORNING_STEPS.reduce((a,s)=>a+s.totalBreaths,0)} breaths + Vagus Reset · ~22 min`, color:"#F97316" },
            { type:"night",   icon:"🌙", title:"Night Routine",
              sub:`${NIGHT_STEPS.reduce((a,s)=>a+s.totalBreaths,0)} breaths · ~18 min`, color:"#6366F1" },
          ].map(({ type, icon, title, sub, color }) => (
            <View key={type} style={[styles.sessionCard,
              todayData[type] && { borderColor:"#4ade8030", backgroundColor:"rgba(74,222,128,0.05)" }]}>
              <View style={[styles.sessionIcon, { backgroundColor: todayData[type]?"#4ade8012":`${color}12` }]}>
                <Text style={{ fontSize:22 }}>{todayData[type]?"✅":icon}</Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={{ color:"#fff", fontWeight:"700", fontSize:14 }}>{title}</Text>
                <Text style={{ color:"#444", fontSize:11 }}>{sub}</Text>
              </View>
              {todayData[type]
                ? <Text style={{ color:"#4ade80", fontSize:11, fontWeight:"700" }}>Done ✓</Text>
                : <TouchableOpacity onPress={() => setSession(type)}
                    style={[styles.startBtn, { backgroundColor:color }]}>
                    <Text style={styles.startBtnTxt}>Start →</Text>
                  </TouchableOpacity>
              }
            </View>
          ))}

          {nextReward && (
            <View style={styles.nextReward}>
              <Text style={{ fontSize:26 }}>{nextReward.icon}</Text>
              <View>
                <Text style={{ color:"#FFD700", fontSize:10, fontWeight:"700" }}>NEXT REWARD · {nextReward.days} DAYS</Text>
                <Text style={{ color:"#fff", fontWeight:"600", fontSize:13 }}>{nextReward.title}</Text>
                <Text style={{ color:"#444", fontSize:11 }}>{nextReward.days-streak} days to go</Text>
              </View>
            </View>
          )}
          <Text style={{ color:"#2a2a2a", fontSize:11, textAlign:"center", marginTop:14 }}>
            Total sessions: {data.totalSessions||0}
          </Text>
        </>}

        {/* PROGRESS */}
        {screen==="progress" && <>
          <Text style={styles.sectionLabel}>YOUR JOURNEY</Text>
          <View style={{ flexDirection:"row", gap:8, marginBottom:18 }}>
            {[["🔥 Streak",`${streak}d`],["⭐ Best",`${data.longestStreak||0}d`],["📿 Total",String(data.totalSessions||0)]].map(([l,v])=>(
              <View key={l} style={styles.statBox}>
                <Text style={{ color:"#fff", fontWeight:"800", fontSize:18 }}>{v}</Text>
                <Text style={{ color:"#333", fontSize:10, marginTop:2 }}>{l}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.sectionLabel}>LAST 30 DAYS</Text>
          <View style={styles.calGrid}>
            {Array.from({length:30},(_,i)=>{
              const d=new Date(); d.setDate(d.getDate()-(29-i));
              const k=d.toISOString().split("T")[0];
              const h=data.history[k]||{};
              const done=h.morning&&h.night?2:h.morning||h.night?1:0;
              return (
                <View key={k} style={[styles.calDay, {
                  backgroundColor: done===2?"#4ade80":done===1?"#F97316":"rgba(255,255,255,0.04)"
                }]}>
                  <Text style={{ fontSize:9, color:done?"#000":"#2a2a2a", fontWeight:"600" }}>{d.getDate()}</Text>
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection:"row", gap:9 }}>
            {[["Morning","morning","#F97316"],["Night","night","#6366F1"]].map(([label,type,color])=>{
              const done=Object.values(data.history).filter(h=>h[type]).length;
              const total=Math.max(1,Object.keys(data.history).length);
              const pct=Math.round((done/total)*100);
              return (
                <View key={type} style={styles.compBox}>
                  <Text style={{ color:"#555", fontSize:12 }}>{label}</Text>
                  <Text style={{ color:"#fff", fontWeight:"800", fontSize:20 }}>{pct}%</Text>
                  <View style={{ backgroundColor:"rgba(255,255,255,0.07)", borderRadius:4, height:5, marginTop:7 }}>
                    <View style={{ width:`${pct}%`, backgroundColor:color, height:"100%", borderRadius:4 }}/>
                  </View>
                  <Text style={{ color:"#333", fontSize:10, marginTop:3 }}>{done} sessions</Text>
                </View>
              );
            })}
          </View>
        </>}

        {/* REWARDS */}
        {screen==="rewards" && <>
          <Text style={styles.sectionLabel}>ACHIEVEMENTS</Text>
          <Text style={{ color:"#333", fontSize:12, marginBottom:12 }}>
            {REWARDS.filter(r=>streak>=r.days).length} of {REWARDS.length} unlocked
          </Text>
          {REWARDS.map(r => {
            const u = streak >= r.days;
            return (
              <View key={r.days} style={[styles.rewardRow, u && styles.rewardRowUnlocked]}>
                <Text style={{ fontSize:26 }}>{u?r.icon:"🔒"}</Text>
                <View style={{ flex:1 }}>
                  <Text style={{ color:u?"#FFD700":"#444", fontWeight:"700", fontSize:13 }}>{r.title}</Text>
                  <Text style={{ color:"#444", fontSize:11 }}>{u?r.desc:`${r.days} day streak`}</Text>
                </View>
                {u && <Text style={{ color:"#4ade80" }}>✓</Text>}
              </View>
            );
          })}
        </>}

      </ScrollView>
    </View>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:          { flex:1, backgroundColor:"#070710" },
  header:        { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start", padding:16, paddingTop:50, borderBottomWidth:1, borderBottomColor:"rgba(255,255,255,0.05)" },
  headerTitle:   { fontSize:26, fontWeight:"800", color:"#fff", letterSpacing:-0.5 },
  headerSub:     { fontSize:11, color:"#333", marginTop:2 },
  voiceBtn:      { alignItems:"center", gap:2, backgroundColor:"rgba(255,255,255,0.06)", borderWidth:1, borderColor:"rgba(255,255,255,0.1)", borderRadius:10, padding:8 },
  voiceBtnActive:{ backgroundColor:"rgba(139,92,246,0.18)", borderColor:"#8B5CF6" },
  streakBadge:   { flexDirection:"row", alignItems:"center", gap:7, backgroundColor:"rgba(255,107,53,0.08)", borderRadius:11, padding:8 },
  nav:           { flexDirection:"row", borderBottomWidth:1, borderBottomColor:"rgba(255,255,255,0.05)" },
  navBtn:        { flex:1, alignItems:"center", paddingVertical:11 },
  navDot:        { height:2, width:24, backgroundColor:"#8B5CF6", borderRadius:2, marginTop:3 },
  content:       { padding:14, paddingBottom:40 },
  sectionLabel:  { color:"#2a2a2a", fontSize:10, letterSpacing:1.5, fontWeight:"700", marginBottom:8, marginTop:4 },
  gitaCard:      { backgroundColor:"rgba(139,92,246,0.1)", borderWidth:1, borderColor:"rgba(139,92,246,0.18)", borderRadius:16, padding:16, marginBottom:18 },
  sessionCard:   { flexDirection:"row", alignItems:"center", gap:12, backgroundColor:"rgba(255,255,255,0.03)", borderWidth:1, borderColor:"rgba(255,255,255,0.06)", borderRadius:17, padding:14, marginBottom:9 },
  sessionIcon:   { width:46, height:46, borderRadius:12, alignItems:"center", justifyContent:"center" },
  startBtn:      { borderRadius:10, paddingVertical:8, paddingHorizontal:14 },
  startBtnTxt:   { color:"#fff", fontWeight:"700", fontSize:12 },
  nextReward:    { flexDirection:"row", alignItems:"center", gap:12, backgroundColor:"rgba(255,215,0,0.04)", borderWidth:1, borderColor:"rgba(255,215,0,0.12)", borderRadius:13, padding:12, marginTop:6 },
  statBox:       { flex:1, backgroundColor:"rgba(255,255,255,0.04)", borderWidth:1, borderColor:"rgba(255,255,255,0.06)", borderRadius:13, padding:12, alignItems:"center" },
  calGrid:       { flexDirection:"row", flexWrap:"wrap", gap:4, marginBottom:18 },
  calDay:        { width:(SW-28-24)/7, aspectRatio:1, borderRadius:6, alignItems:"center", justifyContent:"center" },
  compBox:       { flex:1, backgroundColor:"rgba(255,255,255,0.04)", borderRadius:13, padding:13 },
  rewardRow:     { flexDirection:"row", alignItems:"center", gap:11, borderWidth:1, borderColor:"#111", borderRadius:13, padding:12, marginBottom:7, opacity:0.3 },
  rewardRowUnlocked: { opacity:1, borderColor:"#FFD70030", backgroundColor:"rgba(255,215,0,0.03)" },
  rewardOverlay: { position:"absolute", top:0, left:0, right:0, bottom:0, backgroundColor:"rgba(0,0,0,0.9)", alignItems:"center", justifyContent:"center", zIndex:100, padding:24 },
  rewardPop:     { backgroundColor:"#0d0d18", borderWidth:2, borderColor:"#FFD700", borderRadius:20, padding:28, alignItems:"center", maxWidth:300, width:"100%" },
});

const ss = {
  overlay:   { position:"absolute", top:0, left:0, right:0, bottom:0, backgroundColor:"#050510", justifyContent:"center", alignItems:"center", zIndex:50, padding:10 },
  card:      { backgroundColor:"#0b0b1a", borderWidth:1, borderColor:"rgba(255,255,255,0.07)", borderRadius:22, padding:22, width:"100%", maxWidth:370, alignItems:"center", position:"relative" },
  closeBtn:  { position:"absolute", top:12, right:12, backgroundColor:"rgba(255,255,255,0.05)", borderRadius:7, width:28, height:28, alignItems:"center", justifyContent:"center" },
  title:     { color:"#fff", fontSize:21, fontWeight:"800", marginTop:8, marginBottom:4 },
  stepRow:   { flexDirection:"row", alignItems:"center", gap:10, backgroundColor:"rgba(255,255,255,0.04)", borderRadius:11, padding:10, marginBottom:8, borderLeftWidth:3, width:"100%" },
  bigBtn:    { width:"100%", padding:14, borderRadius:13, backgroundColor:"#8B5CF6", alignItems:"center" },
  bigBtnTxt: { color:"#fff", fontSize:14, fontWeight:"800" },
};
