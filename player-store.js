import {
  IS_FIREBASE_CONFIGURED, auth, db,
  signInAnonymously, GoogleAuthProvider, signInWithPopup,
  doc, getDoc, setDoc, updateDoc, collection, query, orderBy, limit, getDocs
} from "./firebase-config.js";

const LOCAL_KEY = "metaworld_ceo_profile_v2";

export let CURRENT_USER = null;
export let PLAYER_DATA = {
  name: "CEO_Player",
  level: 41,
  trophies: 1250,
  gold: 4117600,
  blueGems: 101728,
  redGems: 15000,
  summonTickets: 10,
  costCap: 18,
  deck: ["sophie_autumn", "rona", "estelle", "cypher"],
  unlockedChars: ["sophie", "rona", "estelle", "cypher", "leo", "mina", "kai", "luna"],
  boxes: {
    legendary: { remaining: 544, total: 1000, hasMainPrize: true },
    epic: { remaining: 780, total: 1000, hasMainPrize: true },
    standard: { remaining: 920, total: 1000, hasMainPrize: true }
  }
};

function saveLocal() {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(PLAYER_DATA));
}

function loadLocal(fallbackName) {
  const raw = localStorage.getItem(LOCAL_KEY);
  if (raw) {
    try { PLAYER_DATA = { ...PLAYER_DATA, ...JSON.parse(raw) }; } catch {}
  }
  if (fallbackName && fallbackName.trim()) PLAYER_DATA.name = fallbackName.trim();
  saveLocal();
  return PLAYER_DATA;
}

export async function loginAsGuest(customName) {
  if (!IS_FIREBASE_CONFIGURED) {
    CURRENT_USER = { uid: "local_ceo_" + Date.now(), isAnonymous: true };
    return loadLocal(customName);
  }
  const cred = await signInAnonymously(auth);
  CURRENT_USER = cred.user;
  return await loadOrCreateCloudProfile(CURRENT_USER.uid, customName);
}

export async function loginWithGoogle() {
  if (!IS_FIREBASE_CONFIGURED) {
    return loginAsGuest("CEO_Google");
  }
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  CURRENT_USER = cred.user;
  return await loadOrCreateCloudProfile(CURRENT_USER.uid, cred.user.displayName || "MetaCEO");
}

async function loadOrCreateCloudProfile(uid, fallbackName) {
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    PLAYER_DATA = { ...PLAYER_DATA, ...snap.data() };
    if (fallbackName && fallbackName !== "CEO_Player") {
      PLAYER_DATA.name = fallbackName;
      await updateDoc(userRef, { name: fallbackName });
    }
  } else {
    PLAYER_DATA.name = fallbackName || `CEO_${uid.slice(0, 4)}`;
    await setDoc(userRef, PLAYER_DATA);
  }
  saveLocal();
  return PLAYER_DATA;
}

export async function syncPlayerData(partialUpdates) {
  Object.assign(PLAYER_DATA, partialUpdates);
  saveLocal();
  if (!IS_FIREBASE_CONFIGURED || !CURRENT_USER) return;
  const userRef = doc(db, "users", CURRENT_USER.uid);
  await updateDoc(userRef, partialUpdates);
}

export async function fetchLiveLeaderboard() {
  const bots = [
    { name: "👑 กาย หงิด (CEO)", trophies: 2890, level: 55 },
    { name: "🍂 โซฟี_นักเดินทาง", trophies: 2540, level: 49 },
    { name: "⚡ NeonStriker", trophies: 2210, level: 44 },
    { name: "🔮 StarWeaver", trophies: 1980, level: 40 },
    { name: "💎 MetaTycoon", trophies: 1640, level: 36 }
  ];

  if (!IS_FIREBASE_CONFIGURED) {
    return [...bots, { name: `${PLAYER_DATA.name} (คุณ)`, trophies: PLAYER_DATA.trophies, level: PLAYER_DATA.level, isMe: true }]
      .sort((a, b) => b.trophies - a.trophies);
  }

  const q = query(collection(db, "users"), orderBy("trophies", "desc"), limit(50));
  const snap = await getDocs(q);
  const list = [];
  snap.forEach((d) => {
    const data = d.data();
    list.push({
      name: d.id === CURRENT_USER?.uid ? `${data.name} (คุณ)` : data.name,
      trophies: data.trophies || 1000,
      level: data.level || 1,
      isMe: d.id === CURRENT_USER?.uid
    });
  });
  return list.length ? list : bots;
}