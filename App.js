import { useState, useEffect, useRef, useCallback } from "react";
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Dimensions, StatusBar, Vibration, AppState,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import Svg, { Circle } from "react-native-svg";

const { width: SW } = Dimensions.get("window");

// ─── GITA QUOTES ──────────────────────────────────────────────────────────────
const GITA_QUOTES = [
  "Hold your plans lightly, not tightly.",
  "Intelligence means knowing what to do when you don't know what to do.",
  "Pleasure is too fragile a purpose to sustain us through life's troubles.",
  "To keep small things small, keep big things big.",
  "Determination is distilled desire directed decisively.",
  "We are the makers of our destiny, but not the masters of our destiny.",
  "Never lose faith in your potential to improve.",
  "Don't run from pain or rush towards pleasure. Refocus on your purpose.",
  "To free yourself from self-consciousness, find a purpose bigger than the self.",
  "For changing yourself, focus on understanding yourself, not criticizing yourself.",
  "No one has a right to mistreat you, not even you.",
  "The essence of discipline is to make your intelligence faster than your mind.",
  "Meditation is not the antithesis of action. It is the basis of action.",
  "Time can be a fire in which we burn or a teacher from whom we learn.",
  "Humility grants us access to a strength beyond our own.",
  "Attachment makes us psychologically stiff. Detachment makes us flexible.",
  "To be brave, we just need a purpose bigger than our fear.",
  "Intelligence is meant to be the mind's instructor, not its instrument.",
  "Self-acceptance should open the door for self-improvement, not shut it.",
  "There is more to us than what faces us.",
  "We can't change our past, but we can change how we see it.",
  "The bigger our purpose, the smaller our problems become.",
  "Even if we can't understand Krishna, we can still stand under Krishna.",
  "Happiness is a state of being, not a status symbol.",
  "Our loudest desires won't lead us to happiness. Our deepest desires will.",
  "Satisfaction comes by knowing ourselves, not by making ourselves known.",
  "The choices you make, make you.",
  "Science is the study of matter. Spirituality is the study of what matters.",
  "Karma is not mysterious. It is logical, not diabolical.",
  "Never make irreversible decisions based on reversible emotions.",
  "Humility means focusing on how we can serve, not what we deserve.",
  "The causes of anger rarely hurt us as much as the consequences of anger.",
  "Make judgments, but don't be judgmental.",
  "Detachment is the absence of emotional dependence, not the absence of emotion.",
  "Stop blaming your outer world. Start building your inner world.",
  "God doesn't promise a stormless sea. He provides an unsinkable ship.",
  "Watch the mind, or the mind will catch you.",
  "We don't have to outweigh our urges. We just have to out-wait them.",
  "When fighting temptation, focus just on surviving the present battle.",
  "When we make God our friend, we become our own friend.",
  "Krishna is just one thought away from us. Always.",
  "Don't ask God to fix your problems. Ask God to fix you.",
  "The human spirit is too big to stay satisfied within any material cage.",
  "Spiritual growth is defined not by what we give up, but by what we let go.",
  "If we prayed as much as we worried, we would worry a lot less.",
  "Stop struggling to turn off inner darkness. Start striving to turn on inner light.",
  "Everything expensive is not valuable. Everything valuable is not expensive.",
  "Seek the wisdom that dissolves your fears, not the comfort that hides them.",
  "A disciplined mind leads to happiness. An undisciplined mind leads to suffering.",
  "You have the right to perform your duties, but not to the fruits of your actions.",
  "Let your soul shine through your actions today.",
  "Rise above the temporary. You are eternal.",
  "The soul that is not moved by the threefold miseries, or elated by happiness, is steady.",
  "Do your duty without attachment. That is the path of liberation.",
  "The wise see with equal vision the scholar, the cow, the elephant, the dog.",
  "One who has conquered the mind has found the greatest ally.",
  "Yoga is the journey of the self, through the self, to the self.",
  "What is not, will never be. What is, will never cease to be.",
  "For the soul there is never birth nor death. It is eternal.",
  "He who has let go of attachment, whose actions flow from love — he is truly free.",
  "Fix your mind on Me, be devoted to Me, worship Me, bow down to Me — you will come to Me.",
  "Change is the law of the universe. You can be a millionaire or a pauper in an instant.",
  "Fear not what is not real. Never was and never will be.",
  "The power of God is with you at all times. Through the activities of mind, senses, breathing.",
  "You are what you believe in. You become that which you believe you can become.",
];

function getDailyGitaQuote() {
  const day = Math.floor((new Date() - new Date("2024-01-01")) / 86400000);
  return GITA_QUOTES[day % GITA_QUOTES.length];
}

// ─── LEVELS ───────────────────────────────────────────────────────────────────
const LEVELS = [
  { level: 1, name: "Beginner",     minDays: 0,  breathMultiplier: 1.0, label: "10 min sessions" },
  { level: 2, name: "Practitioner", minDays: 21, breathMultiplier: 1.5, label: "15 min sessions" },
  { level: 3, name: "Sage",         minDays: 60, breathMultiplier: 2.0, label: "20 min sessions" },
];

function getLevel(streak) {
  return [...LEVELS].reverse().find(l => streak >= l.minDays) || LEVELS[0];
}

// ─── EXERCISE DATA ────────────────────────────────────────────────────────────
// Base breaths at Level 1 (10 min). Multiplied by level.breathMultiplier for higher levels.
// breathCycle: seconds per complete breath
//   12 = 4s inhale + 4s hold + 4s exhale
//    8 = 4s inhale + 4s exhale (no hold)
//    1 = kapalbhati rapid pump

// MORNING: Activate → Energise → Balance → Focus (seated)
function getMorningSteps(multiplier = 1.0) {
  return [
    {
      id: "vagus",
      name: "Vagus Nerve Reset",
      subtitle: "Tongue Activation",
      color: "#EC4899",
      icon: "👅",
      position: "Seated",
      type: "timed_rounds",
      rounds: Math.max(2, Math.round(2 * multiplier)),
      activeSeconds: 40,
      restSeconds: 50,
      get totalBreaths() { return this.rounds; },
      get duration() { return this.rounds * (this.activeSeconds + this.restSeconds); },
      intro: "We begin with the Vagus Nerve Reset. Sit completely upright. Drop your shoulders so they are fully relaxed. This exercise directly activates your vagus nerve, waking your nervous system gently and powerfully.",
      phases: {
        active: "Stick your tongue straight out as far as you comfortably can. Breathe continuously in and out through your nose. Hold this position and breathe smoothly.",
        rest: "Gently pull your tongue back in. Close your mouth. Rest and breathe naturally. Feel the calm spreading through your body.",
      },
      tip: "Each round: 40 seconds active, 50 seconds rest",
    },
    {
      id: "kapalbhati",
      name: "Kapalbhati",
      subtitle: "Skull Shining Breath",
      color: "#F97316",
      icon: "☀️",
      position: "Seated",
      type: "breath_count",
      breathCycle: 1,
      get totalBreaths() { return Math.round(60 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "Kapalbhati. Skull Shining Breath. Sit tall with your spine straight and hands resting on your knees. This rapid breath detoxifies your system and floods your body with energy. We will do " + Math.round(60 * multiplier) + " pumps together.",
      phaseGuide: {
        exhale: "Forceful exhale. Navel pulls sharply inward.",
        inhale: "Passive inhale. Belly relaxes naturally.",
      },
      tip: "Rapid pump, one breath per second",
    },
    {
      id: "nadi_shodhana",
      name: "Nadi Shodhana",
      subtitle: "Alternate Nostril Breathing",
      color: "#8B5CF6",
      icon: "🌿",
      position: "Seated",
      type: "breath_count",
      breathCycle: 12,
      get totalBreaths() { return Math.round(20 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "Nadi Shodhana. Alternate Nostril Breathing. Raise your right hand. Place your thumb lightly over your right nostril and your ring finger over your left. This ancient practice balances both hemispheres of your brain, bringing clarity and calm at the same time. We will do " + Math.round(20 * multiplier) + " complete cycles.",
      phaseGuide: {
        inhale_left:  "Inhale... slowly through your left nostril. One... two... three... four.",
        hold:         "Hold gently. Both nostrils closed. One... two... three... four.",
        exhale_right: "Exhale... softly through your right nostril. One... two... three... four.",
        inhale_right: "Inhale... slowly through your right nostril. One... two... three... four.",
        exhale_left:  "Exhale... softly through your left nostril. One... two... three... four.",
      },
      tip: "4 seconds inhale, 4 hold, 4 exhale",
    },
    {
      id: "meditation_morning",
      name: "Still Meditation",
      subtitle: "Mindful Stillness",
      color: "#0EA5E9",
      icon: "🧘",
      position: "Seated",
      type: "breath_count",
      breathCycle: 12,
      get totalBreaths() { return Math.round(15 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "We arrive now at Still Meditation. Keep your spine tall, your hands resting gently on your knees. Eyes remain closed. There is nothing to do now but breathe and observe. You are not your thoughts. You are the one who watches them pass.",
      phaseGuide: {
        inhale: "Inhale... naturally and slowly. One... two... three... four.",
        hold:   "Hold... rest in the stillness. One... two... three... four.",
        exhale: "Exhale... completely and gently. One... two... three... four.",
      },
      tip: "Natural breath, pure awareness",
    },
  ];
}

// NIGHT: All lying down → Slow → Release → Sleep
function getNightSteps(multiplier = 1.0) {
  return [
    {
      id: "diaphragmatic",
      name: "Diaphragmatic Breathing",
      subtitle: "Extended Exhale",
      color: "#10B981",
      icon: "🫁",
      position: "Lying down",
      type: "breath_count",
      breathCycle: 12,
      isExtendedExhale: true,
      get totalBreaths() { return Math.round(15 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "Lie down now and make yourself completely comfortable. Place one hand on your chest and one hand on your belly. The extended exhale you are about to do directly signals your vagus nerve to begin switching off your stress response. Cortisol begins dropping within minutes.",
      phaseGuide: {
        inhale: "Inhale... through your nose. Feel your belly rise. One... two... three... four.",
        exhale: "Exhale... slowly through your mouth. Belly falls completely. One... two... three... four... five... six... seven... eight.",
      },
      tip: "4 seconds inhale, 8 seconds exhale",
    },
    {
      id: "deergha_swasam",
      name: "Deergha Swasam",
      subtitle: "Three-Part Belly Breath",
      color: "#6366F1",
      icon: "🌊",
      position: "Lying down",
      type: "breath_count",
      breathCycle: 12,
      get totalBreaths() { return Math.round(15 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "Stay lying down. Let your arms rest gently by your sides. Deergha Swasam is the three-part breath. It fills your lungs completely from the bottom up. Feel the weight of your body sinking deeper into the floor with every breath.",
      phaseGuide: {
        inhale: "Inhale... belly rises first, then ribs expand, then chest lifts slightly. One... two... three... four.",
        hold:   "Hold... feel yourself full of breath. One... two... three... four.",
        exhale: "Exhale... chest releases, ribs soften, belly falls. One... two... three... four.",
      },
      tip: "4 seconds inhale, 4 hold, 4 exhale",
    },
    {
      id: "chandra_bhedana",
      name: "Chandra Bhedana",
      subtitle: "Left Nostril Breathing",
      color: "#0891B2",
      icon: "🌙",
      position: "Lying down",
      type: "breath_count",
      breathCycle: 12,
      get totalBreaths() { return Math.round(10 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "Stay lying down. Bring your right hand to your face. You will breathe only through your left nostril. The left nostril is connected to the right hemisphere of your brain, which governs rest, creativity, and calm. This breath activates your parasympathetic nervous system. Your body temperature will begin to lower. Your mind will begin to still.",
      phaseGuide: {
        inhale: "Close your right nostril gently. Inhale... through the left only. One... two... three... four.",
        hold:   "Hold... both nostrils closed softly. One... two... three... four.",
        exhale: "Exhale... through the left only. One... two... three... four.",
      },
      tip: "Left nostril only, cooling and calming",
    },
    {
      id: "yoga_nidra",
      name: "Yoga Nidra",
      subtitle: "Body Scan for Sleep",
      color: "#7C3AED",
      icon: "💜",
      position: "Lying down",
      type: "body_scan",
      breathCycle: 12,
      get totalBreaths() { return Math.round(10 * multiplier); },
      get duration() { return this.totalBreaths * this.breathCycle; },
      intro: "Finally, Yoga Nidra. The sleep of the yogi. Remain completely still. You do not need to do anything. Simply feel each part of your body as I name it, and let it release completely into the earth beneath you.",
      scanPhrases: [
        "Bring your awareness to your feet. Feel your toes soften. Your heels melt into the floor.",
        "Your calves and shins release. Your knees feel heavy and warm.",
        "Your thighs and hips sink deeper. Let the floor carry all your weight.",
        "Your lower back softens. Your belly rises and falls with your breath.",
        "Your chest is open and relaxed. Your heart beats slowly and steadily.",
        "Your shoulders drop away from your ears. Your arms are heavy and still.",
        "Your hands are warm and relaxed. Feel your fingers resting gently.",
        "Your neck is long and soft. Your jaw unclenches. Your lips part slightly.",
        "Your face is completely relaxed. Your eyes are still beneath their lids.",
        "Your whole body is at peace. You are safe. You are still. You are complete.",
      ],
      tip: "Full body release for deep sleep",
    },
  ];
}

// ─── REWARDS ──────────────────────────────────────────────────────────────────
const REWARDS = [
  { days:1,   icon:"🌱", title:"First Breath",     desc:"You began. That is everything." },
  { days:3,   icon:"🌿", title:"Three Days",        desc:"Consistency is taking root in you." },
  { days:7,   icon:"🌙", title:"One Week Warrior",  desc:"A full cycle of the moon in your breath." },
  { days:14,  icon:"🦋", title:"Transformation",    desc:"Two weeks. Your nervous system is changing." },
  { days:21,  icon:"🔥", title:"Habit Forged",      desc:"21 days. Level 2 unlocked — 15 min sessions." },
  { days:30,  icon:"⭐", title:"Month Master",      desc:"A month of devotion to your breath." },
  { days:60,  icon:"🏔️", title:"Mountain Mind",     desc:"60 days. Level 3 unlocked — 20 min sessions." },
  { days:90,  icon:"🌟", title:"Pranayama Sage",    desc:"90 days. You have become the practice." },
  { days:108, icon:"🪷", title:"Sacred 108",        desc:"108 — the most sacred number in yoga." },
  { days:365, icon:"🌞", title:"Year of Breath",    desc:"A full year. You are transformed." },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function todayKey() { return new Date().toISOString().split("T")[0]; }
function fmt(s) {
  if (!s && s !== 0) return "0:00";
  return `${Math.floor(s/60)}:${(s%60).toString().padStart(2,"0")}`;
}
function fmtMin(s) { return `${Math.round(s/60)} min`; }

async function loadData() {
  try {
    const r = await AsyncStorage.getItem("prana_v5");
    return r ? JSON.parse(r) : { history:{}, streak:0, longestStreak:0, totalSessions:0 };
  } catch { return { history:{}, streak:0, longestStreak:0, totalSessions:0 }; }
}
async function saveData(d) {
  try { await AsyncStorage.setItem("prana_v5", JSON.stringify(d)); } catch {}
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

// ─── SPEECH ───────────────────────────────────────────────────────────────────
let _voiceMode = true;
let _speaking = false;

async function speak(text, rate = 0.82, pitch = 0.9) {
  if (!_voiceMode) return;
  try {
    Speech.stop();
    await new Promise(r => setTimeout(r, 80));
    Speech.speak(text, {
      language: "en-US",
      rate,
      pitch,
      onDone: () => { _speaking = false; },
      onError: () => { _speaking = false; },
    });
    _speaking = true;
  } catch {}
}

function stopSpeech() {
  try { Speech.stop(); _speaking = false; } catch {}
}

// ─── HAPTICS + VIBRATION ──────────────────────────────────────────────────────
function hapticLight()  { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(()=>{}); }
function hapticMedium() { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(()=>{}); }
function hapticSuccess(){ Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(()=>{}); }
function vib(ms)        { try { Vibration.vibrate(ms); } catch {} }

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
function PhaseBar({ phase, progress, dark }) {
  const cols  = { inhale:"#4ade80", hold:"#facc15", exhale:"#60a5fa", active:"#EC4899", rest:"#a1a1aa", hum:"#A855F7", scan:"#7C3AED" };
  const labels = { inhale:"INHALE", hold:"HOLD", exhale:"EXHALE", active:"ACTIVE", rest:"REST", hum:"HUM", scan:"BODY SCAN" };
  const c = cols[phase] || "#fff";
  return (
    <View style={{ alignItems:"center", gap:4 }}>
      <View style={{ width:110, height:7, borderRadius:4, backgroundColor:"rgba(255,255,255,0.1)", overflow:"hidden" }}>
        <View style={{ height:"100%", width:`${Math.min(100, (progress||0)*100)}%`, backgroundColor:c, borderRadius:4 }}/>
      </View>
      <Text style={{ color:c, fontSize:10, fontWeight:"800", letterSpacing:1.5 }}>{labels[phase]||""}</Text>
    </View>
  );
}

// ─── SESSION SCREEN ───────────────────────────────────────────────────────────
function SessionScreen({ type, steps, onComplete, onClose, dark }) {
  const [stepIdx,       setStepIdx]       = useState(-1);
  const [phase,         setPhase]         = useState("intro");
  const [timeLeft,      setTimeLeft]      = useState(0);
  const [totalElapsed,  setTotalElapsed]  = useState(0);
  const [breathsLeft,   setBreathsLeft]   = useState(0);
  const [breathPhase,   setBreathPhase]   = useState("inhale");
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [phaseCd,       setPhaseCd]       = useState(4);
  const [guideText,     setGuideText]     = useState("");
  const [roundInfo,     setRoundInfo]     = useState({ round:1, subPhase:"active", subLeft:40 });
  const [transitioning, setTransitioning] = useState(false);
  const tickRef   = useRef(null);
  const elapsedRef = useRef(0);

  const totalDuration = steps.reduce((a, s) => a + s.duration, 0);
  const step = stepIdx >= 0 ? steps[stepIdx] : null;

  const clearTick = () => { if (tickRef.current) clearInterval(tickRef.current); };

  // Keep screen awake during session
  useEffect(() => {
    activateKeepAwakeAsync();
    return () => { deactivateKeepAwake(); stopSpeech(); clearTick(); };
  }, []);

  // Auto-start on mount
  useEffect(() => {
    setTimeout(() => announceAndStart(0), 500);
  }, []);

  async function announceAndStart(idx) {
    const s = steps[idx];
    setTransitioning(true);
    setPhase("transitioning");
    setGuideText(s.intro);

    // Speak the intro
    if (_voiceMode) {
      speak(s.intro, 0.8, 0.88);
      // Wait for intro to roughly finish (estimate ~60 words/min at rate 0.8)
      const wordCount = s.intro.split(" ").length;
      const waitMs = Math.max(3000, (wordCount / 60) * 60000 / 0.8 * 1.1);
      await new Promise(r => setTimeout(r, waitMs));
    } else {
      await new Promise(r => setTimeout(r, 2500));
    }

    setTransitioning(false);
    beginStep(idx);
  }

  function beginStep(idx) {
    const s = steps[idx];
    setStepIdx(idx);
    setTimeLeft(s.duration);
    setBreathsLeft(s.totalBreaths);
    setBreathPhase("inhale");
    setPhaseProgress(0);
    setPhaseCd(4);
    setGuideText("");
    setPhase("running");
  }

  // Speak a phase cue (won't interrupt if already speaking same phrase)
  const lastSpoken = useRef("");
  function cue(text, vPattern) {
    hapticLight();
    if (vPattern) vib(vPattern);
    if (_voiceMode && text !== lastSpoken.current) {
      lastSpoken.current = text;
      speak(text, 0.78, 0.88);
    }
  }

  useEffect(() => {
    if (phase !== "running" || !step) return;
    clearTick();
    let elapsed = 0;

    tickRef.current = setInterval(() => {
      elapsed++;
      elapsedRef.current += 1;
      const remaining = step.duration - elapsed;
      setTimeLeft(remaining);
      setTotalElapsed(t => t + 1);

      // ── VAGUS ROUNDS ────────────────────────────────────────────────────────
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
        if (pos === 0 && elapsed > 0) {
          cue(step.phases.active, 60);
          setGuideText(step.phases.active);
        }
        if (pos === step.activeSeconds) {
          cue(step.phases.rest, 100);
          setGuideText(step.phases.rest);
        }
      }
      // ── KAPALBHATI (1s rapid) ────────────────────────────────────────────
      else if (step.breathCycle === 1) {
        const isEx = elapsed % 2 === 0;
        setBreathPhase(isEx ? "exhale" : "inhale");
        setPhaseProgress(0.5);
        setBreathsLeft(Math.max(0, step.totalBreaths - elapsed));
        // Speak guide every 10 seconds
        if (elapsed % 10 === 1) {
          const g = isEx ? step.phaseGuide.exhale : step.phaseGuide.inhale;
          setGuideText(g);
          if (_voiceMode) speak(g, 0.85, 0.9);
        }
        hapticLight();
      }
      // ── BODY SCAN (Yoga Nidra) ───────────────────────────────────────────
      else if (step.type === "body_scan") {
        const scanLen = step.scanPhrases.length;
        const interval = Math.floor(step.duration / scanLen);
        const scanIdx = Math.min(Math.floor(elapsed / interval), scanLen - 1);
        const phrase = step.scanPhrases[scanIdx];
        setBreathPhase("scan");
        setPhaseProgress((elapsed % interval) / interval);
        setBreathsLeft(Math.max(0, scanLen - scanIdx - 1));
        if (elapsed % interval === 0) {
          setGuideText(phrase);
          if (_voiceMode) speak(phrase, 0.75, 0.82);
        }
      }
      // ── EXTENDED EXHALE (4s in + 8s out) ────────────────────────────────
      else if (step.isExtendedExhale) {
        const pos = elapsed % 12;
        if (pos < 4)  {
          setBreathPhase("inhale"); setPhaseProgress(pos/4); setPhaseCd(4-pos);
          if (pos === 0 && elapsed > 0) {
            const t = step.phaseGuide.inhale;
            setGuideText(t); cue(t, 60);
          }
        } else {
          setBreathPhase("exhale"); setPhaseProgress((pos-4)/8); setPhaseCd(12-pos);
          if (pos === 4) {
            const t = step.phaseGuide.exhale;
            setGuideText(t); cue(t, [80, 40, 80]);
          }
        }
        setBreathsLeft(Math.max(0, step.totalBreaths - Math.floor(elapsed/12)));
      }
      // ── STANDARD 4-4-4 ──────────────────────────────────────────────────
      else {
        const pos = elapsed % 12;
        if (pos < 4) {
          setBreathPhase("inhale"); setPhaseProgress(pos/4); setPhaseCd(4-pos);
          if (pos === 0 && elapsed > 0) {
            // Nadi Shodhana has alternating nostril cues
            let t;
            if (step.id === "nadi_shodhana") {
              const cycle = Math.floor(elapsed / 12);
              t = cycle % 2 === 0 ? step.phaseGuide.inhale_left : step.phaseGuide.inhale_right;
            } else {
              t = step.phaseGuide?.inhale || "Inhale slowly. One... two... three... four.";
            }
            setGuideText(t); cue(t, 60);
          }
        } else if (pos < 8) {
          setBreathPhase("hold"); setPhaseProgress((pos-4)/4); setPhaseCd(8-pos);
          if (pos === 4) {
            const t = step.phaseGuide?.hold || "Hold gently. One... two... three... four.";
            setGuideText(t); cue(t, [40,40,40]);
          }
        } else {
          setBreathPhase("exhale"); setPhaseProgress((pos-8)/4); setPhaseCd(12-pos);
          if (pos === 8) {
            let t;
            if (step.id === "nadi_shodhana") {
              const cycle = Math.floor(elapsed / 12);
              t = cycle % 2 === 0 ? step.phaseGuide.exhale_right : step.phaseGuide.exhale_left;
            } else {
              t = step.phaseGuide?.exhale || "Exhale completely. One... two... three... four.";
            }
            setGuideText(t); cue(t, [80,40,80]);
          }
        }
        setBreathsLeft(Math.max(0, step.totalBreaths - Math.floor(elapsed/12)));
      }

      // ── STEP COMPLETE ────────────────────────────────────────────────────
      if (elapsed >= step.duration) {
        clearTick();
        hapticSuccess(); vib([150, 60, 150, 60, 250]);
        if (stepIdx < steps.length - 1) {
          const nextStep = steps[stepIdx + 1];
          const msg = `Well done. Rest for a moment. We will now begin ${nextStep.name}.`;
          setGuideText(msg);
          if (_voiceMode) speak(msg, 0.8, 0.88);
          setTimeout(() => announceAndStart(stepIdx + 1), _voiceMode ? 4000 : 2000);
        } else {
          const msg = "Session complete. You have done something beautiful for yourself today. Rest now. Breathe naturally. You are at peace.";
          setGuideText(msg);
          if (_voiceMode) speak(msg, 0.75, 0.85);
          setTimeout(() => setPhase("done"), _voiceMode ? 5000 : 2000);
        }
      }
    }, 1000);

    return clearTick;
  }, [phase, stepIdx]);

  const bg   = "#060610";
  const card = "#0e0e1e";

  // TRANSITIONING (intro being read)
  if (phase === "transitioning" || phase === "intro") return (
    <View style={[ss.overlay, { backgroundColor: bg }]}>
      <View style={[ss.card, { backgroundColor: card }]}>
        <TouchableOpacity onPress={() => { stopSpeech(); onClose(); }} style={ss.closeBtn}>
          <Text style={{ color:"#555", fontSize:14 }}>✕</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 44, marginBottom:12 }}>{steps[Math.max(0,stepIdx)]?.icon || (type==="morning"?"☀️":"🌙")}</Text>
        <Text style={{ color:"#8B5CF6", fontSize:11, fontWeight:"700", letterSpacing:1.5, marginBottom:10 }}>
          {transitioning ? "PREPARING..." : "STARTING..."}
        </Text>
        <Text style={{ color:"#ccc", fontSize:14, lineHeight:24, textAlign:"center", paddingHorizontal:8 }}>
          {guideText || (type==="morning" ? "Preparing your morning session..." : "Preparing your night session...")}
        </Text>
        <Text style={{ color:"#333", fontSize:11, marginTop:20 }}>Close your eyes and listen</Text>
      </View>
    </View>
  );

  // DONE
  if (phase === "done") return (
    <View style={[ss.overlay, { backgroundColor: bg }]}>
      <View style={[ss.card, { backgroundColor: card }]}>
        <Text style={{ fontSize:60 }}>🙏</Text>
        <Text style={{ color:"#fff", fontSize:22, fontWeight:"800", marginTop:10 }}>Session Complete</Text>
        <Text style={{ color:"#aaa", fontSize:13, textAlign:"center", lineHeight:22, marginTop:6, marginBottom:8 }}>
          {fmtMin(totalDuration)} of dedicated practice.{"\n"}You showed up for yourself today.
        </Text>
        <TouchableOpacity onPress={() => { stopSpeech(); onComplete(); }}
          style={[ss.bigBtn, { marginTop:16 }]}>
          <Text style={ss.bigBtnTxt}>Save & Close ✓</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // RUNNING
  const isVagus    = step?.type === "timed_rounds";
  const isBodyScan = step?.type === "body_scan";
  const accent     = step?.color || "#8B5CF6";

  return (
    <View style={[ss.overlay, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={[ss.card, { backgroundColor: card, paddingVertical:20 }]}>
        <TouchableOpacity onPress={() => { stopSpeech(); clearTick(); onClose(); }} style={ss.closeBtn}>
          <Text style={{ color:"#555", fontSize:14 }}>✕</Text>
        </TouchableOpacity>

        {/* Session total progress */}
        <View style={{ width:"100%", marginBottom:14 }}>
          <View style={{ flexDirection:"row", justifyContent:"space-between", marginBottom:4 }}>
            <Text style={{ color:"#333", fontSize:10 }}>SESSION</Text>
            <Text style={{ color:"#333", fontSize:10 }}>{fmt(totalDuration - totalElapsed)} left</Text>
          </View>
          <View style={{ height:3, backgroundColor:"rgba(255,255,255,0.06)", borderRadius:2 }}>
            <View style={{ height:"100%", width:`${Math.min(100,(totalElapsed/totalDuration)*100)}%`,
              backgroundColor:"#8B5CF6", borderRadius:2 }}/>
          </View>
        </View>

        {/* Step dots */}
        <View style={{ flexDirection:"row", gap:5, marginBottom:14, justifyContent:"center" }}>
          {steps.map((s,i) => (
            <View key={s.id} style={{
              width: i===stepIdx?18:7, height:7, borderRadius:4,
              backgroundColor: i<stepIdx?"#4ade80":i===stepIdx?accent:"rgba(255,255,255,0.1)",
            }}/>
          ))}
        </View>

        <Text style={{ fontSize:30, marginBottom:2 }}>{step?.icon}</Text>
        <Text style={{ color:accent, fontWeight:"700", fontSize:16 }}>{step?.name}</Text>
        <Text style={{ color:"#444", fontSize:11, marginBottom:2 }}>{step?.subtitle}</Text>
        <Text style={{ color:"#333", fontSize:10, marginBottom:14 }}>🧘 {step?.position}</Text>

        {/* Timer */}
        <CircularTimer total={step?.duration||1} remaining={timeLeft} color={accent}>
          <Text style={{ color:"#fff", fontSize:24, fontWeight:"800" }}>{fmt(timeLeft)}</Text>
          {isVagus ? (
            <>
              <Text style={{ color:accent, fontSize:15, fontWeight:"800" }}>R{roundInfo.round}/{step.rounds}</Text>
              <Text style={{ color:"#444", fontSize:9 }}>{roundInfo.subPhase}</Text>
            </>
          ) : (
            <>
              <Text style={{ color:accent, fontSize:17, fontWeight:"800" }}>{breathsLeft}</Text>
              <Text style={{ color:"#444", fontSize:9 }}>{isBodyScan?"steps left":"breaths left"}</Text>
            </>
          )}
        </CircularTimer>

        {/* Phase bar */}
        <View style={{ marginVertical:12 }}>
          <PhaseBar phase={breathPhase} progress={phaseProgress}/>
          {!isVagus && !isBodyScan && step?.breathCycle !== 1 && (
            <Text style={{ color:"#333", fontSize:11, textAlign:"center", marginTop:3 }}>{phaseCd}s</Text>
          )}
          {isVagus && (
            <Text style={{ color:"#444", fontSize:10, textAlign:"center", marginTop:3 }}>
              {roundInfo.subPhase==="active"?"Tongue out · breathe through nose":"Rest · breathe naturally"} — {roundInfo.subLeft}s
            </Text>
          )}
        </View>

        {/* Guide text */}
        <View style={{ backgroundColor:"rgba(255,255,255,0.04)", borderRadius:12,
          padding:14, borderLeftWidth:3, borderLeftColor:accent, width:"100%", minHeight:58 }}>
          <Text style={{ color:"#ccc", fontSize:13, lineHeight:22 }}>{guideText}</Text>
        </View>

        <Text style={{ color:accent, fontSize:10, fontWeight:"700", letterSpacing:1, marginTop:10 }}>{step?.tip}</Text>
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
  const [voiceMode,  setVoiceModeState] = useState(true);
  const [dark,       setDark]       = useState(true);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    async function init() {
      const d  = await loadData();
      const vm = (await AsyncStorage.getItem("prana_voice")) !== "false";
      const dk = (await AsyncStorage.getItem("prana_dark"))  !== "false";
      setData(d); setVoiceModeState(vm); _voiceMode = vm; setDark(dk); setLoading(false);
    }
    init();
  }, []);

  async function toggleVoice() {
    const next = !voiceMode; _voiceMode = next;
    setVoiceModeState(next);
    await AsyncStorage.setItem("prana_voice", String(next));
  }

  async function toggleDark() {
    const next = !dark; setDark(next);
    await AsyncStorage.setItem("prana_dark", String(next));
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
      <Text style={{ fontSize:40 }}>🪷</Text>
      <Text style={{ color:"#555", marginTop:8, fontSize:13 }}>Loading…</Text>
    </View>
  );

  const today     = todayKey();
  const todayData = data.history[today] || { morning:false, night:false };
  const streak    = data.streak || 0;
  const level     = getLevel(streak);
  const mult      = level.breathMultiplier;
  const nextReward = REWARDS.find(r => streak < r.days);
  const gitaQuote  = getDailyGitaQuote();

  // Dynamic theme
  const C = dark ? {
    bg: "#070710", card: "#0e0e1e", border: "rgba(255,255,255,0.06)",
    text: "#fff", sub: "#aaa", muted: "#444", veryMuted: "#222",
    navBorder: "rgba(255,255,255,0.05)",
  } : {
    bg: "#FAF8F4", card: "#FFFFFF", border: "rgba(0,0,0,0.08)",
    text: "#1a1a2e", sub: "#555", muted: "#888", veryMuted: "#ccc",
    navBorder: "rgba(0,0,0,0.08)",
  };

  const morningSteps = getMorningSteps(mult);
  const nightSteps   = getNightSteps(mult);
  const morningDur   = morningSteps.reduce((a,s)=>a+s.duration,0);
  const nightDur     = nightSteps.reduce((a,s)=>a+s.duration,0);

  if (session) {
    const steps = session==="morning" ? morningSteps : nightSteps;
    return <SessionScreen type={session} steps={steps} dark={dark}
      onComplete={() => completeSession(session)} onClose={() => setSession(null)}/>;
  }

  return (
    <View style={[styles.root, { backgroundColor: C.bg }]}>
      <StatusBar barStyle={dark?"light-content":"dark-content"} backgroundColor={C.bg}/>

      {/* Reward popup */}
      {newReward && (
        <TouchableOpacity style={styles.rewardOverlay} onPress={()=>setNewReward(null)} activeOpacity={1}>
          <View style={[styles.rewardPop, { backgroundColor: dark?"#0d0d18":"#fff" }]}>
            <Text style={{ fontSize:56 }}>{newReward.icon}</Text>
            <Text style={{ color:"#FFD700", fontSize:10, fontWeight:"700", letterSpacing:1.5, marginTop:8 }}>REWARD UNLOCKED</Text>
            <Text style={{ color: C.text, fontSize:20, fontWeight:"800", marginTop:4 }}>{newReward.title}</Text>
            <Text style={{ color: C.sub, fontSize:13, textAlign:"center", marginTop:4 }}>{newReward.desc}</Text>
            <TouchableOpacity onPress={()=>setNewReward(null)}
              style={{ marginTop:18, backgroundColor:"#FFD700", borderRadius:12, paddingVertical:12, paddingHorizontal:28 }}>
              <Text style={{ color:"#000", fontWeight:"800", fontSize:15 }}>Claim 🎉</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: C.navBorder }]}>
        <View>
          <Text style={[styles.headerTitle, { color: C.text }]}>Prana</Text>
          <View style={{ flexDirection:"row", alignItems:"center", gap:6 }}>
            <Text style={{ color:"#8B5CF6", fontSize:10, fontWeight:"700" }}>
              LVL {level.level} · {level.name}
            </Text>
            <Text style={{ color: C.muted, fontSize:10 }}>· {level.label}</Text>
          </View>
        </View>
        <View style={{ flexDirection:"row", alignItems:"center", gap:8 }}>
          {/* Dark/Light toggle */}
          <TouchableOpacity onPress={toggleDark}
            style={[styles.iconBtn, { backgroundColor: dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)",
              borderColor: dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)" }]}>
            <Text style={{ fontSize:16 }}>{dark?"☀️":"🌙"}</Text>
          </TouchableOpacity>
          {/* Voice toggle */}
          <TouchableOpacity onPress={toggleVoice}
            style={[styles.iconBtn, { backgroundColor: voiceMode?"rgba(139,92,246,0.18)":"rgba(255,255,255,0.06)",
              borderColor: voiceMode?"#8B5CF6":dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.1)" }]}>
            <Text style={{ fontSize:16 }}>{voiceMode?"🎙":"🔔"}</Text>
            <Text style={{ color: voiceMode?"#8B5CF6": C.muted, fontSize:8, fontWeight:"700" }}>
              {voiceMode?"VOICE":"MUTE"}
            </Text>
          </TouchableOpacity>
          {/* Streak */}
          <View style={[styles.streakBadge, { backgroundColor:"rgba(255,107,53,0.1)" }]}>
            <Text style={{ fontSize:16 }}>🔥</Text>
            <View>
              <Text style={{ color:"#FF6B35", fontWeight:"800", fontSize:19, lineHeight:21 }}>{streak}</Text>
              <Text style={{ color: C.muted, fontSize:9 }}>streak</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Nav */}
      <View style={[styles.nav, { borderBottomColor: C.navBorder }]}>
        {[["home","🏠 Home"],["progress","📊 Progress"],["rewards","🏆 Rewards"]].map(([s,l])=>(
          <TouchableOpacity key={s} onPress={()=>setScreen(s)} style={styles.navBtn}>
            <Text style={{ color: screen===s?"#8B5CF6": C.muted, fontSize:12, fontWeight:"700" }}>{l}</Text>
            {screen===s && <View style={styles.navDot}/>}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={{ flex:1 }} contentContainerStyle={styles.content}>

        {/* ── HOME ── */}
        {screen==="home" && <>
          {/* Level progress bar */}
          {level.level < 3 && (() => {
            const nextLvl = LEVELS[level.level];
            const pct = Math.min(1, (streak - level.minDays) / (nextLvl.minDays - level.minDays));
            return (
              <View style={[styles.levelCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <View style={{ flexDirection:"row", justifyContent:"space-between", marginBottom:6 }}>
                  <Text style={{ color:"#8B5CF6", fontSize:11, fontWeight:"700" }}>Level {level.level} → {nextLvl.level}</Text>
                  <Text style={{ color: C.muted, fontSize:11 }}>{nextLvl.minDays - streak} days to {nextLvl.name}</Text>
                </View>
                <View style={{ height:5, backgroundColor: dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.07)", borderRadius:3 }}>
                  <View style={{ width:`${pct*100}%`, height:"100%", backgroundColor:"#8B5CF6", borderRadius:3 }}/>
                </View>
              </View>
            );
          })()}

          {/* Gita quote */}
          <View style={[styles.gitaCard, { backgroundColor: C.card, borderColor:"rgba(139,92,246,0.2)" }]}>
            <Text style={{ color:"#FFD700", fontSize:10, fontWeight:"700", letterSpacing:1, marginBottom:6 }}>
              🪷 TODAY'S WISDOM · BHAGAVAD GITA
            </Text>
            <Text style={{ color: dark?"#e2e8f0":"#2a2a4a", fontSize:13, lineHeight:22, fontStyle:"italic" }}>
              "{gitaQuote}"
            </Text>
          </View>

          <Text style={[styles.sectionLabel, { color: C.veryMuted }]}>TODAY'S PRACTICE</Text>

          {[
            { type:"morning", icon:"☀️", title:"Morning Routine",
              sub:`${fmtMin(morningDur)} · Seated · Activate & Focus`, color:"#F97316",
              steps: morningSteps },
            { type:"night",   icon:"🌙", title:"Night Routine",
              sub:`${fmtMin(nightDur)} · Lying down · Release & Sleep`, color:"#6366F1",
              steps: nightSteps },
          ].map(({ type, icon, title, sub, color, steps }) => (
            <View key={type} style={[styles.sessionCard, { backgroundColor: C.card,
              borderColor: todayData[type]?"#4ade8030": C.border }]}>
              <View style={[styles.sessionIcon, { backgroundColor: todayData[type]?"#4ade8012":`${color}12` }]}>
                <Text style={{ fontSize:22 }}>{todayData[type]?"✅":icon}</Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={{ color: C.text, fontWeight:"700", fontSize:14 }}>{title}</Text>
                <Text style={{ color: C.muted, fontSize:11 }}>{sub}</Text>
                <View style={{ flexDirection:"row", gap:6, marginTop:4 }}>
                  {steps.map(s=>(
                    <Text key={s.id} style={{ fontSize:12 }}>{s.icon}</Text>
                  ))}
                </View>
              </View>
              {todayData[type]
                ? <Text style={{ color:"#4ade80", fontSize:11, fontWeight:"700" }}>Done ✓</Text>
                : <TouchableOpacity onPress={()=>setSession(type)}
                    style={[styles.startBtn, { backgroundColor:color }]}>
                    <Text style={styles.startBtnTxt}>Start →</Text>
                  </TouchableOpacity>
              }
            </View>
          ))}

          {nextReward && (
            <View style={[styles.nextReward, { backgroundColor: C.card, borderColor:"rgba(255,215,0,0.15)" }]}>
              <Text style={{ fontSize:26 }}>{nextReward.icon}</Text>
              <View>
                <Text style={{ color:"#FFD700", fontSize:10, fontWeight:"700" }}>NEXT · {nextReward.days} DAYS</Text>
                <Text style={{ color: C.text, fontWeight:"600", fontSize:13 }}>{nextReward.title}</Text>
                <Text style={{ color: C.muted, fontSize:11 }}>{nextReward.days-streak} days to go</Text>
              </View>
            </View>
          )}
          <Text style={{ color: C.veryMuted, fontSize:11, textAlign:"center", marginTop:14 }}>
            Total sessions: {data.totalSessions||0}
          </Text>
        </>}

        {/* ── PROGRESS ── */}
        {screen==="progress" && <>
          <Text style={[styles.sectionLabel, { color: C.veryMuted }]}>YOUR JOURNEY</Text>
          <View style={{ flexDirection:"row", gap:8, marginBottom:18 }}>
            {[["🔥 Streak",`${streak}d`],["⭐ Best",`${data.longestStreak||0}d`],["📿 Total",String(data.totalSessions||0)]].map(([l,v])=>(
              <View key={l} style={[styles.statBox, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={{ color: C.text, fontWeight:"800", fontSize:18 }}>{v}</Text>
                <Text style={{ color: C.muted, fontSize:10, marginTop:2 }}>{l}</Text>
              </View>
            ))}
          </View>

          {/* Level card */}
          <View style={[styles.levelCard, { backgroundColor: C.card, borderColor:"rgba(139,92,246,0.2)", marginBottom:18 }]}>
            <Text style={{ color:"#8B5CF6", fontSize:13, fontWeight:"800" }}>Level {level.level} — {level.name}</Text>
            <Text style={{ color: C.sub, fontSize:12, marginTop:2 }}>{level.label}</Text>
            {level.level < 3 && (
              <Text style={{ color: C.muted, fontSize:11, marginTop:4 }}>
                Level {level.level+1} unlocks at {LEVELS[level.level].minDays} days
              </Text>
            )}
          </View>

          <Text style={[styles.sectionLabel, { color: C.veryMuted }]}>LAST 30 DAYS</Text>
          <View style={styles.calGrid}>
            {Array.from({length:30},(_,i)=>{
              const d=new Date(); d.setDate(d.getDate()-(29-i));
              const k=d.toISOString().split("T")[0];
              const h=data.history[k]||{};
              const done=h.morning&&h.night?2:h.morning||h.night?1:0;
              return (
                <View key={k} style={[styles.calDay, {
                  backgroundColor: done===2?"#4ade80":done===1?"#F97316": dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.05)"
                }]}>
                  <Text style={{ fontSize:9, color:done?"#000": C.veryMuted, fontWeight:"600" }}>{d.getDate()}</Text>
                </View>
              );
            })}
          </View>

          <View style={{ flexDirection:"row", gap:10, marginTop:4 }}>
            {[["🌅 Morning","morning","#F97316"],["🌙 Night","night","#6366F1"]].map(([label,type,color])=>{
              const done=Object.values(data.history).filter(h=>h[type]).length;
              const total=Math.max(1,Object.keys(data.history).length);
              const pct=Math.round((done/total)*100);
              return (
                <View key={type} style={[styles.compBox, { backgroundColor: C.card, borderColor: C.border }]}>
                  <Text style={{ color: C.sub, fontSize:12 }}>{label}</Text>
                  <Text style={{ color: C.text, fontWeight:"800", fontSize:20 }}>{pct}%</Text>
                  <View style={{ backgroundColor: dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.07)", borderRadius:4, height:5, marginTop:7 }}>
                    <View style={{ width:`${pct}%`, backgroundColor:color, height:"100%", borderRadius:4 }}/>
                  </View>
                  <Text style={{ color: C.muted, fontSize:10, marginTop:3 }}>{done} sessions</Text>
                </View>
              );
            })}
          </View>
        </>}

        {/* ── REWARDS ── */}
        {screen==="rewards" && <>
          <Text style={[styles.sectionLabel, { color: C.veryMuted }]}>ACHIEVEMENTS</Text>
          <Text style={{ color: C.muted, fontSize:12, marginBottom:14 }}>
            {REWARDS.filter(r=>streak>=r.days).length} of {REWARDS.length} unlocked
          </Text>
          {REWARDS.map(r=>{
            const u=streak>=r.days;
            return (
              <View key={r.days} style={[styles.rewardRow, {
                borderColor: u?"#FFD70030": C.border,
                backgroundColor: u?(dark?"rgba(255,215,0,0.03)":"rgba(255,215,0,0.05)"): C.card,
                opacity: u?1:0.35,
              }]}>
                <Text style={{ fontSize:26 }}>{u?r.icon:"🔒"}</Text>
                <View style={{ flex:1 }}>
                  <Text style={{ color:u?"#FFD700": C.muted, fontWeight:"700", fontSize:13 }}>{r.title}</Text>
                  <Text style={{ color: C.muted, fontSize:11 }}>{u?r.desc:`${r.days} day streak`}</Text>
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
  root:          { flex:1 },
  header:        { flexDirection:"row", justifyContent:"space-between", alignItems:"center", padding:14, paddingTop:48, borderBottomWidth:1 },
  headerTitle:   { fontSize:24, fontWeight:"800", letterSpacing:-0.5 },
  iconBtn:       { alignItems:"center", gap:1, borderWidth:1, borderRadius:10, padding:7, minWidth:38 },
  streakBadge:   { flexDirection:"row", alignItems:"center", gap:6, borderRadius:11, padding:7 },
  nav:           { flexDirection:"row", borderBottomWidth:1 },
  navBtn:        { flex:1, alignItems:"center", paddingVertical:10 },
  navDot:        { height:2, width:20, backgroundColor:"#8B5CF6", borderRadius:2, marginTop:3 },
  content:       { padding:14, paddingBottom:50 },
  sectionLabel:  { fontSize:10, letterSpacing:1.5, fontWeight:"700", marginBottom:8, marginTop:4 },
  levelCard:     { borderWidth:1, borderRadius:14, padding:14, marginBottom:12 },
  gitaCard:      { borderWidth:1, borderRadius:16, padding:16, marginBottom:18 },
  sessionCard:   { flexDirection:"row", alignItems:"center", gap:12, borderWidth:1, borderRadius:17, padding:14, marginBottom:9 },
  sessionIcon:   { width:46, height:46, borderRadius:12, alignItems:"center", justifyContent:"center" },
  startBtn:      { borderRadius:10, paddingVertical:8, paddingHorizontal:14 },
  startBtnTxt:   { color:"#fff", fontWeight:"700", fontSize:12 },
  nextReward:    { flexDirection:"row", alignItems:"center", gap:12, borderWidth:1, borderRadius:14, padding:12, marginTop:6 },
  statBox:       { flex:1, borderWidth:1, borderRadius:13, padding:12, alignItems:"center" },
  calGrid:       { flexDirection:"row", flexWrap:"wrap", gap:4, marginBottom:8 },
  calDay:        { width:(SW-28-24)/7, aspectRatio:1, borderRadius:6, alignItems:"center", justifyContent:"center" },
  compBox:       { flex:1, borderWidth:1, borderRadius:13, padding:13 },
  rewardRow:     { flexDirection:"row", alignItems:"center", gap:11, borderWidth:1, borderRadius:13, padding:12, marginBottom:7 },
  rewardOverlay: { position:"absolute", top:0, left:0, right:0, bottom:0, backgroundColor:"rgba(0,0,0,0.88)", alignItems:"center", justifyContent:"center", zIndex:100, padding:24 },
  rewardPop:     { borderWidth:2, borderColor:"#FFD700", borderRadius:20, padding:28, alignItems:"center", maxWidth:300, width:"100%" },
});

const ss = {
  overlay:   { position:"absolute", top:0, left:0, right:0, bottom:0, justifyContent:"center", alignItems:"center", zIndex:50, padding:10 },
  card:      { borderWidth:1, borderColor:"rgba(255,255,255,0.07)", borderRadius:22, padding:22, width:"100%", maxWidth:390, alignItems:"center", position:"relative" },
  closeBtn:  { position:"absolute", top:12, right:12, backgroundColor:"rgba(255,255,255,0.06)", borderRadius:7, width:28, height:28, alignItems:"center", justifyContent:"center" },
  bigBtn:    { width:"100%", padding:14, borderRadius:13, backgroundColor:"#8B5CF6", alignItems:"center" },
  bigBtnTxt: { color:"#fff", fontSize:14, fontWeight:"800" },
};
