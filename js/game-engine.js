import { PLAYER_DATA, syncPlayerData } from "./player-store.js";
import { pushMatchState, leaveRoom } from "./network-match.js";
import { SFX } from "./sound.js";

export const ALL_CHARACTERS = [
  { id: "sophie_autumn", name: '"โซฟี" นักท่องฤดูใบไม้ร่วง', cat: "ตำนาน", cost: 7, icon: "👒", skillName: "สร้างแลนด์มาร์คด่วน", skillDesc: "สร้างบ้านทันทีบนช่องปัจจุบัน", desc: "ค่าเช่าแลนด์มาร์ค +28% | สร้างบ้านทันที" },
  { id: "sophie", name: "โซฟี ราชินีแลนด์มาร์ค", cat: "มาร์เบิล", cost: 6, icon: "👸", skillName: "โบนัสเมืองหลวง", skillDesc: "รับเงินสดทันที +$600", desc: "ค่าเช่าเมืองเรา +20% | เงินเดือน +300" },
  { id: "rona", name: "โรน่า สปีดรันเนอร์", cat: "เคลื่อนย้าย", cost: 5, icon: "⚡", skillName: "บูสต์สปีด +2", skillDesc: "พุ่งไปข้างหน้าทันที 2 ช่อง", desc: "ลดค่าผ่านทาง -15% | พุ่ง +2 ช่อง" },
  { id: "estelle", name: "เอสเทล ดาราจักร", cat: "ป้องกัน", cost: 5, icon: "🔮", skillName: "โล่ดาราจักร", skillDesc: "กางโล่กันค่าผ่านทาง 1 ครั้ง", desc: "ลดราคาซื้อต่อ -25% | กางโล่ป้องกัน" },
  { id: "cypher", name: "ไซเฟอร์ แฮกเกอร์", cat: "ยับยั้ง", cost: 6, icon: "🕶️", skillName: "ช็อตดับไฟ", skillDesc: "ตัดค่าเช่าคู่แข่งเป็น 0 ในตานี้", desc: "ช็อตดับไฟเมืองคู่แข่ง 1 ตา" },
  { id: "leo", name: "ลีโอ เจ้าสัวอสังหาฯ", cat: "มาร์เบิล", cost: 4, icon: "🦁", skillName: "ทุนอสังหาฯ", skillDesc: "รับเงินทุนสร้างเมือง +$450", desc: "ลดค่าก่อสร้าง -15%" },
  { id: "mina", name: "มินะ ภูตน้ำแข็ง", cat: "ยับยั้ง", cost: 4, icon: "❄️", skillName: "แช่แข็ง", skillDesc: "หยุดคู่แข่งไม่ให้เดิน 1 เทิร์น", desc: "แช่แข็งคู่แข่ง 1 เทิร์น" },
  { id: "kai", name: "ไค นักเจรจา", cat: "มาร์เบิล", cost: 3, icon: "🎲", skillName: "เจรจาต่อรอง", skillDesc: "รับเงินโบนัส +$350", desc: "โบนัสเงินเดือน START +250" },
  { id: "luna", name: "ลูน่า นางฟ้าคุ้มครอง", cat: "ป้องกัน", cost: 4, icon: "🪽", skillName: "ปีกนางฟ้า", skillDesc: "กางโล่ป้องกันค่าผ่านทางทันที", desc: "กางโล่ป้องกันค่าผ่านทาง" },
  { id: "valkyrie", name: "วัลคีเรีย ปีกแสง", cat: "เคลื่อนย้าย", cost: 5, icon: "⚔️", skillName: "บุกยึดสายฟ้า", skillDesc: "พุ่งไปข้างหน้า 3 ช่อง", desc: "ลดราคาซื้อต่อ -15%" },
  { id: "dragon_knight", name: "อัศวินมังกรเพลิง", cat: "มาร์เบิล", cost: 5, icon: "🐉", skillName: "คำรามมังกร", skillDesc: "รับโบนัส +$500", desc: "เพิ่มค่าเช่าสีเดียวกัน +18%" },
  { id: "cyber_queen", name: "ควีนไซเบอร์", cat: "เคลื่อนย้าย", cost: 5, icon: "💠", skillName: "วาร์ปแท็กซี่", skillDesc: "วาร์ปไปช่องแท็กซี่ทันที", desc: "แท็กซี่พุ่ง +6 ช่อง" },
  { id: "aria", name: "อาเรีย นักดนตรี", cat: "ป้องกัน", cost: 3, icon: "🎵", skillName: "ท่วงทำนอง", skillDesc: "กางโล่ป้องกัน 1 ครั้ง", desc: "การ์ดดวงรับเงิน +$250" },
  { id: "rex", name: "เร็กซ์ ผู้พิทักษ์", cat: "ป้องกัน", cost: 4, icon: "🛡️", skillName: "ปราการเหล็ก", skillDesc: "กางโล่ป้องกัน 1 ครั้ง", desc: "ลดค่าผ่านทาง -12%" },
  { id: "nova", name: "โนวา ดาวตก", cat: "ยับยั้ง", cost: 4, icon: "☄️", skillName: "แรงดึงดูด", skillDesc: "ดึงคู่แข่งถอยหลัง 2 ช่อง", desc: "ดึงคู่แข่งถอยหลัง 2 ช่อง" },
  { id: "zero", name: "ซีโร่ เงาปริศนา", cat: "เคลื่อนย้าย", cost: 3, icon: "🎭", skillName: "สลับเงา", skillDesc: "รับเงินทุน +$400", desc: "เริ่มเกมรับทุน +$400" }
];

export const BOARD_TILES = Array.from({ length: 32 }, (_, i) => {
  if (i === 0) return { idx: 0, name: "START", type: "start", price: 0 };
  if (i === 8) return { idx: 8, name: "เกาะร้าง", type: "jail", price: 0 };
  if (i === 16) return { idx: 16, name: "โอลิมปิก", type: "festival", price: 0 };
  if (i === 24) return { idx: 24, name: "แท็กซี่ด่วน", type: "taxi", price: 0 };
  if (i % 4 === 2) return { idx: i, name: "การ์ดดวง", type: "chance", price: 0 };

  const districts = [
    { name: "บรู๊คลิน", group: 1, base: 180 }, { name: "ควีนส์", group: 1, base: 200 },
    { name: "วอลล์สตรีท", group: 2, base: 240 }, { name: "โซโห", group: 2, base: 260 },
    { name: "ไทม์สแควร์", group: 3, base: 300 }, { name: "บรอดเวย์", group: 3, base: 320 },
    { name: "เซ็นทรัลพาร์ค", group: 4, base: 360 }, { name: "ฟิฟธ์อเวนิว", group: 4, base: 380 },
    { name: "เอ็มไพร์สเตท", group: 5, base: 420 }, { name: "แมนฮัตตัน", group: 5, base: 460 },
    { name: "ลิเบอร์ตี้", group: 6, base: 500 }, { name: "เมตา ทาวเวอร์", group: 6, base: 550 }
  ];
  const d = districts[i % districts.length];
  return { idx: i, name: d.name, type: "city", group: d.group, price: d.base };
});

// 4 Board Sides for Line Victory
const BOARD_LINES = [
  [1, 3, 4, 5, 7],
  [9, 11, 12, 13, 15],
  [17, 19, 20, 21, 23],
  [25, 27, 28, 29, 31]
];

export class MatchController {
  constructor(callbacks) {
    this.cb = callbacks; // { onRender, onToast, onSkillFX, onVictoryLine, onGameOver, onTimerTick }
    this.mode = "offline";
    this.myRole = "p1";
    this.turn = "p1";
    this.turnTimer = 25;
    this.timerInterval = null;
    this.isAnimating = false;
    this.props = {};
    this.players = {};
    this.diceCards = [];
    this.skillCards = [];
  }

  startOfflineMatch(costCap, firstTurnRole = "p1") {
    this.stopTimer();
    this.mode = "offline";
    this.myRole = "p1";
    this.turn = firstTurnRole;
    this.props = {};

    const p1Bonus = PLAYER_DATA.deck.includes("zero") ? 400 : 0;
    this.players = {
      p1: {
        name: PLAYER_DATA.name,
        deck: PLAYER_DATA.deck,
        pos: 0,
        money: 2000 + p1Bonus,
        shield: PLAYER_DATA.deck.includes("estelle"),
        frozen: false,
        blackout: false
      },
      p2: {
        name: `Bot CEO (COST ${costCap})`,
        deck: ["rona", "leo", "kai", "mina"],
        pos: 0,
        money: 2000,
        shield: false,
        frozen: false,
        blackout: false
      }
    };

    this.buildSkillCards(PLAYER_DATA.deck);
    this.dealHand();
    this.startTurnTimer();
    this.cb.onToast(`เริ่มเกม! ${this.turn === "p1" ? "คุณได้เดินก่อน (1st)" : "คู่ต่อสู้เดินก่อน (1st)"}`);
    this.cb.onRender(this);

    if (this.turn === "p2") {
      setTimeout(() => this.runBotTurn(), 950);
    }
  }

  syncOnlineRoom(roomData, role) {
    this.mode = "online";
    this.myRole = role;
    this.turn = roomData.turn;
    this.players = roomData.players;
    this.props = roomData.boardProps || {};
    if (!this.diceCards.length) {
      this.buildSkillCards(PLAYER_DATA.deck);
      this.dealHand();
    }
    this.startTurnTimer();
    this.cb.onRender(this);

    if (roomData.winner) {
      this.finishGame(roomData.winner, roomData.winReason || "ชนะการแข่งขัน!");
    }
  }

  buildSkillCards(deckIds) {
    this.skillCards = deckIds.map((cid) => {
      const ch = ALL_CHARACTERS.find((c) => c.id === cid) || ALL_CHARACTERS[0];
      return {
        charId: ch.id,
        icon: ch.icon,
        name: ch.skillName,
        desc: ch.skillDesc,
        used: false
      };
    });
  }

  dealHand() {
    const types = [
      { label: "เดิน 2", steps: 2, jump: false },
      { label: "เดิน 3", steps: 3, jump: false },
      { label: "เดิน 4", steps: 4, jump: false },
      { label: "เดิน 5", steps: 5, jump: false },
      { label: "JUMP 4", steps: 4, jump: true },
      { label: "JUMP 6", steps: 6, jump: true }
    ];
    this.diceCards = Array.from({ length: 3 }, () => types[Math.floor(Math.random() * types.length)]);
  }

  async playSkillCard(idx) {
    if (this.turn !== this.myRole || this.isAnimating) return;
    const sk = this.skillCards[idx];
    if (!sk || sk.used) return;

    sk.used = true;
    SFX.skill();
    const me = this.players[this.myRole];
    const opp = this.players[this.myRole === "p1" ? "p2" : "p1"];

    if (sk.charId === "mina") {
      opp.frozen = true;
      this.cb.onSkillFX(opp.pos, 0x38bdf8);
      this.cb.onToast(`❄️ ${sk.name}: แช่แข็ง ${opp.name} 1 เทิร์น!`);
    } else if (sk.charId === "cypher") {
      opp.blackout = true;
      this.cb.onSkillFX(opp.pos, 0xa855f7);
      this.cb.onToast(`🕶️ ${sk.name}: ตัดไฟเมืองคู่แข่งทั้งหมดในตานี้!`);
    } else if (sk.charId === "nova") {
      opp.pos = (opp.pos - 2 + 32) % 32;
      this.cb.onSkillFX(opp.pos, 0xf97316);
      this.cb.onToast(`☄️ ${sk.name}: ดึง ${opp.name} ถอยหลัง 2 ช่อง!`);
    } else if (sk.charId === "rona" || sk.charId === "valkyrie") {
      const hop = sk.charId === "valkyrie" ? 3 : 2;
      me.pos = (me.pos + hop) % 32;
      this.cb.onSkillFX(me.pos, 0xfacc15);
      this.cb.onToast(`⚡ ${sk.name}: พุ่งไปข้างหน้า +${hop} ช่อง!`);
    } else if (sk.charId === "cyber_queen") {
      me.pos = 24;
      this.cb.onSkillFX(24, 0x38bdf8);
      this.cb.onToast(`💠 ${sk.name}: วาร์ปไปจุดแท็กซี่ด่วน!`);
    } else if (sk.charId === "sophie_autumn") {
      const tile = BOARD_TILES[me.pos];
      if (tile.type === "city" && !this.props[tile.idx]) {
        this.props[tile.idx] = { owner: this.myRole, level: 2 };
        SFX.build();
        this.cb.onSkillFX(me.pos, 0xfacc15);
        this.cb.onToast(`👒 ${sk.name}: สร้างบ้านฟรีที่ ${tile.name}!`);
      } else {
        me.money += 500;
        this.cb.onToast(`👒 ${sk.name}: รับโบนัสท่องเที่ยว +$500!`);
      }
    } else if (["estelle", "luna", "aria", "rex"].includes(sk.charId)) {
      me.shield = true;
      this.cb.onSkillFX(me.pos, 0x4ade80);
      this.cb.onToast(`🪽 ${sk.name}: กางโล่ป้องกันค่าผ่านทางเรียบร้อย!`);
    } else {
      me.money += 500;
      this.cb.onSkillFX(me.pos, 0xfacc15);
      this.cb.onToast(`💰 ${sk.name}: รับเงินทุนฉุกเฉิน +$500!`);
    }

    this.cb.onRender(this);
  }

  startTurnTimer() {
    this.stopTimer();
    this.turnTimer = 25;
    this.cb.onTimerTick(this.turnTimer);

    this.timerInterval = setInterval(() => {
      this.turnTimer--;
      this.cb.onTimerTick(Math.max(0, this.turnTimer));
      if (this.turnTimer <= 0) {
        this.stopTimer();
        if (this.turn === this.myRole && !this.isAnimating) {
          this.playDiceCard(0);
        }
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  calcPoints(role) {
    let pts = 0;
    for (const p of Object.values(this.props)) {
      if (p.owner === role) pts += p.level === 4 ? 4 : p.level;
    }
    return pts;
  }

  checkVictory(role) {
    const oppRole = role === "p1" ? "p2" : "p1";

    // 1. Bankrupt Victory
    if (this.players[oppRole].money < 0) {
      return { reason: `BANKRUPT! ${this.players[oppRole].name} ล้มละลาย!`, line: null };
    }

    // 2. Line Victory (Own all 5 cities on any side of the board)
    for (const line of BOARD_LINES) {
      if (line.every((idx) => this.props[idx]?.owner === role)) {
        return { reason: "LINE VICTORY! ครองเมืองครบทั้งแถว!", line };
      }
    }

    // 3. Color Victory (3 Color Sets)
    const ownedGroups = new Set();
    const groupCounts = {};
    for (const [idxStr, p] of Object.entries(this.props)) {
      if (p.owner === role) {
        const tile = BOARD_TILES[Number(idxStr)];
        if (tile?.group) {
          groupCounts[tile.group] = (groupCounts[tile.group] || 0) + 1;
          if (groupCounts[tile.group] >= 2) ownedGroups.add(tile.group);
        }
      }
    }
    if (ownedGroups.size >= 3) {
      return { reason: "COLOR VICTORY! ครองครบ 3 สี!", line: null };
    }

    // 4. 18-Point GOAL
    if (this.calcPoints(role) >= 18) {
      return { reason: "GOAL VICTORY! สะสมครบ 18 แต้ม!", line: null };
    }

    return null;
  }

  async playDiceCard(cardIndex) {
    if (this.isAnimating || this.turn !== this.myRole) return;
    const card = this.diceCards[cardIndex];
    if (!card) return;

    this.isAnimating = true;
    this.stopTimer();

    const actor = this.players[this.myRole];
    const oppRole = this.myRole === "p1" ? "p2" : "p1";

    if (actor.frozen) {
      actor.frozen = false;
      this.cb.onToast(`❄️ ${actor.name} ติดสถานะแช่แข็ง ข้ามเทิร์นนี้!`);
    } else {
      if (card.jump) SFX.jump();
      for (let s = 1; s <= card.steps; s++) {
        actor.pos = (actor.pos + 1) % 32;
        if (!card.jump) SFX.step();
        if (actor.pos === 0) {
          let salary = 500 + (actor.deck.includes("sophie") ? 300 : 0) + (actor.deck.includes("kai") ? 250 : 0);
          actor.money += salary;
          this.cb.onToast(`💰 ผ่านจุด START รับเงินเดือน +$${salary}`);
        }
        this.cb.onRender(this, card.jump && s === card.steps ? this.myRole : null);
        await new Promise((r) => setTimeout(r, card.jump ? 85 : 120));
      }

      const pool = [
        { label: "เดิน 2", steps: 2, jump: false },
        { label: "เดิน 3", steps: 3, jump: false },
        { label: "เดิน 5", steps: 5, jump: false },
        { label: "JUMP 4", steps: 4, jump: true },
        { label: "JUMP 6", steps: 6, jump: true }
      ];
      this.diceCards[cardIndex] = pool[Math.floor(Math.random() * pool.length)];
      await this.resolveTile(this.myRole, oppRole);
    }

    const winData = this.checkVictory(this.myRole);
    if (winData) {
      if (winData.line && this.cb.onVictoryLine) this.cb.onVictoryLine(winData.line);
      if (this.mode === "online") {
        await pushMatchState({ players: this.players, boardProps: this.props, winner: this.myRole, winReason: winData.reason });
      }
      this.isAnimating = false;
      setTimeout(() => this.finishGame(this.myRole, winData.reason), 900);
      return;
    }

    this.turn = oppRole;
    this.isAnimating = false;

    if (this.mode === "online") {
      await pushMatchState({ turn: oppRole, turnDeadline: Date.now() + 25000, players: this.players, boardProps: this.props });
    } else {
      this.cb.onRender(this);
      this.startTurnTimer();
      setTimeout(() => this.runBotTurn(), 850);
    }
  }

  async resolveTile(role, oppRole) {
    const actor = this.players[role];
    const opp = this.players[oppRole];
    const tile = BOARD_TILES[actor.pos];
    const existing = this.props[tile.idx];

    if (tile.type === "chance") {
      const bonus = actor.deck.includes("aria") ? 600 : 350;
      actor.money += bonus;
      SFX.build();
      this.cb.onToast(`🎴 การ์ดดวง! รับโบนัส +$${bonus}`);
      return;
    }

    if (tile.type === "taxi") {
      const hop = actor.deck.includes("cyber_queen") ? 6 : 4;
      actor.pos = (actor.pos + hop) % 32;
      SFX.jump();
      this.cb.onToast(`🚕 แท็กซี่ด่วน! พุ่งไปข้างหน้า +${hop} ช่อง`);
      return;
    }

    if (tile.type !== "city") return;

    if (!existing) {
      const cost = Math.round(tile.price * (actor.deck.includes("leo") ? 0.85 : 1));
      if (actor.money >= cost) {
        actor.money -= cost;
        this.props[tile.idx] = { owner: role, level: 2 };
        SFX.build();
        this.cb.onToast(`🏗️ ${actor.name} สร้างอาคาร 2 หลังที่ ${tile.name}`);
      }
      return;
    }

    if (existing.owner === role) {
      if (existing.level < 4) {
        const upgCost = Math.round(tile.price * 0.8);
        if (actor.money >= upgCost) {
          actor.money -= upgCost;
          existing.level = 4;
          SFX.build();
          this.cb.onToast(`🏰 อัปเกรดแลนด์มาร์คที่ ${tile.name}!`);
        }
      }
      return;
    }

    // Pay Toll
    let toll = tile.price * existing.level;
    if (opp.deck.includes("sophie_autumn")) toll = Math.round(toll * 1.28);
    else if (opp.deck.includes("sophie")) toll = Math.round(toll * 1.2);
    if (actor.deck.includes("rona")) toll = Math.round(toll * 0.85);

    if (opp.blackout) {
      opp.blackout = false;
      this.cb.onToast(`🕶️ เมือง ${tile.name} ถูกช็อตดับไฟ! ไม่เสียค่าผ่านทาง`);
    } else if (actor.shield) {
      actor.shield = false;
      this.cb.onToast(`🛡️ โล่ป้องกันทำงาน! ยกเว้นค่าผ่านทางที่ ${tile.name}`);
    } else {
      actor.money -= toll;
      opp.money += toll;
      this.cb.onToast(`💸 ${actor.name} จ่ายค่าผ่านทาง $${toll} ที่ ${tile.name}`);
    }

    // Buyout if opponent hasn't gone bankrupt yet
    if (actor.money > 0 && existing.level < 4) {
      const buyoutDisc = actor.deck.includes("estelle") ? 0.75 : 1;
      const buyoutCost = Math.round(tile.price * existing.level * 1.3 * buyoutDisc);
      if (actor.money >= buyoutCost + 250) {
        actor.money -= buyoutCost;
        opp.money += buyoutCost;
        this.props[tile.idx] = { owner: role, level: 4 };
        SFX.buyout();
        this.cb.onToast(`🔥 BUYOUT! ${actor.name} ซื้อต่อ ${tile.name} สร้างแลนด์มาร์ค!`);
      }
    }
  }

  async runBotTurn() {
    if (this.mode !== "offline" || this.turn !== "p2") return;
    this.isAnimating = true;
    this.stopTimer();

    const bot = this.players.p2;
    if (bot.frozen) {
      bot.frozen = false;
      this.cb.onToast(`❄️ ${bot.name} ถูกแช่แข็ง ข้ามเทิร์น!`);
    } else {
      const steps = Math.floor(Math.random() * 5) + 2;
      for (let s = 1; s <= steps; s++) {
        bot.pos = (bot.pos + 1) % 32;
        SFX.step();
        if (bot.pos === 0) bot.money += 500;
        this.cb.onRender(this, null);
        await new Promise((r) => setTimeout(r, 110));
      }
      await this.resolveTile("p2", "p1");
    }

    const botWin = this.checkVictory("p2");
    if (botWin) {
      if (botWin.line && this.cb.onVictoryLine) this.cb.onVictoryLine(botWin.line);
      this.isAnimating = false;
      setTimeout(() => this.finishGame("p2", botWin.reason), 900);
      return;
    }

    this.turn = "p1";
    this.isAnimating = false;
    this.cb.onRender(this);
    this.startTurnTimer();
  }

  async finishGame(winnerRole, reason) {
    this.stopTimer();
    const isWin = winnerRole === this.myRole;
    if (isWin) SFX.victory();

    const redGemReward = isWin ? 1000 : 250;
    const goldReward = isWin ? 150000 : 30000;
    const trophyDelta = isWin ? 35 : -15;

    await syncPlayerData({
      redGems: PLAYER_DATA.redGems + redGemReward,
      gold: PLAYER_DATA.gold + goldReward,
      trophies: Math.max(0, PLAYER_DATA.trophies + trophyDelta)
    });

    leaveRoom();
    this.cb.onGameOver({ isWin, reason, redGemReward, goldReward, trophyDelta });
  }
}