import { PLAYER_DATA, syncPlayerData } from "./player-store.js";

export const BOX_BANNERS = {
  legendary: {
    key: "legendary",
    tabTitle: "รับตัวละครระดับตำนาน",
    timerText: "เหลือเวลา 19 วัน 8 ชั่วโมง",
    thumbIcon: "👒",
    rarityTag: "ตำนาน",
    quote: "ออกไปท่องเที่ยวตามสถานที่ต่างๆ ที่อยากไปกันเถอะ☆",
    charName: '"โซฟี" นักท่องฤดูใบไม้ร่วง',
    charId: "sophie_autumn",
    artIcon: "👒🐕",
    cost1: 500,
    cost10: 5000,
    skillSummary: "สกิลติดตัว: เพิ่มค่าเช่าแลนด์มาร์ค +28% และเมื่อผ่านจุด START สร้างอาคารฟรีทันที 1 หลัง (COST 7)",
    rates: [
      { tier: "ตำนาน (Legendary)", name: '"โซฟี" นักท่องฤดูใบไม้ร่วง', countInBox: 1, rate: "0.18%" },
      { tier: "มหากาพย์ (Epic)", name: "ตัวละครมหากาพย์สุ่ม (4★)", countInBox: 24, rate: "4.41%" },
      { tier: "หายาก (Rare)", name: "การ์ดตัวละครหายาก (3★)", countInBox: 120, rate: "22.06%" },
      { tier: "ทั่วไป (Normal)", name: "เหรียญทอง & ชิ้นส่วนอัปเกรด", countInBox: 399, rate: "73.35%" }
    ],
    mainPrize: { id: "sophie_autumn", name: '"โซฟี" นักท่องฤดูใบไม้ร่วง', rarity: 5, icon: "👒🐕" },
    epicPool: [
      { id: "valkyrie", name: "วัลคีเรีย: ปีกแสง", rarity: 4, icon: "🪽" },
      { id: "dragon_knight", name: "อัศวินมังกรเพลิง", rarity: 4, icon: "🐉" },
      { id: "cyber_queen", name: "ควีนไซเบอร์", rarity: 4, icon: "⚡" }
    ]
  },
  epic: {
    key: "epic",
    tabTitle: "รับระดับมหากาพย์",
    timerText: "เหลือเวลา 14 วัน 8 ชั่วโมง",
    thumbIcon: "🔮",
    rarityTag: "มหากาพย์",
    quote: "พลังแห่งดวงดาวจะนำทางสู่ชัยชนะ!",
    charName: '"เอสเทล" จอมเวทดาราจักร',
    charId: "estelle",
    artIcon: "🔮✨",
    cost1: 300,
    cost10: 3000,
    skillSummary: "สกิล: ลดราคาซื้อต่อ (Buyout) -25% และกางโล่ป้องกันค่าผ่านทาง 1 ครั้ง",
    rates: [
      { tier: "มหากาพย์ (Epic)", name: '"เอสเทล" จอมเวทดาราจักร', countInBox: 3, rate: "0.38%" },
      { tier: "หายาก (Rare)", name: "ตัวละครหายาก", countInBox: 180, rate: "23.08%" },
      { tier: "ทั่วไป (Normal)", name: "เหรียญทอง & ตั๋วสุ่ม", countInBox: 597, rate: "76.54%" }
    ],
    mainPrize: { id: "estelle", name: '"เอสเทล" จอมเวทดาราจักร', rarity: 4, icon: "🔮✨" },
    epicPool: [
      { id: "luna", name: "ลูน่า: นางฟ้า", rarity: 4, icon: "🪽" },
      { id: "mina", name: "มินะ: ภูตน้ำแข็ง", rarity: 4, icon: "❄️" }
    ]
  },
  standard: {
    key: "standard",
    tabTitle: "สุ่มทั่วไป",
    timerText: "ตู้ถาวร",
    thumbIcon: "🎲",
    rarityTag: "มาตรฐาน",
    quote: "รวบรวมพันธมิตรสร้างอาณาจักรเมตาเวิลด์!",
    charName: 'ตู้รวมตัวละคร & เหรียญทอง',
    charId: "leo",
    artIcon: "🏙️🎲",
    cost1: 200,
    cost10: 2000,
    skillSummary: "รวมตัวละครสายเศรษฐกิจและการเคลื่อนที่ครบทุกสาย",
    rates: [
      { tier: "ตำนาน (Legendary)", name: "โซฟี (ชุดปกติ)", countInBox: 1, rate: "0.11%" },
      { tier: "มหากาพย์ (Epic)", name: "ลีโอ / ไค / โรน่า", countInBox: 30, rate: "3.26%" },
      { tier: "ทั่วไป (Normal)", name: "เหรียญทอง 50,000+", countInBox: 889, rate: "96.63%" }
    ],
    mainPrize: { id: "sophie", name: "โซฟี: ราชินีแลนด์มาร์ค", rarity: 5, icon: "👸" },
    epicPool: [
      { id: "leo", name: "ลีโอ: เจ้าสัว", rarity: 4, icon: "🦁" },
      { id: "kai", name: "ไค: นักเจรจา", rarity: 4, icon: "🎲" }
    ]
  }
};

export async function summonFromBox(bannerKey, count = 1) {
  const banner = BOX_BANNERS[bannerKey];
  const box = PLAYER_DATA.boxes[bannerKey];

  if (box.remaining < count) {
    throw new Error("ของในกล่องเหลือน้อยกว่าจำนวนที่สุ่ม กรุณากดรีเซ็ตกล่องใหม่!");
  }

  let ticketsUsed = 0;
  if (PLAYER_DATA.summonTickets > 0) {
    ticketsUsed = Math.min(PLAYER_DATA.summonTickets, count);
  }
  const gemCost = (count - ticketsUsed) * banner.cost1;

  if (PLAYER_DATA.redGems < gemCost) {
    throw new Error(`เพชรแดงไม่เพียงพอ! (ต้องการ ${gemCost.toLocaleString()} เพชรแดง)`);
  }

  const unlocked = new Set(PLAYER_DATA.unlockedChars);
  let bonusGold = 0;
  const results = [];

  for (let i = 0; i < count; i++) {
    const rem = box.remaining;
    box.remaining = Math.max(0, rem - 1);

    let pulled;
    let fakeOut = false;

    // Probability scales naturally as the 1000-item box empties!
    const mainChance = box.hasMainPrize ? (1 / Math.max(1, rem)) : 0;
    const roll = Math.random();

    if (box.hasMainPrize && (rem === 1 || roll < Math.max(mainChance, 0.015))) {
      pulled = { ...banner.mainPrize };
      box.hasMainPrize = false;
      unlocked.add(pulled.id);
      fakeOut = true;
    } else if (roll < 0.14) {
      const ep = banner.epicPool[Math.floor(Math.random() * banner.epicPool.length)];
      pulled = { ...ep };
      unlocked.add(pulled.id);
    } else {
      const goldAmt = 25000;
      bonusGold += goldAmt;
      pulled = { id: "gold", name: `เหรียญทอง +${goldAmt.toLocaleString()}`, rarity: 3, icon: "🪙" };
    }

    results.push({ ...pulled, fakeOut });
  }

  await syncPlayerData({
    summonTickets: PLAYER_DATA.summonTickets - ticketsUsed,
    redGems: PLAYER_DATA.redGems - gemCost,
    gold: PLAYER_DATA.gold + bonusGold,
    unlockedChars: Array.from(unlocked),
    boxes: PLAYER_DATA.boxes
  });

  return results;
}

export async function resetBox(bannerKey) {
  PLAYER_DATA.boxes[bannerKey] = { remaining: 1000, total: 1000, hasMainPrize: true };
  await syncPlayerData({ boxes: PLAYER_DATA.boxes });
}