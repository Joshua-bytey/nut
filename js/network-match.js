import {
  IS_FIREBASE_CONFIGURED, rtdb,
  ref, set, get, update, onValue, off, remove, onDisconnect, serverTimestamp
} from "./firebase-config.js";
import { CURRENT_USER, PLAYER_DATA } from "./player-store.js";

let activeRoomRef = null;
let activeRoomListener = null;
let queueRef = null;
let myRole = null;
let currentRoomCode = null;

function generateRoomCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getNetworkSession() {
  return { myRole, currentRoomCode, isOnline: Boolean(activeRoomRef) };
}

export function leaveRoom() {
  if (activeRoomRef && activeRoomListener) {
    off(activeRoomRef, "value", activeRoomListener);
  }
  if (queueRef) {
    remove(queueRef).catch(() => {});
    queueRef = null;
  }
  activeRoomRef = null;
  activeRoomListener = null;
  myRole = null;
  currentRoomCode = null;
}

// 1. Create Private 6-Digit Room
export async function createPrivateRoom(costCap, deckIds, onRoomUpdate) {
  if (!IS_FIREBASE_CONFIGURED) {
    throw new Error("ยังไม่ได้ตั้งค่า Firebase Config (ใช้โหมดจับคู่ Bot แทนได้ทันที)");
  }

  leaveRoom();
  const roomCode = generateRoomCode();
  const roomRef = ref(rtdb, `rooms/${roomCode}`);
  myRole = "p1";
  currentRoomCode = roomCode;

  const initialRoom = {
    status: "waiting",
    costCap,
    createdAt: serverTimestamp(),
    turn: "p1",
    turnDeadline: Date.now() + 25000,
    players: {
      p1: {
        uid: CURRENT_USER.uid,
        name: PLAYER_DATA.name,
        trophies: PLAYER_DATA.trophies,
        pawnSkin: PLAYER_DATA.equippedPawn,
        charSkins: PLAYER_DATA.equippedCharSkins || {},
        deck: deckIds,
        pos: 0,
        money: 2000,
        shield: false,
        frozen: false
      }
    },
    boardProps: {},
    emote: null,
    lastAction: null
  };

  await set(roomRef, initialRoom);
  onDisconnect(roomRef).remove();

  activeRoomRef = roomRef;
  activeRoomListener = onValue(roomRef, (snap) => {
    if (snap.exists()) onRoomUpdate(snap.val(), roomCode, myRole);
  });

  return roomCode;
}

// 2. Join Private 6-Digit Room
export async function joinPrivateRoom(roomCode, deckIds, onRoomUpdate) {
  if (!IS_FIREBASE_CONFIGURED) {
    throw new Error("ยังไม่ได้ตั้งค่า Firebase Config");
  }

  leaveRoom();
  const cleanCode = roomCode.trim();
  const roomRef = ref(rtdb, `rooms/${cleanCode}`);
  const snap = await get(roomRef);

  if (!snap.exists()) throw new Error("ไม่พบรหัสห้องนี้ (Room not found)");
  const roomData = snap.val();
  if (roomData.status !== "waiting" || roomData.players?.p2) {
    throw new Error("ห้องนี้เต็มหรือเริ่มแข่งไปแล้ว");
  }

  myRole = "p2";
  currentRoomCode = cleanCode;

  await update(ref(rtdb, `rooms/${cleanCode}`), {
    status: "playing",
    turnDeadline: Date.now() + 25000,
    "players/p2": {
      uid: CURRENT_USER.uid,
      name: PLAYER_DATA.name,
      trophies: PLAYER_DATA.trophies,
      pawnSkin: PLAYER_DATA.equippedPawn,
      charSkins: PLAYER_DATA.equippedCharSkins || {},
      deck: deckIds,
      pos: 0,
      money: 2000,
      shield: false,
      frozen: false
    }
  });

  activeRoomRef = roomRef;
  activeRoomListener = onValue(roomRef, (s) => {
    if (s.exists()) onRoomUpdate(s.val(), cleanCode, myRole);
  });

  return cleanCode;
}

// 3. Public Quick Match Queue (Falls back to Bot after 6s if no human is waiting)
export async function joinPublicQueue(costCap, deckIds, onRoomUpdate, onFallbackBot) {
  if (!IS_FIREBASE_CONFIGURED) {
    setTimeout(() => onFallbackBot(), 2200);
    return;
  }

  leaveRoom();
  const bracketRef = ref(rtdb, `queue/cost_${costCap}`);
  const snap = await get(bracketRef);

  let matchedOpponent = null;
  if (snap.exists()) {
    const entries = snap.val();
    for (const [uid, info] of Object.entries(entries)) {
      if (uid !== CURRENT_USER.uid && info.roomCode) {
        matchedOpponent = { uid, ...info };
        break;
      }
    }
  }

  if (matchedOpponent) {
    await remove(ref(rtdb, `queue/cost_${costCap}/${matchedOpponent.uid}`));
    await joinPrivateRoom(matchedOpponent.roomCode, deckIds, onRoomUpdate);
    return;
  }

  // No one waiting yet -> Create a room and advertise in queue
  const roomCode = await createPrivateRoom(costCap, deckIds, (roomState, code, role) => {
    if (roomState.status === "playing" && queueRef) {
      remove(queueRef).catch(() => {});
      queueRef = null;
    }
    onRoomUpdate(roomState, code, role);
  });

  queueRef = ref(rtdb, `queue/cost_${costCap}/${CURRENT_USER.uid}`);
  await set(queueRef, {
    uid: CURRENT_USER.uid,
    name: PLAYER_DATA.name,
    roomCode,
    joinedAt: serverTimestamp()
  });
  onDisconnect(queueRef).remove();

  // Auto-match with Smart Bot if no human joins within 7 seconds
  setTimeout(() => {
    if (queueRef && myRole === "p1") {
      leaveRoom();
      onFallbackBot();
    }
  }, 7000);
}

// 4. Push Turn State & Emotes to Firebase
export async function pushMatchState(updates) {
  if (!activeRoomRef) return;
  await update(activeRoomRef, updates);
}

export async function sendMatchEmote(sticker) {
  if (!activeRoomRef || !myRole) return;
  await update(activeRoomRef, {
    emote: { sender: myRole, sticker, ts: Date.now() }
  });
}