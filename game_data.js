// 布丁狗＆帕恰狗的知識大冒險｜靜態遊戲資料表 (v6.8.0)
// 此檔案由 split_v680.py 自動自 index.html 抽離，請於主程式之前載入。

// ====== 1. ASSETS & HEROES ======
const ASSETS = {
  map1: "./assets/map1.webp?v=3",
  monopolyBoard: "./assets/monopoly_board.webp",
  skin_academy_purin: "./assets/skin_academy_purin.webp",
  skin_academy_pochacco: "./assets/skin_academy_pochacco.webp",
  skin_beach_purin: "./assets/skin_beach_purin.webp",
  skin_beach_pochacco: "./assets/skin_beach_pochacco.webp?v=6.21.1",
  skin_space_purin: "./assets/skin_space_purin.webp",
  skin_space_pochacco: "./assets/skin_space_pochacco.webp",
  skin_yukata_purin: "./assets/skin_yukata_purin.webp",
  skin_yukata_pochacco: "./assets/skin_yukata_pochacco.webp",
  skin_camping_purin: "./assets/skin_camping_purin.webp",
  skin_camping_pochacco: "./assets/skin_camping_pochacco.webp",
  skin_festival_purin: "./assets/skin_festival_purin.webp",
  skin_festival_pochacco: "./assets/skin_festival_pochacco.webp?v=6.22.0",
  skin_academy_cinnamon: "./assets/skin_academy_cinnamon.webp",
  skin_beach_cinnamon: "./assets/skin_beach_cinnamon.webp",
  skin_space_cinnamon: "./assets/skin_space_cinnamon.webp",
  skin_yukata_cinnamon: "./assets/skin_yukata_cinnamon.webp",
  skin_camping_cinnamon: "./assets/skin_camping_cinnamon.webp",
  skin_festival_cinnamon: "./assets/skin_festival_cinnamon.webp",
  honor_furn_dessert: "./assets/honor_furn_dessert.webp",
  honor_art_sports: "./assets/honor_art_sports.webp",
  honor_art_royal: "./assets/honor_art_royal.webp",
  pet_hood_dog: "./assets/pet_hood_dog.webp",
  pet_mint_hamster: "./assets/pet_mint_hamster.webp",
  pet_berry_cat: "./assets/pet_berry_cat.webp",
  pet_star_unicorn: "./assets/pet_star_unicorn.webp",
  pet_pink_hamster: "./assets/images/pets/pet_pink_hamster.webp",
  pet_pink_hamster_portrait: "./assets/images/pets/pet_pink_hamster_portrait.webp",
  pet_pink_hamster_head: "./assets/images/pets/pet_pink_hamster_head.webp",
  pet_lucky_pony: "./assets/images/pets/pet_lucky_pony.webp",
  pet_lucky_pony_portrait: "./assets/images/pets/pet_lucky_pony_portrait.webp",
  pet_dog_portrait: "./assets/images/pets/pet_dog_portrait.webp",
  pet_dog_head: "./assets/images/pets/pet_dog_head.webp",
  pet_hamster_mint_portrait: "./assets/images/pets/pet_hamster_mint_portrait.webp",
  pet_cloud_duck_portrait: "./assets/images/pets/pet_cloud_duck_portrait.webp",
  pet_chinchilla_portrait: "./assets/images/pets/pet_chinchilla_portrait.webp",
  pet_berry_cat_portrait: "./assets/images/pets/pet_berry_cat_portrait.webp",
  pet_star_unicorn_portrait: "./assets/images/pets/pet_star_unicorn_portrait.webp",
  artEyeRest: "./assets/images/art_eye_rest.webp",
  badgePerfect: "./assets/images/badge_perfect.webp",
  badgePass: "./assets/images/badge_pass.webp",
  badgeEncourage: "./assets/images/badge_encourage.webp",
  gachaCapsule: "./assets/images/gacha_capsule.webp",
  gachaRevealNew: "./assets/images/gacha_reveal_new.webp",
  gachaRevealDup: "./assets/images/gacha_reveal_dup.webp",
  iconModalLock: "./assets/images/icon_modal_lock.webp",
  iconModalShield: "./assets/images/icon_modal_shield.webp",
  iconModalCloud: "./assets/images/icon_modal_cloud.webp",
  iconModalTower: "./assets/images/icon_modal_tower.webp",
  iconModalBook: "./assets/images/icon_modal_book.webp",
  iconModalGamepad: "./assets/images/icon_modal_gamepad.webp",
  iconModalMail: "./assets/images/icon_modal_mail.webp",
  iconModalWish: "./assets/images/icon_modal_wish.webp",
  iconModalKey: "./assets/images/icon_modal_key.webp",
  iconModalTicket: "./assets/images/icon_modal_ticket.webp",
  iconModalLeaf: "./assets/images/icon_modal_leaf.webp",
  iconModalTfBlitz: "./assets/images/icon_modal_tf_blitz.webp",
  iconModalPhonicsCards: "./assets/images/icon_modal_phonics_cards.webp",
  iconModalHeadphones: "./assets/images/icon_modal_headphones.webp",
  iconModalWeatherMic: "./assets/images/icon_modal_weather_mic.webp",
  iconModalFoodSearch: "./assets/images/icon_modal_food_search.webp",
  iconModalVocabSearch: "./assets/images/icon_modal_vocab_search.webp",
  iconModalRain: "./assets/images/icon_modal_rain.webp",
  iconModalSignal: "./assets/images/icon_modal_signal.webp",
  iconModalInspect: "./assets/images/icon_modal_inspect.webp",
  iconModalPortal: "./assets/images/icon_modal_portal.webp",
  iconModalPencil: "./assets/images/icon_modal_pencil.webp",
  iconModalAlert: "./assets/images/icon_modal_alert.webp",
  artTeaPartyBanner: "./assets/images/art_tea_party_banner.webp",
  artTeaPartyBannerCin: "./assets/images/art_tea_party_banner_cin.webp",
  artStarWishBanner: "./assets/images/art_star_wish_banner.webp",
  artStarWishBannerCin: "./assets/images/art_star_wish_banner_cin.webp",
  pet_hamster_mint_head: "./assets/images/pets/pet_hamster_mint_head.webp",
  pet_chinchilla: "./assets/pet_chinchilla.webp",
  pet_cloud_duck: "./assets/pet_cloud_duck.webp",
  room_dessert_cafe: "./assets/room_dessert_cafe.webp",
  room_star_balcony: "./assets/room_star_balcony.webp",
  honor_bg_pajama: "./assets/honor_bg_pajama.webp",
  honor_art_concert: "./assets/honor_art_concert.webp",
  map2: "./assets/map2.webp?v=3",
  map3: "./assets/map3.webp?v=3",
  purin: "./assets/purin.webp",
  pochacco: "./assets/pochacco.webp",
  cinnamon: "./assets/cinnamon.webp",
  avatarPurin: "./assets/avatar_purin.webp",
  iconMagicChest: "./assets/icon_magic_chest.webp",
  avatarPochacco: "./assets/avatar_pochacco.webp",
  avatarCinnamon: "./assets/avatar_cinnamon.webp",
  cinnamon_cutscene: "./assets/cinnamon_cutscene.webp",
  slime: "./assets/slime.webp",
  robot: "./assets/robot.webp",
  owl: "./assets/owl.webp",
  nature: "./assets/nature.webp",
  english: "./assets/english.webp",
  dragon: "./assets/dragon.webp",
  purify_spirit: "./assets/purify_spirit.webp",
  tower_guard: "./assets/tower_guard.webp",
  tower_phoenix: "./assets/tower_phoenix.webp",
  tower_phoenix_king: "./assets/tower_phoenix_king.webp",
  tower_phoenix_ultimate: "./assets/tower_phoenix_ultimate.webp",
  mushroom: "./assets/owl.webp",
  boss1: "./assets/dragon.webp",
  boss2: "./assets/owl.webp",
  boss3: "./assets/boss3.webp",
  boss4: "./assets/boss4.webp",
  boss5: "./assets/boss3.webp",
  cottageBg: "./assets/cottage_bg.webp",
  stage_lv10: "./assets/stage_lv10.webp",
  stage_lv20: "./assets/stage_lv20.webp",
  stage_lv30: "./assets/stage_lv30.webp",
  stage_lv40: "./assets/stage_lv40.webp",
  stage_lv50: "./assets/stage_lv50.webp",
  stage_lv60: "./assets/stage_lv60.webp",
  stage_lv70: "./assets/stage_lv70.webp",
  stage_lv80: "./assets/stage_lv80.webp",
  stage_lv90: "./assets/stage_lv90.webp",
  stage_lv100: "./assets/stage_lv100.webp",
  accSofa: "./assets/furn_sofa.webp",
  accBookshelf: "./assets/furn_bookshelf.webp",
  accTable: "./assets/furn_table.webp",
  accCrown: "./assets/acc_crown.webp",
  accWand: "./assets/acc_wand.webp",
  accHatRibbon: "./assets/acc_hat_ribbon.webp",
  accWandLollipop: "./assets/acc_wand_lollipop.webp",
  accBedCloud: "./assets/furn_bed_cloud.webp",
  accPlushPudding: "./assets/furn_plush_pudding.webp",
  accStarRug: "./assets/furn_star_rug.webp",
  accPetBed: "./assets/furn_pet_bed.webp",
  accStudyDesk: "./assets/furn_study_desk.webp",
  accDessertCart: "./assets/furn_dessert_cart.webp",
  accSakuraTable: "./assets/furn_sakura_table.webp",
  accStarTent: "./assets/furn_star_tent.webp",
  accTelescope: "./assets/furn_telescope.webp",
  accMiniPiano: "./assets/furn_mini_piano.webp",
  accFreeStool: "./assets/furn_free_stool.webp",
  accFreeLamp: "./assets/furn_free_lamp.webp",
  accFreeBalloon: "./assets/furn_free_balloon.webp",
  accFreeSnowglobe: "./assets/furn_free_snowglobe.webp",
  accPlantMusicbox: "./assets/furn_plant_musicbox.webp",
  accPurinBeret: "./assets/acc_purin_beret.webp",
  accPurinBow: "./assets/acc_purin_bow.webp",
  accPurinWings: "./assets/acc_purin_wings.webp",
  accPochaccoGoggles: "./assets/acc_pochacco_goggles.webp",
  accPochaccoBowtie: "./assets/acc_pochacco_bowtie.webp",
  accPochaccoWings: "./assets/acc_pochacco_wings.webp",
  accWandPudding: "./assets/acc_wand_pudding.webp",
  accShieldCloud: "./assets/acc_shield_cloud.webp",
  accShieldKnight: "./assets/acc_shield_knight.webp",
  accCinnamonSwordCloud: "./assets/acc_cinnamon_sword_cloud.webp",
  accCinnamonSwordStar: "./assets/acc_cinnamon_sword_star.webp",
  accCinnamonSwordRainbow: "./assets/acc_cinnamon_sword_rainbow.webp",
  accCinnamonHat: "./assets/acc_cinnamon_hat.webp",
  accCinnamonCape: "./assets/acc_cinnamon_cape.webp",
  accCinnamonWings: "./assets/acc_cinnamon_wings.webp",
  accShieldStar: "./assets/acc_shield_star.webp",
  bulletinWood: "./assets/bulletin_wood.webp",
  bulletinCandy: "./assets/bulletin_candy.webp",
  bulletinStar: "./assets/bulletin_star.webp",
  luckySlot: "./assets/lucky_slot_machine.webp"
};


// v6.2.0 Zero-Downtime Local Asset -> Google Drive Automatic Fallback Safety Net
const LOCAL_ASSET_FALLBACK = {"page_bg.webp": "https://drive.google.com/thumbnail?id=1Rj-GbdX6tiMiTmHyh2OqbgvX1HKKAyyc&sz=w1600", "header_bg.webp": "https://drive.google.com/thumbnail?id=1wK5nHP10rtzj4vGRqgCyPBLZfEmK8qWQ&sz=w1600", "map1.webp": "https://drive.google.com/thumbnail?id=1-t3qxq1cApvM8dC-t6j9aGLun9b2XWRf&sz=w1600", "monopoly_board.webp": "https://drive.google.com/thumbnail?id=1PdxcvxvbRTuAwMUz-XrHMHWfJnwBrxe8&sz=w1400", "skin_academy_purin.webp": "https://drive.google.com/thumbnail?id=1pIbyizkYJOdwvLHJdpV7hiT4fRFZ1eeE&sz=w600", "skin_academy_pochacco.webp": "https://drive.google.com/thumbnail?id=1IsMpYKXshEIhdSOoPUiGAM-lrLYv3VWV&sz=w600", "skin_beach_purin.webp": "https://drive.google.com/thumbnail?id=18I2rh0sG24TBKJerhHKmf04Q9oGxorPZ&sz=w600", "skin_beach_pochacco.webp": "https://drive.google.com/thumbnail?id=1I6gwWvxc3RauB5dxHSiNO7u90WySHeot&sz=w600", "skin_space_purin.webp": "https://drive.google.com/thumbnail?id=1Y28OCRNVKOQmgTHV4KuFc8JH5t3LLxqP&sz=w600", "skin_space_pochacco.webp": "https://drive.google.com/thumbnail?id=1xE9xxSBMXhva504sPKXAfSjclSHOOQYA&sz=w600", "skin_yukata_purin.webp": "https://drive.google.com/thumbnail?id=1xC3A_Nzzg8CSFi0gop4QLYl-b9eH3IoO&sz=w600", "skin_yukata_pochacco.webp": "https://drive.google.com/thumbnail?id=1syB7FUaD3yw8gHkQl_LuCuaIzHNRyv8A&sz=w600", "skin_camping_purin.webp": "https://drive.google.com/thumbnail?id=1MguIafUlK8GHZ1tw8uZZSXe-fJu7JUr8&sz=w600", "skin_camping_pochacco.webp": "https://drive.google.com/thumbnail?id=1CYvX0GdPBaMmyM5n2xuviqbfnAPJfjeA&sz=w600", "skin_festival_purin.webp": "https://drive.google.com/thumbnail?id=1czt2dMlZgTZS8mUhEC0Z_ZwvsEAOAgxG&sz=w600", "skin_festival_pochacco.webp": "https://drive.google.com/thumbnail?id=1te1lORxXyRlBc8fy0FqHR1tIpzakcMFK&sz=w600", "honor_furn_dessert.webp": "https://drive.google.com/thumbnail?id=18UJeRQAsZoZ703G71RckNArgb1ENq3Fy&sz=w800", "honor_art_sports.webp": "https://drive.google.com/thumbnail?id=1IDTVnCuKwILSXclLcCauzcGo_yrtiS5x&sz=w1200", "honor_art_royal.webp": "https://drive.google.com/thumbnail?id=1YQN_cn1J20qu_Yc8G0HBUvvC38Yaj0l3&sz=w1200", "room_dessert_cafe.webp": "https://drive.google.com/thumbnail?id=1f2KfXRnnZ3lMqPYEPNpwPXiiW_aEmr1I&sz=w1600", "room_star_balcony.webp": "https://drive.google.com/thumbnail?id=1G0FQzcnoCcnpRGk79Og4Ow53cwgtiABl&sz=w1600", "honor_bg_pajama.webp": "https://drive.google.com/thumbnail?id=1V5tK76NrjcjUU2C7tQTwiAJDEydze5nQ&sz=w1400", "honor_art_concert.webp": "https://drive.google.com/thumbnail?id=1gZ3tg31an0F-wrcmQzvU3pD8wIgu6NsU&sz=w1200", "map2.webp": "https://drive.google.com/thumbnail?id=1fejS5ps5iRZtZH_5tnoKBRlSBNzuVMgA&sz=w1600", "map3.webp": "https://drive.google.com/thumbnail?id=1fejS5ps5iRZtZH_5tnoKBRlSBNzuVMgA&sz=w1600", "boss3.webp": "https://drive.google.com/thumbnail?id=1qwEqrhVIVWyCe8FNltlvPiEnosfSYZVq&sz=w800", "boss4.webp": "https://drive.google.com/thumbnail?id=1W6XkoEkRTvPIIo98wSD49ZLt1lfWAgPK&sz=w800", "cottage_bg.webp": "https://drive.google.com/thumbnail?id=1PT0y1GxyR324BtQVHpvFfBi8brqLOBOS&sz=w1600", "furn_sofa.webp": "https://drive.google.com/thumbnail?id=1kfWQfbVDKkchdhHPJmX1gocqYWLrXwQk&sz=w800", "furn_bookshelf.webp": "https://drive.google.com/thumbnail?id=19kDG1YHrVvR4suOv_VVqF4VG8xB95_vo&sz=w800", "furn_table.webp": "https://drive.google.com/thumbnail?id=176DuwX1jtb3b3NbO5H1qOsZOZnjwDnPU&sz=w800", "acc_crown.webp": "https://drive.google.com/thumbnail?id=1aLMYhhFVsg1tfFjUkd7mW93r1ABvMasR&sz=w800", "acc_wand.webp": "https://drive.google.com/thumbnail?id=1-wQiWSno9JBTmuhQyDgN4TvFedBW2FLN&sz=w800", "acc_hat_ribbon.webp": "https://drive.google.com/thumbnail?id=1A4KLOjt6Y_htd6p24PRZ_xGN3k4GaZlY&sz=w800", "acc_wand_lollipop.webp": "https://drive.google.com/thumbnail?id=1zaTXyVSR8AUDiOxy-W2e2emng-GgGX2o&sz=w800", "furn_bed_cloud.webp": "https://drive.google.com/thumbnail?id=190LrTHQKsWmKmJ9ahzSoMa_I39Leyw_p&sz=w800", "furn_plush_pudding.webp": "https://drive.google.com/thumbnail?id=1VfV3vrMBhNdNVOND-MPWDvt8xUjA2O8w&sz=w800", "furn_plant_musicbox.webp": "https://drive.google.com/thumbnail?id=1z9-RMNnuc3ZQZ7Xibp9PdfIyx-pHH9Ed&sz=w800", "acc_purin_beret.webp": "https://drive.google.com/thumbnail?id=1LBn-LkZzrGEkkZ5kDonn5KOhuJjUSxRV&sz=w800", "acc_purin_bow.webp": "https://drive.google.com/thumbnail?id=1dnuBOPgvFwHbDt0f_xOxpaWqQ5wycSt6&sz=w800", "acc_purin_wings.webp": "https://drive.google.com/thumbnail?id=1DWi8Lh1TDwH5i0_dkkCRuHBkcvcJQv0Z&sz=w800", "acc_pochacco_goggles.webp": "https://drive.google.com/thumbnail?id=1DPx-p_cg-vjklyMkZCclSIzM2NDU0ASs&sz=w800", "acc_pochacco_bowtie.webp": "https://drive.google.com/thumbnail?id=1tVhqItg2qUSynkX3Qknu9SwKBndmQgLD&sz=w800", "acc_pochacco_wings.webp": "https://drive.google.com/thumbnail?id=1msGPcEffL5NY6RZVZdc1kdj3i4LWEWID&sz=w800", "acc_wand_pudding.webp": "https://drive.google.com/thumbnail?id=1i2VNsKrAwMF_QUkJDR14zmpW8Kv8EXQG&sz=w800", "acc_shield_cloud.webp": "https://drive.google.com/thumbnail?id=108eTQxc3toiNlNmtyK9OIqmjPGHKhHww&sz=w800", "acc_shield_knight.webp": "https://drive.google.com/thumbnail?id=1ZzcgCi9Q2DTQNTJATxy31t4Femg--efA&sz=w800", "acc_shield_star.webp": "https://drive.google.com/thumbnail?id=1tIsQdjcxMDlinqjMwGY7k2IQ0unlgvu3&sz=w800", "art1.webp": "https://drive.google.com/thumbnail?id=1jsmNEglhhPLIDOWSkJ_azoPzz9NdX9lx&sz=w1200", "art2.webp": "https://drive.google.com/thumbnail?id=1gaszL7ftMK3o5SZYcFfxf6jUEOHFY8ny&sz=w1200", "art3.webp": "https://drive.google.com/thumbnail?id=1033p5HS0lKd6QV94iwU73b-TA-29frx9&sz=w1200", "art4.webp": "https://drive.google.com/thumbnail?id=11_950u2kGnLB7SkVzL39Sumijy8DnOlK&sz=w1200", "art5.webp": "https://drive.google.com/thumbnail?id=1l_UgJUPpgEcpI73Lm9oGzW5CTI5shLTV&sz=w1200", "art6.webp": "https://drive.google.com/thumbnail?id=1VBeQsyX0K2NK01EhDyPyj_mDFxqz9ziK&sz=w1200", "art7.webp": "https://drive.google.com/thumbnail?id=1RDyb09j8XZL9Q69iA9xcV8LVoZaRVzem&sz=w1200", "art8.webp": "https://drive.google.com/thumbnail?id=13vi2qXw9ElhFHu8RrcumwVPRIaDJksdi&sz=w1200", "bg_camping.webp": "https://drive.google.com/thumbnail?id=1zAPMXAAGPD1Q1QwzNiE213qbSOA-tS__&sz=w1600", "bg_seaside.webp": "https://drive.google.com/thumbnail?id=1hQtrNyqP4G5chAfiq085TwHc3Ds05vUX&sz=w1600", "bg_sakura.webp": "https://drive.google.com/thumbnail?id=1cJAXWZqwUxhAjwnxANnvjd93adUYcu3N&sz=w1600"};
window.addEventListener("error", (ev) => {
  const el = ev && ev.target;
  if (!el || el.tagName !== "IMG") return;
  const src = el.getAttribute("src") || "";
  const m = src.match(/\.\/assets\/([^/?#]+\.webp)$/i);
  if (!m) return;
  const fname = m[1];
  const fb = LOCAL_ASSET_FALLBACK[fname];
  if (fb && !el.dataset.fbTried) {
    el.dataset.fbTried = "1";
    el.src = fb;
  }
}, true);

const HEROES = {
  purin: {
    id: "purin",
    name: "布丁狗｜星光魔導士",
    short: "🍮 布丁狗",
    perk: "隊長技：國語＆社會攻擊力 +15%｜過關星星 +10%",
    bonusSubjects: ["國語", "社會"],
    img: ASSETS.purin
  },
  pochacco: {
    id: "pochacco",
    name: "帕恰狗｜星星護衛隊",
    short: "🐾 帕恰狗",
    perk: "隊長技：數學＆自然攻擊力 +15%｜開局愛心護盾 +1",
    bonusSubjects: ["數學", "自然"],
    img: ASSETS.pochacco
  },
  cinnamon: {
    id: "cinnamon",
    name: "大耳狗｜肉桂星劍士",
    short: "☁️ 大耳狗",
    perk: "隊長技：英文攻擊力 +20%｜無限塔／淨化 +10%｜大絕招少 1 連對",
    bonusSubjects: ["英文"],
    img: ASSETS.cinnamon
  }
};

const TREASURES = [
  {"id": "t1", "subject": "國語", "rarity": "common", "icon": "🍓", "name": "草莓墨水瓶", "shortName": "草莓墨水瓶", "friendlyName": "甜心草莓墨水瓶", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t2", "subject": "國語", "rarity": "common", "icon": "📝", "name": "花瓣便條紙", "shortName": "花瓣便條紙", "friendlyName": "粉櫻花瓣便條紙", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t3", "subject": "國語", "rarity": "common", "icon": "🎐", "name": "詩詞風鈴", "shortName": "詩詞風鈴", "friendlyName": "輕風詩詞小風鈴", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t4", "subject": "國語", "rarity": "common", "icon": "🔖", "name": "櫻花書籤", "shortName": "櫻花書籤", "friendlyName": "春櫻花瓣書籤", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t5", "subject": "國語", "rarity": "common", "icon": "🍡", "name": "詞語糰子", "shortName": "詞語糰子", "friendlyName": "三色詞語小糰子", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t6", "subject": "國語", "rarity": "common", "icon": "✉️", "name": "糖果信封", "shortName": "糖果信封", "friendlyName": "蜜糖果香小信封", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t7", "subject": "國語", "rarity": "common", "icon": "🎀", "name": "注音蝴蝶結", "shortName": "注音蝴蝶結", "friendlyName": "啾啾注音蝴蝶結", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t51", "subject": "國語", "rarity": "common", "icon": "🖌️", "name": "焦糖毛筆", "shortName": "焦糖毛筆", "friendlyName": "暖香焦糖小毛筆", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t52", "subject": "國語", "rarity": "common", "icon": "📜", "name": "古詩捲軸", "shortName": "古詩捲軸", "friendlyName": "清風古詩小捲軸", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t53", "subject": "國語", "rarity": "common", "icon": "🍡", "name": "標點糖葫蘆", "shortName": "標點糖葫蘆", "friendlyName": "亮晶晶標點糖葫蘆", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t8", "subject": "國語", "rarity": "rare", "icon": "📖", "name": "成語寶典", "shortName": "成語寶典", "friendlyName": "星光成語小寶典", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 14, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力穩定加 14%（純火力專精）。", "plainDesc": "可帶上出戰：國語攻擊力穩定加 14%（純火力專精）。", "img": "./assets/images/treasures/t8.webp"},
  {"id": "t9", "subject": "國語", "rarity": "rare", "icon": "🏮", "name": "修辭星光燈", "shortName": "修辭星光燈", "friendlyName": "暖光修辭小星燈", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "eggBoost", "dmgPct": 10, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力加 10%；答對有機會多加 1 格萌寵孵蛋進度。", "plainDesc": "可帶上出戰：國語攻擊力加 10%；答對有機會多加 1 格萌寵孵蛋進度。", "img": "./assets/images/treasures/t9.webp"},
  {"id": "t54", "subject": "國語", "rarity": "rare", "icon": "📚", "name": "故事萬花筒", "shortName": "故事萬花筒", "friendlyName": "奇趣故事萬花筒", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：國語攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：國語攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t55", "subject": "國語", "rarity": "rare", "icon": "🌸", "name": "字音小鈴鐺", "shortName": "字音小鈴鐺", "friendlyName": "輕響多音字小鈴鐺", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：國語攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：國語攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t56", "subject": "國語", "rarity": "rare", "icon": "🦋", "name": "修辭蝶翼扇", "shortName": "修辭蝶翼扇", "friendlyName": "柔風修辭蝶翼扇", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t57", "subject": "國語", "rarity": "rare", "icon": "🍵", "name": "文思抹茶杯", "shortName": "文思抹茶杯", "friendlyName": "恬靜文思抹茶杯", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t10", "subject": "國語", "rarity": "legendary", "icon": "🪶", "name": "文曲羽毛筆", "shortName": "文曲羽毛筆", "friendlyName": "璀璨文曲星羽毛筆", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "study", "skill": "fifty", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力加 16%；每場多送 3 次刪錯小剪刀。", "plainDesc": "可帶上出戰：國語攻擊力加 16%；每場多送 3 次刪錯小剪刀。", "img": "./assets/images/treasures/t10.webp"},
  {"id": "t58", "subject": "國語", "rarity": "legendary", "icon": "🛡️", "name": "文心守護玉佩", "shortName": "文心守護玉佩", "friendlyName": "溫潤文心守護玉佩", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "firstWrong", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "plainDesc": "可帶上出戰：國語攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "img": "./assets/images/treasures/t58.webp"},
  {"id": "t59", "subject": "國語", "rarity": "legendary", "icon": "⚡", "name": "彩墨連對印章", "shortName": "彩墨連對印章", "friendlyName": "飛揚彩墨連對印章", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "ult4", "dmgPct": 18, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力加 18%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "plainDesc": "可帶上出戰：國語攻擊力加 18%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "img": "./assets/images/treasures/t59.webp"},
  {"id": "t60", "subject": "國語", "rarity": "legendary", "icon": "🌺", "name": "花墨天書寶卷", "shortName": "花墨天書寶卷", "friendlyName": "夢幻花墨天書寶卷", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 25, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力大幅加 25%（頂尖純火力）。", "plainDesc": "可帶上出戰：國語攻擊力大幅加 25%（頂尖純火力）。", "img": "./assets/images/treasures/t60.webp"},
  {"id": "t121", "subject": "國語", "rarity": "mythic", "icon": "🪶", "name": "星語神筆", "shortName": "星語神筆", "friendlyName": "雲朵星語神話寶筆", "atk": 1.0, "starPct": 2.0, "equippable": true, "roleTag": "farm", "skill": "comboStar", "dmgPct": 35, "passiveDmgPct": 0, "desc": "可帶上出戰：國語攻擊力加 35%；每連續答對 3 題，空中多掉閃亮小星星。", "plainDesc": "可帶上出戰：國語攻擊力加 35%；每連續答對 3 題，空中多掉閃亮小星星。", "img": "./assets/images/treasures/t121.webp"},
  {"id": "t11", "subject": "數學", "rarity": "common", "icon": "🧮", "name": "星光算盤", "shortName": "星光算盤", "friendlyName": "閃亮星光小算盤", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t12", "subject": "數學", "rarity": "common", "icon": "📏", "name": "彩虹直尺", "shortName": "彩虹直尺", "friendlyName": "繽紛彩虹小直尺", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t13", "subject": "數學", "rarity": "common", "icon": "📐", "name": "奶油三角板", "shortName": "奶油三角板", "friendlyName": "香甜奶油三角板", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t14", "subject": "數學", "rarity": "common", "icon": "🥧", "name": "分數蘋果派", "shortName": "分數蘋果派", "friendlyName": "暖香分數蘋果派", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t15", "subject": "數學", "rarity": "common", "icon": "🎲", "name": "四則幸運骰", "shortName": "四則幸運骰", "friendlyName": "晶亮四則幸運骰", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t16", "subject": "數學", "rarity": "common", "icon": "⏰", "name": "布丁鬧鐘", "shortName": "布丁鬧鐘", "friendlyName": "焦糖布丁小鬧鐘", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t17", "subject": "數學", "rarity": "common", "icon": "🪙", "name": "找零金幣袋", "shortName": "找零金幣袋", "friendlyName": "圓滾滾找零金幣袋", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t61", "subject": "數學", "rarity": "common", "icon": "🔢", "name": "布丁積木塊", "shortName": "布丁積木塊", "friendlyName": "香濃布丁積木塊", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t62", "subject": "數學", "rarity": "common", "icon": "⏱️", "name": "帕恰碼錶", "shortName": "帕恰碼錶", "friendlyName": "活力帕恰小碼錶", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t63", "subject": "數學", "rarity": "common", "icon": "⚖️", "name": "草莓小天平", "shortName": "草莓小天平", "friendlyName": "粉甜草莓小天平", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t18", "subject": "數學", "rarity": "rare", "icon": "🧭", "name": "黃金量角器", "shortName": "黃金量角器", "friendlyName": "閃耀黃金量角器", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 14, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力穩定加 14%（純火力專精）。", "plainDesc": "可帶上出戰：數學攻擊力穩定加 14%（純火力專精）。", "img": "./assets/images/treasures/t18.webp"},
  {"id": "t19", "subject": "數學", "rarity": "rare", "icon": "💎", "name": "幾何水晶塊", "shortName": "幾何水晶塊", "friendlyName": "晶透幾何水晶塊", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "lootBag", "dmgPct": 10, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力加 10%；通關後更容易撿到新寶物。", "plainDesc": "可帶上出戰：數學攻擊力加 10%；通關後更容易撿到新寶物。", "img": "./assets/images/treasures/t19.webp"},
  {"id": "t64", "subject": "數學", "rarity": "rare", "icon": "🧭", "name": "角度量角星", "shortName": "角度量角星", "friendlyName": "星光角度量角星", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：數學攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：數學攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t65", "subject": "數學", "rarity": "rare", "icon": "🔷", "name": "對稱水晶菱鏡", "shortName": "對稱水晶菱鏡", "friendlyName": "澄澈對稱水晶菱鏡", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：數學攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：數學攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t66", "subject": "數學", "rarity": "rare", "icon": "📊", "name": "折線圖手帳", "shortName": "折線圖手帳", "friendlyName": "清新折線圖手帳", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t67", "subject": "數學", "rarity": "rare", "icon": "🧩", "name": "因數倍數魔方", "shortName": "因數倍數魔方", "friendlyName": "巧思因數倍數魔方", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t20", "subject": "數學", "rarity": "legendary", "icon": "⏱️", "name": "銀河黃金懷錶", "shortName": "銀河黃金懷錶", "friendlyName": "璀璨銀河黃金懷錶", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "study", "skill": "fifty", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力加 16%；每場多送 3 次刪錯小剪刀。", "plainDesc": "可帶上出戰：數學攻擊力加 16%；每場多送 3 次刪錯小剪刀。", "img": "./assets/images/treasures/t20.webp"},
  {"id": "t68", "subject": "數學", "rarity": "legendary", "icon": "⚡", "name": "星算彩虹魔方", "shortName": "星算彩虹魔方", "friendlyName": "閃耀星算彩虹魔方", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "ult4", "dmgPct": 18, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力加 18%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "plainDesc": "可帶上出戰：數學攻擊力加 18%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "img": "./assets/images/treasures/t68.webp"},
  {"id": "t69", "subject": "數學", "rarity": "legendary", "icon": "🛡️", "name": "黃金比例神盾", "shortName": "黃金比例神盾", "friendlyName": "溫潤黃金比例神盾", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "firstWrong", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "plainDesc": "可帶上出戰：數學攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "img": "./assets/images/treasures/t69.webp"},
  {"id": "t70", "subject": "數學", "rarity": "legendary", "icon": "💎", "name": "幾何星穹羅盤", "shortName": "幾何星穹羅盤", "friendlyName": "夢幻幾何星穹羅盤", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 25, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力大幅加 25%（頂尖純火力）。", "plainDesc": "可帶上出戰：數學攻擊力大幅加 25%（頂尖純火力）。", "img": "./assets/images/treasures/t70.webp"},
  {"id": "t122", "subject": "數學", "rarity": "mythic", "icon": "📏", "name": "星算神尺", "shortName": "星算神尺", "friendlyName": "彩虹星算神話量尺", "atk": 1.0, "starPct": 2.0, "equippable": true, "roleTag": "atk", "skill": "ultBoost", "dmgPct": 35, "passiveDmgPct": 0, "desc": "可帶上出戰：數學攻擊力加 35%；放小夥伴大絕招時，攻擊力額外再加 25。", "plainDesc": "可帶上出戰：數學攻擊力加 35%；放小夥伴大絕招時，攻擊力額外再加 25。", "img": "./assets/images/treasures/t122.webp"},
  {"id": "t21", "subject": "自然", "rarity": "common", "icon": "🔍", "name": "森林放大鏡", "shortName": "森林放大鏡", "friendlyName": "翠綠森林放大鏡", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t22", "subject": "自然", "rarity": "common", "icon": "🪷", "name": "睡蓮小船", "shortName": "睡蓮小船", "friendlyName": "清波睡蓮小船", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t23", "subject": "自然", "rarity": "common", "icon": "🦋", "name": "鳳蝶標本卡", "shortName": "鳳蝶標本卡", "friendlyName": "寬尾鳳蝶標本卡", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t24", "subject": "自然", "rarity": "common", "icon": "🧲", "name": "雙色磁鐵", "shortName": "雙色磁鐵", "friendlyName": "雙色馬蹄小磁鐵", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t25", "subject": "自然", "rarity": "common", "icon": "💡", "name": "通路小燈泡", "shortName": "通路小燈泡", "friendlyName": "亮晶晶通路小燈泡", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t26", "subject": "自然", "rarity": "common", "icon": "🌙", "name": "月相觀測盤", "shortName": "月相觀測盤", "friendlyName": "星夜月相觀測盤", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t27", "subject": "自然", "rarity": "common", "icon": "🌈", "name": "三稜鏡吊飾", "shortName": "三稜鏡吊飾", "friendlyName": "彩虹三稜鏡吊飾", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t71", "subject": "自然", "rarity": "common", "icon": "🌱", "name": "嫩芽觀察罐", "shortName": "嫩芽觀察罐", "friendlyName": "春芽嫩葉觀察罐", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t72", "subject": "自然", "rarity": "common", "icon": "🧲", "name": "四季風向雞", "shortName": "四季風向雞", "friendlyName": "晴風四季風向雞", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t73", "subject": "自然", "rarity": "common", "icon": "🌡️", "name": "彩虹溫度計", "shortName": "彩虹溫度計", "friendlyName": "晴暖彩虹溫度計", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t28", "subject": "自然", "rarity": "rare", "icon": "🌱", "name": "生態微景觀", "shortName": "生態微景觀", "friendlyName": "清新花草微景觀", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 14, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力穩定加 14%（純火力專精）。", "plainDesc": "可帶上出戰：自然攻擊力穩定加 14%（純火力專精）。", "img": "./assets/images/treasures/t28.webp"},
  {"id": "t29", "subject": "自然", "rarity": "rare", "icon": "⚡", "name": "並聯星光電池", "shortName": "並聯星光電池", "friendlyName": "閃亮並聯星光電池", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "eggBoost", "dmgPct": 10, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力加 10%；答對有機會多加 1 格萌寵孵蛋進度。", "plainDesc": "可帶上出戰：自然攻擊力加 10%；答對有機會多加 1 格萌寵孵蛋進度。", "img": "./assets/images/treasures/t29.webp"},
  {"id": "t74", "subject": "自然", "rarity": "rare", "icon": "🔭", "name": "月相星象儀", "shortName": "月相星象儀", "friendlyName": "星夜月相小星象儀", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：自然攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：自然攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t75", "subject": "自然", "rarity": "rare", "icon": "🔋", "name": "串聯閃電電池", "shortName": "串聯閃電電池", "friendlyName": "活力串聯閃電電池", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：自然攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：自然攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t76", "subject": "自然", "rarity": "rare", "icon": "🦋", "name": "昆蟲標本盒", "shortName": "昆蟲標本盒", "friendlyName": "森林昆蟲標本盒", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t77", "subject": "自然", "rarity": "rare", "icon": "🌈", "name": "彩虹光譜瓶", "shortName": "彩虹光譜瓶", "friendlyName": "晶亮彩虹光譜瓶", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t30", "subject": "自然", "rarity": "legendary", "icon": "💧", "name": "生命之樹露珠", "shortName": "生命之樹露珠", "friendlyName": "澄淨生命之樹露珠", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "heal", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力加 16%；戰鬥中可多用 1 次補回愛心護盾。", "plainDesc": "可帶上出戰：自然攻擊力加 16%；戰鬥中可多用 1 次補回愛心護盾。", "img": "./assets/images/treasures/t30.webp"},
  {"id": "t78", "subject": "自然", "rarity": "legendary", "icon": "🥚", "name": "森靈孵蛋花籃", "shortName": "森靈孵蛋花籃", "friendlyName": "翠綠森靈孵蛋花籃", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "farm", "skill": "eggBoost", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力加 16%；答對有機會多加 1 格萌寵孵蛋進度。", "plainDesc": "可帶上出戰：自然攻擊力加 16%；答對有機會多加 1 格萌寵孵蛋進度。", "img": "./assets/images/treasures/t78.webp"},
  {"id": "t79", "subject": "自然", "rarity": "legendary", "icon": "🛡️", "name": "大氣層防護罩", "shortName": "大氣層防護罩", "friendlyName": "蔚藍大氣層防護罩", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "firstWrong", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "plainDesc": "可帶上出戰：自然攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "img": "./assets/images/treasures/t79.webp"},
  {"id": "t80", "subject": "自然", "rarity": "legendary", "icon": "🌿", "name": "自然萬象法典", "shortName": "自然萬象法典", "friendlyName": "璀璨自然萬象法典", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 25, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力大幅加 25%（頂尖純火力）。", "plainDesc": "可帶上出戰：自然攻擊力大幅加 25%（頂尖純火力）。", "img": "./assets/images/treasures/t80.webp"},
  {"id": "t123", "subject": "自然", "rarity": "mythic", "icon": "🪞", "name": "星森神鏡", "shortName": "星森神鏡", "friendlyName": "翡翠星森神話寶鏡", "atk": 1.0, "starPct": 2.0, "equippable": true, "roleTag": "farm", "skill": "bondBoost", "dmgPct": 35, "passiveDmgPct": 0, "desc": "可帶上出戰：自然攻擊力加 35%；闖關會拿到更多星光友誼。", "plainDesc": "可帶上出戰：自然攻擊力加 35%；闖關會拿到更多星光友誼。", "img": "./assets/images/treasures/t123.webp"},
  {"id": "t31", "subject": "社會", "rarity": "common", "icon": "🗺️", "name": "台灣地形卷軸", "shortName": "台灣地形卷軸", "friendlyName": "寶島台灣地形卷軸", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t32", "subject": "社會", "rarity": "common", "icon": "🚄", "name": "高鐵迷你模型", "shortName": "高鐵迷你模型", "friendlyName": "飛馳高鐵迷你模型", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t33", "subject": "社會", "rarity": "common", "icon": "🏮", "name": "平溪祝福天燈", "shortName": "平溪祝福天燈", "friendlyName": "暖心平溪祝福天燈", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t34", "subject": "社會", "rarity": "common", "icon": "🛶", "name": "蘭嶼拼板舟", "shortName": "蘭嶼拼板舟", "friendlyName": "海風蘭嶼迷你拼板舟", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t35", "subject": "社會", "rarity": "common", "icon": "🧋", "name": "夜市珍奶吊飾", "shortName": "夜市珍奶吊飾", "friendlyName": "香甜夜市珍奶吊飾", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t36", "subject": "社會", "rarity": "common", "icon": "🏯", "name": "安平古堡積木", "shortName": "安平古堡積木", "friendlyName": "晴空安平古堡積木", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t37", "subject": "社會", "rarity": "common", "icon": "♻️", "name": "綠色環保徽章", "shortName": "綠色環保徽章", "friendlyName": "清新綠色環保徽章", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t81", "subject": "社會", "rarity": "common", "icon": "🏮", "name": "老街燈籠吊飾", "shortName": "老街燈籠吊飾", "friendlyName": "紅暖老街燈籠吊飾", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t82", "subject": "社會", "rarity": "common", "icon": "🚄", "name": "高鐵紀念車票", "shortName": "高鐵紀念車票", "friendlyName": "星光高鐵紀念車票", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t83", "subject": "社會", "rarity": "common", "icon": "🌾", "name": "嘉南稻穗徽章", "shortName": "嘉南稻穗徽章", "friendlyName": "金黃嘉南稻穗徽章", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t38", "subject": "社會", "rarity": "rare", "icon": "⛰️", "name": "玉山日出明信片", "shortName": "玉山日出明信片", "friendlyName": "曙光玉山日出明信片", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 14, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力穩定加 14%（純火力專精）。", "plainDesc": "可帶上出戰：社會攻擊力穩定加 14%（純火力專精）。", "img": "./assets/images/treasures/t38.webp"},
  {"id": "t39", "subject": "社會", "rarity": "rare", "icon": "🧿", "name": "排灣琉璃珠", "shortName": "排灣琉璃珠", "friendlyName": "璀璨排灣族琉璃珠", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "lootBag", "dmgPct": 10, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力加 10%；通關後更容易撿到新寶物。", "plainDesc": "可帶上出戰：社會攻擊力加 10%；通關後更容易撿到新寶物。", "img": "./assets/images/treasures/t39.webp"},
  {"id": "t84", "subject": "社會", "rarity": "rare", "icon": "🏛️", "name": "古蹟時光印章", "shortName": "古蹟時光印章", "friendlyName": "溫潤古蹟時光印章", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：社會攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：社會攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t85", "subject": "社會", "rarity": "rare", "icon": "🗺️", "name": "地形立體模型", "shortName": "地形立體模型", "friendlyName": "巧緻地形立體模型", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：社會攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：社會攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t86", "subject": "社會", "rarity": "rare", "icon": "⛵", "name": "黑潮帆船模型", "shortName": "黑潮帆船模型", "friendlyName": "乘風黑潮帆船模型", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t87", "subject": "社會", "rarity": "rare", "icon": "🎭", "name": "布袋戲偶吊飾", "shortName": "布袋戲偶吊飾", "friendlyName": "靈巧布袋戲偶吊飾", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t40", "subject": "社會", "rarity": "legendary", "icon": "🛡️", "name": "台灣守護玉佩", "shortName": "台灣守護玉佩", "friendlyName": "晶亮台灣守護玉佩", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "heal", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力加 16%；戰鬥中可多用 1 次補回愛心護盾。", "plainDesc": "可帶上出戰：社會攻擊力加 16%；戰鬥中可多用 1 次補回愛心護盾。", "img": "./assets/images/treasures/t40.webp"},
  {"id": "t88", "subject": "社會", "rarity": "legendary", "icon": "🍀", "name": "絲路尋寶錦囊", "shortName": "絲路尋寶錦囊", "friendlyName": "繽紛絲路尋寶錦囊", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "farm", "skill": "lootBag", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力加 16%；通關後更容易撿到新寶物。", "plainDesc": "可帶上出戰：社會攻擊力加 16%；通關後更容易撿到新寶物。", "img": "./assets/images/treasures/t88.webp"},
  {"id": "t89", "subject": "社會", "rarity": "legendary", "icon": "🛡️", "name": "家鄉守護令牌", "shortName": "家鄉守護令牌", "friendlyName": "暖心家鄉守護令牌", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "firstWrong", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "plainDesc": "可帶上出戰：社會攻擊力加 16%；每場第一次答錯不扣愛心護盾。", "img": "./assets/images/treasures/t89.webp"},
  {"id": "t90", "subject": "社會", "rarity": "legendary", "icon": "🌍", "name": "星海世界地球儀", "shortName": "星海世界地球儀", "friendlyName": "夢幻星海世界地球儀", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 25, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力大幅加 25%（頂尖純火力）。", "plainDesc": "可帶上出戰：社會攻擊力大幅加 25%（頂尖純火力）。", "img": "./assets/images/treasures/t90.webp"},
  {"id": "t124", "subject": "社會", "rarity": "mythic", "icon": "🏮", "name": "星光同心燈", "shortName": "星光同心燈", "friendlyName": "星光同心神話彩燈", "atk": 1.0, "starPct": 2.0, "equippable": true, "roleTag": "study", "skill": "perfectOrPurify", "dmgPct": 35, "passiveDmgPct": 0, "desc": "可帶上出戰：社會攻擊力加 35%；零失誤通關或完成重溫道場時，額外送 +12 ⭐ 與 +20 冒險經驗。", "plainDesc": "可帶上出戰：社會攻擊力加 35%；零失誤通關或完成重溫道場時，額外送 +12 ⭐ 與 +20 冒險經驗。", "img": "./assets/images/treasures/t124.webp"},
  {"id": "t41", "subject": "英文", "rarity": "common", "icon": "🔤", "name": "字母餅乾罐", "shortName": "字母餅乾罐", "friendlyName": "香脆字母餅乾罐", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t42", "subject": "英文", "rarity": "common", "icon": "🥪", "name": "三明治單字卡", "shortName": "三明治單字卡", "friendlyName": "美味三明治單字卡", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t43", "subject": "英文", "rarity": "common", "icon": "☂️", "name": "天氣魔法傘", "shortName": "天氣魔法傘", "friendlyName": "晴雨天氣魔法傘", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t44", "subject": "英文", "rarity": "common", "icon": "📅", "name": "星期轉盤鐘", "shortName": "星期轉盤鐘", "friendlyName": "歡樂星期轉盤鐘", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t45", "subject": "英文", "rarity": "common", "icon": "🐾", "name": "動物王國護照", "shortName": "動物王國護照", "friendlyName": "萌趣動物王國護照", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t46", "subject": "英文", "rarity": "common", "icon": "🎧", "name": "聽力兔耳機", "shortName": "聽力兔耳機", "friendlyName": "粉萌聽力小兔耳機", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t47", "subject": "英文", "rarity": "common", "icon": "🏫", "name": "校園場景貼紙", "shortName": "校園場景貼紙", "friendlyName": "亮彩校園場景貼紙", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t91", "subject": "英文", "rarity": "common", "icon": "🔤", "name": "彩虹單字積木", "shortName": "彩虹單字積木", "friendlyName": "甜香彩虹單字積木", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t92", "subject": "英文", "rarity": "common", "icon": "🗣️", "name": "發音麥克風", "shortName": "發音麥克風", "friendlyName": "輕巧發音小麥克風", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t93", "subject": "英文", "rarity": "common", "icon": "🌦️", "name": "天氣單字轉盤", "shortName": "天氣單字轉盤", "friendlyName": "彩虹天氣單字轉盤", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t48", "subject": "英文", "rarity": "rare", "icon": "✨", "name": "文法星塵沙漏", "shortName": "文法星塵沙漏", "friendlyName": "閃亮文法星塵沙漏", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 14, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力穩定加 14%（純火力專精）。", "plainDesc": "可帶上出戰：英文攻擊力穩定加 14%（純火力專精）。", "img": "./assets/images/treasures/t48.webp"},
  {"id": "t49", "subject": "英文", "rarity": "rare", "icon": "🪄", "name": "情境對話指揮棒", "shortName": "情境對話指揮棒", "friendlyName": "星光情境對話指揮棒", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "eggBoost", "dmgPct": 10, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力加 10%；答對有機會多加 1 格萌寵孵蛋進度。", "plainDesc": "可帶上出戰：英文攻擊力加 10%；答對有機會多加 1 格萌寵孵蛋進度。", "img": "./assets/images/treasures/t49.webp"},
  {"id": "t94", "subject": "英文", "rarity": "rare", "icon": "🎫", "name": "環遊登機證", "shortName": "環遊登機證", "friendlyName": "輕旅環遊小登機證", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：英文攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：英文攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t95", "subject": "英文", "rarity": "rare", "icon": "🔔", "name": "雙語星光門鈴", "shortName": "雙語星光門鈴", "friendlyName": "清脆雙語星光門鈴", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 2, "desc": "收藏即生效：英文攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：英文攻擊力常駐加 2%，答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t96", "subject": "英文", "rarity": "rare", "icon": "📆", "name": "星期月份日曆", "shortName": "星期月份日曆", "friendlyName": "繽紛星期月份日曆", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t97", "subject": "英文", "rarity": "rare", "icon": "🍔", "name": "點餐對話菜單", "shortName": "點餐對話菜單", "friendlyName": "香甜點餐對話菜單", "atk": 0.35, "starPct": 0.65, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。", "plainDesc": "收藏即生效：答對攻擊力加 0.35，過關星星加 0.65%。"},
  {"id": "t50", "subject": "英文", "rarity": "legendary", "icon": "👑", "name": "星塵萬能詞典", "shortName": "星塵萬能詞典", "friendlyName": "璀璨星塵萬能詞典", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "both", "dmgPct": 15, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力加 15%；每場多送 2 次刪錯小剪刀和 1 次補護盾。", "plainDesc": "可帶上出戰：英文攻擊力加 15%；每場多送 2 次刪錯小剪刀和 1 次補護盾。", "img": "./assets/images/treasures/t50.webp"},
  {"id": "t98", "subject": "英文", "rarity": "legendary", "icon": "⚡", "name": "閃電拼字權杖", "shortName": "閃電拼字權杖", "friendlyName": "閃耀閃電拼字權杖", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "ult4", "dmgPct": 18, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力加 18%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "plainDesc": "可帶上出戰：英文攻擊力加 18%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "img": "./assets/images/treasures/t98.webp"},
  {"id": "t99", "subject": "英文", "rarity": "legendary", "icon": "🥚", "name": "奇蹟彩蛋字卡", "shortName": "奇蹟彩蛋字卡", "friendlyName": "夢幻奇蹟彩蛋字卡", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "farm", "skill": "eggBoost", "dmgPct": 16, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力加 16%；答對有機會多加 1 格萌寵孵蛋進度。", "plainDesc": "可帶上出戰：英文攻擊力加 16%；答對有機會多加 1 格萌寵孵蛋進度。", "img": "./assets/images/treasures/t99.webp"},
  {"id": "t100", "subject": "英文", "rarity": "legendary", "icon": "🔮", "name": "星語魔法水晶球", "shortName": "星語魔法水晶球", "friendlyName": "晶透星語魔法水晶球", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "crit25", "dmgPct": 25, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力大幅加 25%（頂尖純火力）。", "plainDesc": "可帶上出戰：英文攻擊力大幅加 25%（頂尖純火力）。", "img": "./assets/images/treasures/t100.webp"},
  {"id": "t125", "subject": "英文", "rarity": "mythic", "icon": "🪽", "name": "晨光精靈羽", "shortName": "晨光精靈羽", "friendlyName": "晨光精靈神話羽毛", "atk": 1.0, "starPct": 2.0, "equippable": true, "roleTag": "study", "skill": "freeHint", "dmgPct": 35, "passiveDmgPct": 0, "desc": "可帶上出戰：英文攻擊力加 35%；每場多送 1 次免費小精靈提示。", "plainDesc": "可帶上出戰：英文攻擊力加 35%；每場多送 1 次免費小精靈提示。", "img": "./assets/images/treasures/t125.webp"},
  {"id": "t101", "subject": "通用", "rarity": "common", "icon": "🌟", "name": "星光小徽章", "shortName": "星光小徽章", "friendlyName": "閃亮星光小徽章", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t102", "subject": "通用", "rarity": "common", "icon": "🍬", "name": "棉花糖鑰匙圈", "shortName": "棉花糖鑰匙圈", "friendlyName": "軟綿綿糖果鑰匙圈", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t103", "subject": "通用", "rarity": "common", "icon": "🍀", "name": "幸運四葉草", "shortName": "幸運四葉草", "friendlyName": "嫩綠幸運四葉草", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t104", "subject": "通用", "rarity": "common", "icon": "☀️", "name": "晴空小星星", "shortName": "晴空小星星", "friendlyName": "暖陽晴空小星星", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t105", "subject": "通用", "rarity": "common", "icon": "🍽️", "name": "點心小餐盤", "shortName": "點心小餐盤", "friendlyName": "香甜點心小餐盤", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t106", "subject": "通用", "rarity": "common", "icon": "🎀", "name": "彩虹小緞帶", "shortName": "彩虹小緞帶", "friendlyName": "繽紛彩虹小緞帶", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t107", "subject": "通用", "rarity": "common", "icon": "💧", "name": "晨露小水滴", "shortName": "晨露小水滴", "friendlyName": "晶透晨露小水滴", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t108", "subject": "通用", "rarity": "common", "icon": "☁️", "name": "雲朵小枕頭", "shortName": "雲朵小枕頭", "friendlyName": "蓬鬆雲朵小枕頭", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t109", "subject": "通用", "rarity": "common", "icon": "🔔", "name": "甜心小鈴鐺", "shortName": "甜心小鈴鐺", "friendlyName": "清脆甜心小鈴鐺", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t110", "subject": "通用", "rarity": "common", "icon": "🏷️", "name": "冒險小貼紙", "shortName": "冒險小貼紙", "friendlyName": "亮晶晶冒險小貼紙", "atk": 0.2, "starPct": 0.35, "equippable": false, "roleTag": "", "skill": "", "dmgPct": 0, "passiveDmgPct": 0, "desc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。", "plainDesc": "收藏即生效：答對攻擊力加 0.2，過關星星加 0.35%。"},
  {"id": "t111", "subject": "通用", "rarity": "rare", "icon": "✂️", "name": "巧思小剪刀", "shortName": "巧思小剪刀", "friendlyName": "閃亮巧思小剪刀", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "study", "skill": "fifty", "dmgPct": 5, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 5%；每場多送 2 次刪錯小剪刀。", "plainDesc": "可帶上出戰：全科攻擊力加 5%；每場多送 2 次刪錯小剪刀。", "img": "./assets/images/treasures/t111.webp"},
  {"id": "t112", "subject": "通用", "rarity": "rare", "icon": "🛡️", "name": "暖心小盾牌", "shortName": "暖心小盾牌", "friendlyName": "溫柔暖心小盾牌", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "guard", "skill": "firstWrong", "dmgPct": 5, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 5%；每場第一次答錯不扣愛心護盾。", "plainDesc": "可帶上出戰：全科攻擊力加 5%；每場第一次答錯不扣愛心護盾。", "img": "./assets/images/treasures/t112.webp"},
  {"id": "t113", "subject": "通用", "rarity": "rare", "icon": "🏮", "name": "溫箱小星燈", "shortName": "溫箱小星燈", "friendlyName": "暖光溫箱小星燈", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "eggBoost", "dmgPct": 5, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 5%；答對有機會多加 1 格萌寵孵蛋進度。", "plainDesc": "可帶上出戰：全科攻擊力加 5%；答對有機會多加 1 格萌寵孵蛋進度。", "img": "./assets/images/treasures/t113.webp"},
  {"id": "t114", "subject": "通用", "rarity": "rare", "icon": "🍀", "name": "幸運小袋子", "shortName": "幸運小袋子", "friendlyName": "繽紛幸運小袋子", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "farm", "skill": "lootBag", "dmgPct": 5, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 5%；通關後更容易撿到新寶物。", "plainDesc": "可帶上出戰：全科攻擊力加 5%；通關後更容易撿到新寶物。", "img": "./assets/images/treasures/t114.webp"},
  {"id": "t115", "subject": "通用", "rarity": "rare", "icon": "🔔", "name": "精靈小鈴星", "shortName": "精靈小鈴星", "friendlyName": "輕盈精靈小鈴星", "atk": 0.35, "starPct": 0.65, "equippable": true, "roleTag": "study", "skill": "freeHint", "dmgPct": 5, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 5%；每場多送 1 次免費小精靈提示。", "plainDesc": "可帶上出戰：全科攻擊力加 5%；每場多送 1 次免費小精靈提示。", "img": "./assets/images/treasures/t115.webp"},
  {"id": "t116", "subject": "通用", "rarity": "legendary", "icon": "✂️", "name": "星願神剪刀", "shortName": "星願神剪刀", "friendlyName": "璀璨星願神剪刀", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "study", "skill": "fifty", "dmgPct": 8, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 8%；每場多送 3 次刪錯小剪刀。", "plainDesc": "可帶上出戰：全科攻擊力加 8%；每場多送 3 次刪錯小剪刀。", "img": "./assets/images/treasures/t116.webp"},
  {"id": "t117", "subject": "通用", "rarity": "legendary", "icon": "🧪", "name": "愛心甘露瓶", "shortName": "愛心甘露瓶", "friendlyName": "澄淨愛心甘露瓶", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "heal", "dmgPct": 8, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 8%；戰鬥中可多用 1 次補回愛心護盾。", "plainDesc": "可帶上出戰：全科攻擊力加 8%；戰鬥中可多用 1 次補回愛心護盾。", "img": "./assets/images/treasures/t117.webp"},
  {"id": "t118", "subject": "通用", "rarity": "legendary", "icon": "🪞", "name": "雙寶星光鏡", "shortName": "雙寶星光鏡", "friendlyName": "夢幻雙寶星光鏡", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "guard", "skill": "both", "dmgPct": 8, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 8%；每場多送 2 次刪錯小剪刀和 1 次補護盾。", "plainDesc": "可帶上出戰：全科攻擊力加 8%；每場多送 2 次刪錯小剪刀和 1 次補護盾。", "img": "./assets/images/treasures/t118.webp"},
  {"id": "t119", "subject": "通用", "rarity": "legendary", "icon": "💎", "name": "絕招星光石", "shortName": "絕招星光石", "friendlyName": "閃耀絕招星光石", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "atk", "skill": "ult4", "dmgPct": 9, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 9%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "plainDesc": "可帶上出戰：全科攻擊力加 9%；連續答對 4 題就能放小夥伴大絕招（{{CIN_ZH}}當隊長時，自動強化成大絕招攻擊 +15）。", "img": "./assets/images/treasures/t119.webp"},
  {"id": "t120", "subject": "通用", "rarity": "legendary", "icon": "👑", "name": "同心星光冠", "shortName": "同心星光冠", "friendlyName": "璀璨同心星光冠", "atk": 0.55, "starPct": 1.1, "equippable": true, "roleTag": "farm", "skill": "bondBoost", "dmgPct": 8, "passiveDmgPct": 0, "desc": "可帶上出戰：全科攻擊力加 8%；闖關會拿到更多星光友誼。", "plainDesc": "可帶上出戰：全科攻擊力加 8%；闖關會拿到更多星光友誼。", "img": "./assets/images/treasures/t120.webp"}
];

function getLibraryAchStats(s) {
  const st = s || {};
  const len = arr => Array.isArray(arr) ? arr.length : 0;
  const counts = [
    len(st.twFoodPassport && st.twFoodPassport.eaten),
    len(st.costumePassport && st.costumePassport.worn),
    len(st.plantPassport && st.plantPassport.seen),
    len(st.animalPassport && st.animalPassport.seen),
    len(st.skyPassport && st.skyPassport.seen),
    len(st.landmarksPassport && st.landmarksPassport.seen)
  ];
  const totals = [42, 30, 30, 30, 30, 30];
  return {
    totalSeen: counts.reduce((a, b) => a + b, 0),
    exploredBooks: counts.filter(c => c > 0).length,
    fullBooks: counts.filter((c, i) => c >= totals[i]).length
  };
}

const ACHIEVEMENTS = [
  { id: "a01", cat: "冒險通關", tier: "bronze", reward: 100, icon: "🌱", title: "初出茅廬", desc: "通關任意 1 個冒險關卡", check: s => (s.clearedStages.length >= 1) },
  { id: "a02", cat: "冒險通關", tier: "bronze", reward: 100, icon: "🗺️", title: "小小探險家", desc: "累計通關 5 個冒險關卡", check: s => (s.clearedStages.length >= 5) },
  { id: "a03", cat: "冒險通關", tier: "silver", reward: 250, icon: "🌸", title: "國語普通制霸", desc: "通關國語科普通級全部 3 關", check: s => (['M1','M2','M3'].every(k => s.clearedStages.includes(k))) },
  { id: "a04", cat: "冒險通關", tier: "silver", reward: 250, icon: "💎", title: "數學普通制霸", desc: "通關數學科普通級全部 3 關", check: s => (['S1','S2','S3'].every(k => s.clearedStages.includes(k))) },
  { id: "a05", cat: "冒險通關", tier: "silver", reward: 250, icon: "🌿", title: "自然普通制霸", desc: "通關自然科普通級全部 3 關", check: s => (['N1','N2','N3'].every(k => s.clearedStages.includes(k))) },
  { id: "a06", cat: "冒險通關", tier: "silver", reward: 250, icon: "⛵", title: "社會普通制霸", desc: "通關社會科普通級全部 3 關", check: s => (['H1','H2','H3'].every(k => s.clearedStages.includes(k))) },
  { id: "a07", cat: "冒險通關", tier: "silver", reward: 250, icon: "🪄", title: "英文普通制霸", desc: "通關英文科普通級全部 3 關", check: s => (['E1','E2','E3'].every(k => s.clearedStages.includes(k))) },
  { id: "a08", cat: "冒險通關", tier: "silver", reward: 250, icon: "🧭", title: "中級冒險者", desc: "累計通關 15 個冒險關卡", check: s => (s.clearedStages.length >= 15) },
  { id: "a09", cat: "冒險通關", tier: "gold", reward: 500, icon: "📚", title: "國語菁英大師", desc: "通關國語科菁英級全部 3 關", check: s => (['M4','M5','M6'].every(k => s.clearedStages.includes(k))) },
  { id: "a10", cat: "冒險通關", tier: "gold", reward: 500, icon: "🔢", title: "數學菁英大師", desc: "通關數學科菁英級全部 3 關", check: s => (['S4','S5','S6'].every(k => s.clearedStages.includes(k))) },
  { id: "a11", cat: "冒險通關", tier: "gold", reward: 500, icon: "🔬", title: "自然菁英大師", desc: "通關自然科菁英級全部 3 關", check: s => (['N4','N5','N6'].every(k => s.clearedStages.includes(k))) },
  { id: "a12", cat: "冒險通關", tier: "gold", reward: 500, icon: "🏛️", title: "社會菁英大師", desc: "通關社會科菁英級全部 3 關", check: s => (['H4','H5','H6'].every(k => s.clearedStages.includes(k))) },
  { id: "a13", cat: "冒險通關", tier: "gold", reward: 500, icon: "🔤", title: "英文菁英大師", desc: "通關英文科菁英級全部 3 關", check: s => (['E4','E5','E6'].every(k => s.clearedStages.includes(k))) },
  { id: "a14", cat: "冒險通關", tier: "gold", reward: 500, icon: "👑", title: "國語英雄傳奇", desc: "通關國語科英雄級全部 3 關", check: s => (['M7','M8','M9'].every(k => s.clearedStages.includes(k))) },
  { id: "a15", cat: "冒險通關", tier: "gold", reward: 500, icon: "👑", title: "數學英雄傳奇", desc: "通關數學科英雄級全部 3 關", check: s => (['S7','S8','S9'].every(k => s.clearedStages.includes(k))) },
  { id: "a16", cat: "冒險通關", tier: "gold", reward: 500, icon: "👑", title: "自然英雄傳奇", desc: "通關自然科英雄級全部 3 關", check: s => (['N7','N8','N9'].every(k => s.clearedStages.includes(k))) },
  { id: "a17", cat: "冒險通關", tier: "gold", reward: 500, icon: "👑", title: "社會英雄傳奇", desc: "通關社會科英雄級全部 3 關", check: s => (['H7','H8','H9'].every(k => s.clearedStages.includes(k))) },
  { id: "a18", cat: "冒險通關", tier: "diamond", reward: 1000, icon: "🏆", title: "全五科45關大賢者", desc: "通關全部 45 個冒險關卡", check: s => (s.clearedStages.length >= 45) },
  { id: "a19", cat: "戰鬥技巧", tier: "bronze", reward: 100, icon: "🔥", title: "三連擊新星", desc: "在戰鬥中達成 3 連擊", check: s => (s.maxCombo >= 3) },
  { id: "a20", cat: "戰鬥技巧", tier: "bronze", reward: 100, icon: "💥", title: "五連擊合體！", desc: "達成 5 連擊並發動雙星合體技", check: s => (s.maxCombo >= 5) },
  { id: "a21", cat: "戰鬥技巧", tier: "silver", reward: 250, icon: "⚡", title: "十連擊達人", desc: "在戰鬥中達成 10 連擊", check: s => (s.maxCombo >= 10) },
  { id: "a22", cat: "戰鬥技巧", tier: "gold", reward: 500, icon: "🌠", title: "二十連擊戰神", desc: "在戰鬥中達成 20 連擊", check: s => (s.maxCombo >= 20) },
  { id: "a23", cat: "戰鬥技巧", tier: "bronze", reward: 100, icon: "🛡️", title: "完美初勝", desc: "以零失誤完美通關 1 次", check: s => (s.perfectClears >= 1) },
  { id: "a24", cat: "戰鬥技巧", tier: "silver", reward: 250, icon: "🛡️", title: "銅牆鐵壁", desc: "以零失誤完美通關 5 次", check: s => (s.perfectClears >= 5) },
  { id: "a25", cat: "戰鬥技巧", tier: "gold", reward: 500, icon: "💎", title: "無傷守護者", desc: "以零失誤完美通關 15 次", check: s => (s.perfectClears >= 15) },
  { id: "a26", cat: "戰鬥技巧", tier: "bronze", reward: 100, icon: "✏️", title: "答題小尖兵", desc: "累計答對 15 題題目", check: s => ((s.totalCorrect || 0) >= 15) },
  { id: "a27", cat: "戰鬥技巧", tier: "bronze", reward: 100, icon: "📝", title: "知識練習生", desc: "累計答對 50 題題目", check: s => ((s.totalCorrect || 0) >= 50) },
  { id: "a28", cat: "戰鬥技巧", tier: "silver", reward: 250, icon: "📘", title: "百題斬勇者", desc: "累計答對 100 題題目", check: s => ((s.totalCorrect || 0) >= 100) },
  { id: "a29", cat: "戰鬥技巧", tier: "gold", reward: 500, icon: "🎓", title: "三百題學霸", desc: "累計答對 300 題題目", check: s => ((s.totalCorrect || 0) >= 300) },
  { id: "a30", cat: "戰鬥技巧", tier: "diamond", reward: 1000, icon: "🌟", title: "千題知識王", desc: "累計答對 800 題題目", check: s => ((s.totalCorrect || 0) >= 800) },
  { id: "a31", cat: "收集養成", tier: "bronze", reward: 100, icon: "🎁", title: "第一件寶物", desc: "收集到第 1 件冒險寶物", check: s => (s.treasures.length >= 1) },
  { id: "a32", cat: "收集養成", tier: "bronze", reward: 100, icon: "🎒", title: "小小寶物袋", desc: "收集 5 件以上冒險寶物", check: s => (s.treasures.length >= 5) },
  { id: "a33", cat: "收集養成", tier: "silver", reward: 250, icon: "💼", title: "寶物大富翁", desc: "收集 15 件以上冒險寶物", check: s => (s.treasures.length >= 15) },
  { id: "a34", cat: "收集養成", tier: "gold", reward: 500, icon: "🏰", title: "皇家寶庫長", desc: "收集 30 件以上冒險寶物", check: s => (s.treasures.length >= 30) },
  { id: "a35", cat: "收集養成", tier: "diamond", reward: 1000, icon: "👑", title: "半百寶物收藏家", desc: "收集 50 件以上冒險寶物", check: s => (s.treasures.length >= 50) },
  { id: "a35b", cat: "收集養成", tier: "diamond", reward: 2500, icon: "🏆", title: "百寶圖鑑大宗師", desc: "集滿全部 125 件冒險寶物", check: s => (s.treasures.length >= TREASURES.length) },
  { id: "a36", cat: "收集養成", tier: "silver", reward: 250, icon: "✨", title: "遇見傳說", desc: "獲得任意 1 件傳說級寶物", check: s => TREASURES.some(t => t.rarity === "legendary" && s.treasures.includes(t.id)) },
  { id: "a37", cat: "收集養成", tier: "diamond", reward: 1000, icon: "🌈", title: "五傳說集結", desc: "收集 5 件以上傳說級寶物", check: s => TREASURES.filter(t => t.rarity === "legendary" && s.treasures.includes(t.id)).length >= 5 },
  { id: "a38", cat: "收集養成", tier: "bronze", reward: 100, icon: "🛍️", title: "初次購物", desc: "在星星商店購買 1 件裝扮或家具", check: s => ((s.ownedItems || []).length >= 1) },
  { id: "a39", cat: "收集養成", tier: "silver", reward: 250, icon: "🏠", title: "溫馨設計師", desc: "在星星商店購買 5 件以上商品", check: s => ((s.ownedItems || []).length >= 5) },
  { id: "a40", cat: "收集養成", tier: "gold", reward: 500, icon: "🏡", title: "夢幻小屋大師", desc: "買齊星星商店全部 10 件商品", check: s => ((s.ownedItems || []).length >= 10) },
  { id: "a41", cat: "收集養成", tier: "bronze", reward: 100, icon: "💞", title: "星光拍檔", desc: "星光友誼累積達 20 點", check: s => ((s.bondExp || 0) >= 20) },
  { id: "a42", cat: "收集養成", tier: "silver", reward: 250, icon: "💖", title: "靈魂好友", desc: "星光友誼累積達 60 點（5 級）", check: s => ((s.bondExp || 0) >= 60) },
  { id: "a43", cat: "習慣複習", tier: "bronze", reward: 100, icon: "🔮", title: "重溫初體驗", desc: "在重溫道場成功重溫 1 題", check: s => (s.purifiedCount >= 1) },
  { id: "a44", cat: "習慣複習", tier: "silver", reward: 250, icon: "✨", title: "迷霧清道夫", desc: "累計在重溫道場重溫 10 題", check: s => (s.purifiedCount >= 10) },
  { id: "a45", cat: "習慣複習", tier: "gold", reward: 500, icon: "🌟", title: "重溫達人", desc: "累計在重溫道場重溫 30 題", check: s => (s.purifiedCount >= 30) },
  { id: "a46", cat: "習慣複習", tier: "bronze", reward: 100, icon: "📅", title: "第一枚印章", desc: "完成 1 天每日冒險委託並蓋章", check: s => (((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 1) },
  { id: "a47", cat: "習慣複習", tier: "bronze", reward: 100, icon: "🐾", title: "三日好習慣", desc: "累計蓋滿 3 天每日印章", check: s => (((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 3) },
  { id: "a48", cat: "習慣複習", tier: "silver", reward: 250, icon: "🎖️", title: "一週全勤王", desc: "累計蓋滿 7 天每日印章", check: s => (((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 7) },
  { id: "a49", cat: "習慣複習", tier: "gold", reward: 500, icon: "🏅", title: "兩週自律達人", desc: "累計蓋滿 14 天每日印章", check: s => (((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 14) },
  { id: "a50", cat: "習慣複習", tier: "diamond", reward: 1000, icon: "🗓️", title: "月度學習之星", desc: "累計蓋滿 30 天每日印章", check: s => (((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 30) },
  { id: "a51", cat: "習慣複習", tier: "bronze", reward: 100, icon: "🎧", title: "聽力小耳朵", desc: "使用「🔊 唸題目」功能達 5 次", check: s => ((s.ttsUses || 0) >= 5) },
  { id: "a52", cat: "習慣複習", tier: "silver", reward: 250, icon: "⚖️", title: "五科均衡發展", desc: "五個科目各自至少通關 1 關", check: s => (['M1','S1','N1','H1','E1'].every(id => s.clearedStages.includes(id))) },
  { id: "a53", cat: "挑戰模式", tier: "bronze", reward: 100, icon: "🗼", title: "初探無限塔", desc: "在星光無限塔爬到第 3 層", check: s => ((s.bestTowerFloor || 0) >= 3) },
  { id: "a54", cat: "挑戰模式", tier: "silver", reward: 250, icon: "🗼", title: "星光登塔者", desc: "在星光無限塔爬到第 10 層", check: s => ((s.bestTowerFloor || 0) >= 10) },
  { id: "a55", cat: "挑戰模式", tier: "silver", reward: 250, icon: "🌌", title: "雲端挑戰者", desc: "在星光無限塔爬到第 25 層", check: s => ((s.bestTowerFloor || 0) >= 25) },
  { id: "a56", cat: "挑戰模式", tier: "diamond", reward: 1000, icon: "🌠", title: "無限塔霸主", desc: "在星光無限塔爬到第 50 層", check: s => ((s.bestTowerFloor || 0) >= 50) },
  { id: "a57", cat: "挑戰模式", tier: "bronze", reward: 100, icon: "🎮", title: "雙人初體驗", desc: "完成 1 場親子／雙人共玩模式", check: s => ((s.coopPlays || 0) >= 1) },
  { id: "a58", cat: "挑戰模式", tier: "silver", reward: 250, icon: "🤝", title: "星光雙人組", desc: "完成 5 場親子／雙人共玩模式", check: s => ((s.coopPlays || 0) >= 5) },
  { id: "a59", cat: "挑戰模式", tier: "bronze", reward: 100, icon: "🎰", title: "扭蛋首抽", desc: "在星光寶物扭蛋機抽獎 1 次", check: s => ((s.gachaPulls || 0) >= 1) },
  { id: "a60", cat: "挑戰模式", tier: "silver", reward: 250, icon: "🎟️", title: "生活獎勵達成", desc: "使用星星兌換 1 張親子現實獎勵券", check: s => (((s.redeemedVouchers || []).length) >= 1) },
  { id: "a61", cat: "戰鬥技巧", tier: "diamond", reward: 1000, icon: "📚", title: "千二學海大師", desc: "累計答對 1,200 題題目", check: s => ((s.totalCorrect || 0) >= 1200) },
  { id: "a62", cat: "戰鬥技巧", tier: "diamond", reward: 1200, icon: "👑", title: "千五題傳說賢者", desc: "累計答對 1,500 題題目", check: s => ((s.totalCorrect || 0) >= 1500) },
  // 註：a63 為早期保留空號（連同 a35b 全站維持 120 項成就）
  // === v3.7 擴充：冒險通關 (+6 -> 24) ===
  { id: "a64", cat: "冒險通關", tier: "gold", reward: 400, icon: "🌌", title: "星穹魔導王", desc: "勇者等級達到 60 級", check: s => (s.level || 1) >= 60 },
  { id: "a65", cat: "冒險通關", tier: "gold", reward: 500, icon: "🌈", title: "彩虹創世賢者", desc: "勇者等級達到 80 級", check: s => (s.level || 1) >= 80 },
  { id: "a66", cat: "冒險通關", tier: "diamond", reward: 800, icon: "👑", title: "三麗鷗宇宙大宗師", desc: "勇者等級達到滿百 100 級", check: s => (s.level || 1) >= 100 },
  { id: "a67", cat: "冒險通關", tier: "gold", reward: 400, icon: "✨", title: "初登巔峰星階", desc: "滿百後晉升巔峰星階 ★1", check: s => (s.paragonStars || 0) >= 1 },
  { id: "a68", cat: "冒險通關", tier: "diamond", reward: 800, icon: "🌠", title: "五星巔峰傳奇", desc: "巔峰星階達到 ★5 以上", check: s => (s.paragonStars || 0) >= 5 },
  { id: "a69", cat: "冒險通關", tier: "diamond", reward: 800, icon: "🐉", title: "五科魔王全制霸", desc: "五個學科皆成功擊敗過第 9 關大魔王", check: s => (s.bossFirstClearSubjects || []).length >= 5 },

  // === v3.7 擴充：戰鬥技巧 (+8 -> 22) ===
  { id: "a70", cat: "戰鬥技巧", tier: "bronze", reward: 100, icon: "🔥", title: "五連勝氣勢", desc: "達成 5 場連續過關不敗", check: s => (s.winStreak || 0) >= 5 },
  { id: "a71", cat: "戰鬥技巧", tier: "silver", reward: 200, icon: "💥", title: "十連勝無敵", desc: "達成 10 場連續過關不敗", check: s => (s.winStreak || 0) >= 10 },
  { id: "a72", cat: "戰鬥技巧", tier: "gold", reward: 400, icon: "⚡", title: "二十連勝戰神", desc: "達成 20 場連續過關不敗", check: s => (s.winStreak || 0) >= 20 },
  { id: "a73", cat: "戰鬥技巧", tier: "silver", reward: 200, icon: "📚", title: "千題知識王", desc: "累計答對題數達 1,000 題", check: s => (s.totalCorrect || 0) >= 1000 },
  { id: "a74", cat: "戰鬥技巧", tier: "gold", reward: 400, icon: "🎓", title: "兩千題大學士", desc: "累計答對題數達 2,000 題", check: s => (s.totalCorrect || 0) >= 2000 },
  { id: "a75", cat: "戰鬥技巧", tier: "diamond", reward: 800, icon: "🏛️", title: "五千題智慧殿堂", desc: "累計答對題數達 5,000 題", check: s => (s.totalCorrect || 0) >= 5000 },
  { id: "a76", cat: "戰鬥技巧", tier: "bronze", reward: 150, icon: "💎", title: "雙槽魔導師", desc: "解鎖第 2 格隨身魔導寶物槽", check: s => (s.treasureSlots || 1) >= 2 || (s.treasures || []).length >= 25 },
  { id: "a77", cat: "戰鬥技巧", tier: "gold", reward: 400, icon: "🌟", title: "四槽全開宗師", desc: "解鎖全部 4 格隨身魔導寶物槽", check: s => (s.treasureSlots || 1) >= 4 },

  // === v3.7 擴充：收集養成 (+11 -> 24) ===
  { id: "a78", cat: "收集養成", tier: "gold", reward: 400, icon: "🏺", title: "七十五寶收藏家", desc: "收集 75 件以上冒險寶物", check: s => (s.treasures || []).length >= 75 },
  { id: "a79", cat: "收集養成", tier: "gold", reward: 400, icon: "🌟", title: "十傳說降臨", desc: "收集 10 件以上傳說級寶物", check: s => TREASURES.filter(t => t.rarity === "legendary" && (s.treasures || []).includes(t.id)).length >= 10 },
  { id: "a80", cat: "收集養成", tier: "diamond", reward: 800, icon: "👑", title: "二十傳說大圓滿", desc: "集齊全部 20 件傳說級寶物", check: s => TREASURES.filter(t => t.rarity === "legendary" && (s.treasures || []).includes(t.id)).length >= 20 },
  { id: "a81", cat: "收集養成", tier: "silver", reward: 200, icon: "🌸", title: "國語寶庫達人", desc: "收集 10 件以上國語科寶物", check: s => TREASURES.filter(t => t.subject === "國語" && (s.treasures || []).includes(t.id)).length >= 10 },
  { id: "a82", cat: "收集養成", tier: "silver", reward: 200, icon: "📐", title: "數學寶庫達人", desc: "收集 10 件以上數學科寶物", check: s => TREASURES.filter(t => t.subject === "數學" && (s.treasures || []).includes(t.id)).length >= 10 },
  { id: "a83", cat: "收集養成", tier: "silver", reward: 200, icon: "🌿", title: "自然寶庫達人", desc: "收集 10 件以上自然科寶物", check: s => TREASURES.filter(t => t.subject === "自然" && (s.treasures || []).includes(t.id)).length >= 10 },
  { id: "a84", cat: "收集養成", tier: "silver", reward: 200, icon: "🧭", title: "社會寶庫達人", desc: "收集 10 件以上社會科寶物", check: s => TREASURES.filter(t => t.subject === "社會" && (s.treasures || []).includes(t.id)).length >= 10 },
  { id: "a85", cat: "收集養成", tier: "silver", reward: 200, icon: "🪄", title: "英文寶庫達人", desc: "收集 10 件以上英文科寶物", check: s => TREASURES.filter(t => t.subject === "英文" && (s.treasures || []).includes(t.id)).length >= 10 },
  { id: "a86", cat: "收集養成", tier: "gold", reward: 400, icon: "🎖️", title: "單科百寶全制霸", desc: "任意一個學科集滿全部 20 件寶物", check: s => ["國語","數學","自然","社會","英文"].some(sub => TREASURES.filter(t => t.subject === sub && (s.treasures || []).includes(t.id)).length >= 20) },
  { id: "a87", cat: "收集養成", tier: "gold", reward: 400, icon: "🖼️", title: "繪本相簿大滿貫", desc: "收集全部 8 張三麗鷗夢幻插畫卡", check: s => (s.ownedArts || []).length >= 8 },
  { id: "a88", cat: "收集養成", tier: "silver", reward: 200, icon: "✨", title: "閃耀頭像造型師", desc: "收集 3 款以上發光頭像框或 8 個稱號詞條", check: s => (s.ownedFrames || []).length >= 3 || ((s.ownedTitlePre || []).length + (s.ownedTitleSuf || []).length) >= 8 },

  // === v3.7 擴充：寵物小屋 (新分類 20 項) ===
  { id: "a89", cat: "寵物小屋", tier: "bronze", reward: 100, icon: "🥚", title: "第一位小跟班", desc: "成功孵化出第 1 隻迷你小跟班", check: s => Object.keys(s.ownedMiniPets || {}).length >= 1 },
  { id: "a90", cat: "寵物小屋", tier: "silver", reward: 200, icon: "🐾", title: "萌寵三人行", desc: "收集 3 隻以上不同的迷你小跟班", check: s => Object.keys(s.ownedMiniPets || {}).length >= 3 },
  { id: "a91", cat: "寵物小屋", tier: "diamond", reward: 800, icon: "🦄", title: "六萌寵全圖鑑", desc: "集齊全部 6 隻小屋迷你小跟班", check: s => MINI_PETS.filter(p => !p.special && (s.ownedMiniPets || {})[p.id] > 0).length >= 6 },
  { id: "a92", cat: "寵物小屋", tier: "bronze", reward: 100, icon: "✏️", title: "專屬愛的暱稱", desc: "幫任意一隻小跟班取一個專屬名字", check: s => Object.keys(s.miniPetNames || {}).length >= 1 },
  { id: "a93", cat: "寵物小屋", tier: "silver", reward: 200, icon: "⭐", title: "戰鬥應援夥伴", desc: "任意一隻小跟班升到 3 級 解鎖戰鬥追擊", check: s => Object.values(s.ownedMiniPets || {}).some(lv => lv >= 3) },
  { id: "a94", cat: "寵物小屋", tier: "gold", reward: 400, icon: "👑", title: "皇冠滿等萌寵", desc: "將任意一隻小跟班培養至 5 級 戴皇冠", check: s => Object.values(s.ownedMiniPets || {}).some(lv => lv >= 5) },
  { id: "a95", cat: "寵物小屋", tier: "diamond", reward: 800, icon: "🌟", title: "三皇冠寵物戰隊", desc: "擁有 3 隻以上 5 級 滿等戴皇冠小跟班", check: s => Object.values(s.ownedMiniPets || {}).filter(lv => lv >= 5).length >= 3 },
  { id: "a96", cat: "寵物小屋", tier: "silver", reward: 200, icon: "🏠", title: "三寵同堂小屋", desc: "解鎖第 3 個小屋寵物陪伴位", check: s => !!(s.petSlot3Unlocked || (s.unlockedRooms || []).includes("room2")) },
  { id: "a97", cat: "寵物小屋", tier: "bronze", reward: 100, icon: "🍓", title: "點心餵食達人", desc: "累計餵食小跟班 3 顆以上星光點心", check: s => (s.petFeedCount || 0) >= 3 },
  { id: "a98", cat: "寵物小屋", tier: "silver", reward: 200, icon: "💞", title: "黃金拍檔連攜", desc: "在小屋同時陪伴出任一組雙寵或三寵連攜", check: s => (typeof getActivePetBonuses === "function") ? !!getActivePetBonuses().synergy : false },
  { id: "a99", cat: "寵物小屋", tier: "bronze", reward: 100, icon: "🎁", title: "初次散步伴手禮", desc: "在小屋領取小跟班散步叼回的禮物 1 次", check: s => (s.petWalkGiftCount || 0) >= 1 },
  { id: "a100", cat: "寵物小屋", tier: "silver", reward: 250, icon: "🎒", title: "散步尋寶大豐收", desc: "累計領取小跟班散步叼寶禮物 10 次", check: s => (s.petWalkGiftCount || 0) >= 10 },
  { id: "a101", cat: "寵物小屋", tier: "silver", reward: 250, icon: "🍰", title: "甜點吧開業啦", desc: "擴建並解鎖「2 號焦糖甜點吧」", check: s => (s.unlockedRooms || []).includes("room2") },
  { id: "a102", cat: "寵物小屋", tier: "gold", reward: 400, icon: "🔭", title: "星空陽台落成", desc: "擴建並解鎖「3 號星夜觀星陽台」", check: s => (s.unlockedRooms || []).includes("room3") },
  { id: "a103", cat: "寵物小屋", tier: "silver", reward: 200, icon: "🔧", title: "室內設計大師", desc: "解鎖家具「縮放＆左右翻轉」工坊", check: s => !!s.furnWorkshopOwned },
  { id: "a104", cat: "寵物小屋", tier: "silver", reward: 200, icon: "🔮", title: "氣象魔法學徒", desc: "收集 3 種以上小屋天氣魔法球", check: s => (s.ownedWeathers || []).filter(w => w !== "none").length >= 3 },
  { id: "a105", cat: "寵物小屋", tier: "gold", reward: 400, icon: "❄️", title: "四季氣象大師", desc: "集齊全部 5 種小屋天氣魔法球", check: s => (s.ownedWeathers || []).filter(w => w !== "none").length >= 5 },
  { id: "a106", cat: "寵物小屋", tier: "bronze", reward: 100, icon: "🫖", title: "歡樂下午茶時光", desc: "在 2 號甜點吧舉辦過 1 次下午茶派對", check: s => (s.teaPartyCount || 0) >= 1 || !!s.teaPartyBuff },
  { id: "a107", cat: "寵物小屋", tier: "bronze", reward: 100, icon: "🌠", title: "向流星許個願", desc: "在 3 號觀星陽台抽過 1 次許願流星籤", check: s => (s.wishStarCount || 0) >= 1 || !!(s.lastWishDate) },
  { id: "a108", cat: "寵物小屋", tier: "silver", reward: 200, icon: "👗", title: "榮譽時尚達人", desc: "獲得任意 1 套榮譽通行證限定造型", check: s => (s.ownedHonorItems || []).length >= 1 },

  // === v3.7 擴充：習慣複習 (+6 -> 16) ===
  { id: "a109", cat: "習慣複習", tier: "silver", reward: 200, icon: "📅", title: "三週習慣養成家", desc: "累積完成每日打卡印章達 21 天", check: s => ((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 21 },
  { id: "a110", cat: "習慣複習", tier: "gold", reward: 400, icon: "🗓️", title: "四十五天自律勇者", desc: "累積完成每日打卡印章達 45 天", check: s => ((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 45 },
  { id: "a111", cat: "習慣複習", tier: "diamond", reward: 800, icon: "🏅", title: "雙月學習傳奇", desc: "累積完成每日打卡印章達 60 天", check: s => ((s.daily && s.daily.stampedDates) ? s.daily.stampedDates.length : 0) >= 60 },
  { id: "a112", cat: "習慣複習", tier: "bronze", reward: 150, icon: "📜", title: "首次每週大委託", desc: "完成並領取 1 項每週大委託獎勵", check: s => (s.weeklyQuestsDone || 0) >= 1 },
  { id: "a113", cat: "習慣複習", tier: "silver", reward: 300, icon: "🏆", title: "週委託常勝軍", desc: "累計完成並領取 4 項以上每週大委託", check: s => (s.weeklyQuestsDone || 0) >= 4 },
  { id: "a114", cat: "習慣複習", tier: "gold", reward: 400, icon: "✨", title: "百題重溫大挑戰", desc: "累計在重溫道場成功重溫 100 題", check: s => (s.purifiedCount || 0) >= 100 },

  // === v3.7 擴充：挑戰模式 (+6 -> 14) ===
  { id: "a115", cat: "挑戰模式", tier: "bronze", reward: 100, icon: "📖", title: "英文單字建庫師", desc: "在英文單字道場建立至少 1 組單字卡組", check: s => (s.vocabDecks || []).length >= 1 },
  { id: "a116", cat: "挑戰模式", tier: "silver", reward: 200, icon: "🎧", title: "雙語道場達人", desc: "在英文單字道場完成至少 1 組牌組特訓", check: s => (s.vocabDecks || []).some(d => d && d.badges && Object.values(d.badges).some(Boolean)) },
  { id: "a117", cat: "挑戰模式", tier: "bronze", reward: 150, icon: "📸", title: "AI 副本初體驗", desc: "通關任意 1 次 AI 拍照專屬練習副本", check: s => (s.dungeons || []).some(d => d && d.cleared) },
  { id: "a118", cat: "挑戰模式", tier: "silver", reward: 300, icon: "🗺️", title: "副本征服專家", desc: "累計通關 AI 專屬副本達 5 次以上", check: s => (s.dungeons || []).reduce((acc, d) => acc + ((d && d.plays) ? d.plays : 0), 0) >= 5 },
  { id: "a119", cat: "挑戰模式", tier: "gold", reward: 400, icon: "🗼", title: "星光塔三十層", desc: "在星光無限塔突破第 30 層", check: s => (s.bestTowerFloor || 0) >= 30 },
  { id: "a120", cat: "挑戰模式", tier: "diamond", reward: 800, icon: "🌌", title: "星光塔四十層賢者", desc: "在星光無限塔突破第 40 層", check: s => (s.bestTowerFloor || 0) >= 40 },
  // === v6.22.2 擴充：圖書館探索 (+6)、寵物小屋 (+5)、收集養成 (+1) 共 +12 項（+1,950⭐） ===
  { id: "a121", cat: "圖書館探索", tier: "bronze", reward: 50, icon: "📖", title: "圖書館小讀者", desc: "在星光圖書館累計認識 10 種知識條目", check: s => getLibraryAchStats(s).totalSeen >= 10 },
  { id: "a122", cat: "圖書館探索", tier: "silver", reward: 100, icon: "🧭", title: "跨冊探索家", desc: "6 冊圖鑑每一冊都至少認識 1 種條目", check: s => getLibraryAchStats(s).exploredBooks >= 6 },
  { id: "a123", cat: "圖書館探索", tier: "silver", reward: 150, icon: "📚", title: "繪本知識達人", desc: "6 冊合計累計認識 50 種知識條目", check: s => getLibraryAchStats(s).totalSeen >= 50 },
  { id: "a124", cat: "圖書館探索", tier: "gold", reward: 250, icon: "🎓", title: "百科小博士", desc: "6 冊合計累計認識 100 種知識條目", check: s => getLibraryAchStats(s).totalSeen >= 100 },
  { id: "a125", cat: "圖書館探索", tier: "gold", reward: 250, icon: "🌟", title: "單冊星光大滿貫", desc: "任意 1 冊圖鑑達到 100% 全收集", check: s => getLibraryAchStats(s).fullBooks >= 1 },
  { id: "a126", cat: "圖書館探索", tier: "diamond", reward: 400, icon: "👑", title: "星光圖書館館長", desc: "全部 6 冊 192 種知識全收集", check: s => getLibraryAchStats(s).fullBooks >= 6 },
  { id: "a127", cat: "寵物小屋", tier: "bronze", reward: 50, icon: "📸", title: "第一張小屋拍立得", desc: "拍下並收藏第 1 張拍立得到展示櫃", check: s => Array.isArray(s.showcasePhotos) && s.showcasePhotos.length >= 1 },
  { id: "a128", cat: "寵物小屋", tier: "silver", reward: 150, icon: "🖼️", title: "溫馨回憶相片牆", desc: "展示櫃麻繩相片牆掛滿 6 張拍立得", check: s => Array.isArray(s.showcasePhotos) && s.showcasePhotos.length >= 6 },
  { id: "a129", cat: "寵物小屋", tier: "bronze", reward: 50, icon: "🫖", title: "午茶故事初聽", desc: "解鎖特別下午茶館第 1 篇角色故事", check: s => Array.isArray(s.afternoonTeaCollected) && s.afternoonTeaCollected.length >= 1 },
  { id: "a130", cat: "寵物小屋", tier: "silver", reward: 100, icon: "🍰", title: "午茶常客", desc: "解鎖特別下午茶館累計 6 篇故事", check: s => Array.isArray(s.afternoonTeaCollected) && s.afternoonTeaCollected.length >= 6 },
  { id: "a131", cat: "寵物小屋", tier: "gold", reward: 250, icon: "✨", title: "午茶典藏全集", desc: "解鎖特別下午茶館全部 18 篇故事", check: s => Array.isArray(s.afternoonTeaCollected) && s.afternoonTeaCollected.length >= 18 },
  { id: "a132", cat: "收集養成", tier: "silver", reward: 150, icon: "🌈", title: "秘密基地好夥伴", desc: "星光友誼達到 10 級 滿級", check: s => (s.bondExp || 0) >= 1500 }
];

// --- HERO_EQUIP_ANCHORS ---
const HERO_EQUIP_ANCHORS = {
  purin: {
    hat_crown:        "top:-14%; left:52%; width:48%; transform:translateX(-50%) rotate(-3deg); z-index:12;",
    hat_ribbon:       "top:-20%; left:52%; width:60%; transform:translateX(-50%) rotate(-4deg); z-index:12;",
    purin_beret:      "top:-11%; left:53%; width:54%; transform:translateX(-50%) rotate(-3deg); z-index:12;",
    purin_bow:        "top:48%; left:49%; width:34%; transform:translateX(-50%); z-index:12;",
    purin_wings:      "top:16%; left:-24%; width:148%; z-index:1;",
    wand_star:        "top:10%; left:-6%; width:42%; transform:rotate(-24deg); z-index:12;",
    wand_lollipop:    "top:6%; left:-8%; width:44%; transform:rotate(-24deg); z-index:12;",
    wand_pudding:     "top:8%; left:-4%; width:44%; transform:rotate(-18deg); z-index:12;"
  },
  pochacco: {
    hat_crown:              "top:-10%; left:50%; width:44%; transform:translateX(-50%); z-index:12;",
    hat_ribbon:             "top:-16%; left:50%; width:56%; transform:translateX(-50%) rotate(-2deg); z-index:12;",
    pochacco_goggles:       "top:1%; left:50%; width:42%; transform:translateX(-50%); z-index:12;",
    pochacco_bowtie:        "top:56%; left:50%; width:30%; transform:translateX(-50%); z-index:12;",
    pochacco_wings:         "top:26%; left:-16%; width:132%; z-index:1;",
    pochacco_shield_cloud:  "top:47%; left:64%; width:39%; z-index:12;",
    pochacco_shield_knight: "top:47%; left:63%; width:41%; z-index:12;",
    pochacco_shield_star:   "top:47%; left:64%; width:39%; z-index:12;"
  },
  cinnamon: {
    hat_crown:              "top:19%; left:51%; width:36%; transform:translateX(-50%); z-index:12;",
    hat_ribbon:             "top:16%; left:51%; width:44%; transform:translateX(-50%) rotate(-3deg); z-index:12;",
    cinnamon_hat:           "top:18%; left:51%; width:42%; transform:translateX(-50%) rotate(3deg); z-index:12;",
    cinnamon_cape:          "top:55%; left:50%; width:30%; transform:translateX(-50%); z-index:12;",
    cinnamon_wings:         "top:25%; left:-14%; width:128%; z-index:1;",
    cinnamon_sword_cloud:   "top:6%; left:72%; width:30%; --rot:10deg; z-index:2;",
    cinnamon_sword_star:    "top:6%; left:72%; width:30%; --rot:10deg; z-index:2;",
    cinnamon_sword_rainbow: "top:6%; left:72%; width:30%; --rot:10deg; z-index:2;"
  }
};

// --- SKIN_EQUIP_OFFSETS ---
const SKIN_EQUIP_OFFSETS = {
  purin: {
    academy:  { hat: { dx: -1, dy: 5, scale: 0.96 }, wand: { dx: 4, dy: 6, scale: 0.96 }, chest: { dx: 0, dy: 2, scale: 0.95 }, wings: { dx: 0, dy: 2, scale: 0.96 } },
    beach:    { hat: { dx: -1, dy: 6, scale: 0.94 }, wand: { dx: 6, dy: 8, scale: 0.95 }, chest: { dx: 0, dy: 2, scale: 0.94 }, wings: { dx: 0, dy: 2, scale: 0.94 } },
    space:    { hat: { dx: 2, dy: -2, scale: 0.88 }, wand: { dx: 3, dy: 6, scale: 0.96 }, chest: { dx: 1, dy: 3, scale: 0.92 }, wings: { dx: 0, dy: 3, scale: 0.96 } },
    yukata:   { hat: { dx: -1, dy: 6, scale: 0.94 }, wand: { dx: 7, dy: 8, scale: 0.94 }, chest: { dx: 0, dy: 2, scale: 0.92 }, wings: { dx: 0, dy: 2, scale: 0.92 } },
    camping:  { hat: { dx: -2, dy: 4, scale: 0.94 }, wand: { dx: 4, dy: 7, scale: 0.95 }, chest: { dx: 0, dy: 2, scale: 0.94 }, wings: { dx: 0, dy: 2, scale: 0.96 } },
    festival: { hat: { dx: -5, dy: 5, scale: 0.92 }, wand: { dx: 6, dy: 8, scale: 0.94 }, chest: { dx: -2, dy: 2, scale: 0.92 }, wings: { dx: -2, dy: 2, scale: 0.92 } }
  },
  pochacco: {
    academy:  { hat: { dx: 2, dy: 5, scale: 0.94 }, wand: { dx: -4, dy: 2, scale: 0.94 }, chest: { dx: 1, dy: 2, scale: 0.94 }, wings: { dx: 0, dy: 2, scale: 0.92 } },
    beach:    { hat: { dx: 4, dy: 6, scale: 0.94 }, wand: { dx: -2, dy: 2, scale: 0.95 }, chest: { dx: 2, dy: 2, scale: 0.94 }, wings: { dx: 0, dy: 2, scale: 0.94 } },
    space:    { hat: { dx: 2, dy: -2, scale: 0.86 }, wand: { dx: -4, dy: 2, scale: 0.92 }, chest: { dx: 1, dy: 3, scale: 0.92 }, wings: { dx: 0, dy: 3, scale: 0.92 } },
    yukata:   { hat: { dx: 3, dy: 6, scale: 0.92 }, wand: { dx: -4, dy: 3, scale: 0.92 }, chest: { dx: 1, dy: 2, scale: 0.92 }, wings: { dx: 0, dy: 2, scale: 0.92 } },
    camping:  { hat: { dx: 3, dy: 4, scale: 0.92 }, wand: { dx: -2, dy: 3, scale: 0.94 }, chest: { dx: 1, dy: 2, scale: 0.94 }, wings: { dx: 0, dy: 2, scale: 0.94 } },
    festival: { hat: { dx: 0, dy: 5, scale: 0.94 }, wand: { dx: -4, dy: 2, scale: 0.94 }, chest: { dx: 0, dy: 2, scale: 0.92 }, wings: { dx: 0, dy: 2, scale: 0.92 } }
  },
  cinnamon: {
    academy:  { hat: { dx: -1, dy: -2, scale: 0.96 }, wand: { dx: 0, dy: 0, scale: 0.96 }, chest: { dx: 0, dy: 1, scale: 0.94 }, wings: { dx: 0, dy: 2, scale: 0.96 } },
    beach:    { hat: { dx: -1, dy: -7, scale: 0.92 }, wand: { dx: 0, dy: 0, scale: 0.94 }, chest: { dx: 0, dy: 3, scale: 0.92 }, wings: { dx: 0, dy: 5, scale: 0.95 } },
    space:    { hat: { dx: -1, dy: -2, scale: 0.96 }, wand: { dx: 0, dy: 0, scale: 0.95 }, chest: { dx: 0, dy: 1, scale: 0.92 }, wings: { dx: 0, dy: 2, scale: 0.96 } },
    yukata:   { hat: { dx: -3, dy: -2, scale: 0.92 }, wand: { dx: 0, dy: 0, scale: 0.95 }, chest: { dx: 0, dy: 2, scale: 0.92 }, wings: { dx: 0, dy: 3, scale: 0.95 } },
    camping:  { hat: { dx: -1, dy: -7, scale: 0.92 }, wand: { dx: 0, dy: 0, scale: 0.94 }, chest: { dx: 0, dy: 2, scale: 0.92 }, wings: { dx: 0, dy: 5, scale: 0.95 } },
    festival: { hat: { dx: -2, dy: -3, scale: 0.92 }, wand: { dx: 0, dy: 0, scale: 0.95 }, chest: { dx: 0, dy: 2, scale: 0.92 }, wings: { dx: 0, dy: 4, scale: 0.95 } }
  }
};

// --- SKIN_CONFLICT_SLOTS ---
const SKIN_CONFLICT_SLOTS = {
  purin:    { academy: ["chest"], beach: ["hat", "chest"], space: ["hat", "chest"], yukata: ["hat", "chest"], camping: ["hat", "chest"], festival: ["hat", "chest"] },
  pochacco: { academy: ["chest"], beach: ["hat", "chest"], space: ["hat", "chest"], yukata: ["hat", "chest"], camping: ["hat", "chest"], festival: ["hat", "chest"] },
  cinnamon: { academy: ["chest"], beach: ["hat", "chest"], space: ["chest"], yukata: ["hat", "chest"], camping: ["hat", "chest"], festival: ["hat", "chest"] }
};

// --- BOSS_DIALOGUES ---
const BOSS_DIALOGUES = {
  intro: [
    {"speaker": "魔王", "line": "哼哼～想要拿到我的星光鑰匙，先接下這場知識大挑戰吧！"},
    {"speaker": "布丁狗", "line": "別怕！帕恰狗，我們一起用平時練習的實力打敗他！"},
    {"speaker": "魔王", "line": "聽說你們連普通級和菁英級都過了？但我的題目可沒那麼簡單喔！"},
    {"speaker": "帕恰狗", "line": "只要冷靜看清楚題目，我們雙犬小隊一定沒問題！"},
    {"speaker": "魔王", "line": "歡迎來到我的城堡！答對越多題，我的力量就會越弱喔～"},
    {"speaker": "魔王", "line": "準備好了嗎？把課本裡的知識和算式通通拿出來吧！"},
    {"speaker": "布丁狗", "line": "剛才吃了一個大布丁，我現在能量滿滿！衝呀～"},
    {"speaker": "魔王", "line": "這座城堡的守護謎題已經百年沒人解開了，你們敢挑戰嗎？"},
    {"speaker": "帕恰狗", "line": "盾牌準備好、提示小精靈也待命了，隨時可以開始！"},
    {"speaker": "魔王", "line": "小心喔！答錯雖然不會失敗，但可是會被我笑一下的呢～"},
    {"speaker": "魔王", "line": "讓我看看五年級前最強的四年級小勇者究竟有多厲害！"},
    {"speaker": "布丁狗", "line": "只要連續答對 5 題，我們就能發動雙星合體大招喔！"},
    {"speaker": "魔王", "line": "城堡裡藏著閃亮寶物，只有真正的知識勇者才帶得走！"},
    {"speaker": "帕恰狗", "line": "深呼吸，一題一題慢慢算、慢慢看，我們一定會贏！"},
    {"speaker": "魔王", "line": "我的水晶球顯示……你們今天運氣不錯，但實力夠不夠呢？"},
    {"speaker": "魔王", "line": "把你們收集的寶物力量全部展現出來給我看吧！"},
    {"speaker": "布丁狗", "line": "帽子戴正、魔杖拿好，布丁狗隊長準備出擊！"},
    {"speaker": "魔王", "line": "別以為用「刪錯」或「唸題目」就能輕鬆過關，出招吧！"},
    {"speaker": "帕恰狗", "line": "不管遇到哪一科的題目，我們都會互相幫忙的！"},
    {"speaker": "魔王", "line": "這場對決的勝利者，將會寫進三麗鷗王國的榮耀史冊裡！"}
  ],
  win: [
    {"speaker": "魔王", "line": "哇啊～太厲害了！我甘拜下風，這把知識鑰匙送給你們！"},
    {"speaker": "布丁狗", "line": "耶！我們辦到了！帕恰狗，擊掌慶祝一下吧～"},
    {"speaker": "魔王", "line": "沒想到四年級的你們這麼聰明，連我的終極謎題都解開了！"},
    {"speaker": "帕恰狗", "line": "太棒了！平時多練習果然沒有白費，好開心喔！"},
    {"speaker": "魔王", "line": "好耀眼的星光力量！看來你們離大賢者又更近一步了呢！"},
    {"speaker": "魔王", "line": "嗚嗚～雖然輸了，但能看到這麼棒的答題表現真的很開心！"},
    {"speaker": "布丁狗", "line": "耶！收工回家去冒險小屋休息吃點心囉！"},
    {"speaker": "魔王", "line": "你們的默契真是無人能敵！下次我會出更有趣的題目等你們！"},
    {"speaker": "帕恰狗", "line": "呼～好險有好好檢查題目，大獲全勝！"},
    {"speaker": "魔王", "line": "恭喜通關！城堡的寶庫已經為你們敞開大門啦！"},
    {"speaker": "魔王", "line": "真是精彩的一戰！記得去「冒險手冊」看看有沒有解鎖新成就喔！"},
    {"speaker": "布丁狗", "line": "閃亮亮的星星到手！又可以去商店買喜歡的家具了～"},
    {"speaker": "魔王", "line": "看來我的守護任務圓滿達成了，你們是真正優秀的小勇者！"},
    {"speaker": "帕恰狗", "line": "謝謝大家的幫忙！我們會繼續往下一座城堡邁進的！"},
    {"speaker": "魔王", "line": "連我最得意的壓軸題都被你們答對了，佩服佩服！"},
    {"speaker": "魔王", "line": "帶著這份勇氣與知識，繼續去挑戰更高難度的關卡吧！"},
    {"speaker": "布丁狗", "line": "只要不放棄，每一題都能變成我們的力量！"},
    {"speaker": "魔王", "line": "好吧～這次算你們贏，下次來找我泡茶順便再切磋幾題吧！"},
    {"speaker": "帕恰狗", "line": "耶！完美防守加上強力攻擊，今天的我們超帥氣！"},
    {"speaker": "魔王", "line": "向最強的布丁狗與帕恰狗致敬！祝你們冒險順利！"}
  ]
};

// --- BAG_ITEMS ---
const BAG_ITEMS = [
  { id: "item_candy", icon: "🍬", img: "./assets/images/icons/icon_cot_candy.webp", name: "雙倍幸運糖", price: 150, desc: "在戰鬥中使用，本場通關獲得星星額外雙倍！" },
  { id: "item_shield", icon: "🛡️", img: "./assets/images/icons/icon_train_shield.webp", name: "黃金備用盾", price: 100, desc: "在戰鬥中使用，立刻回復 +2（滿血後會轉為 🛡️ 護盾，最多疊至 3 顆 🛡️）！" },
  { id: "item_skip", icon: "⚡", img: "./assets/images/icons/icon_mode_blitz.webp", name: "必勝跳題卡", price: 200, desc: "遇到難題時使用，直接算答對並跳出詳細解析！" }
];

// --- PET_QUOTES ---
const PET_QUOTES = [
  "主人今天超棒的！💕",
  "一起去喝焦糖奶茶吧～🍮",
  "算數學難不倒我們！✨",
  "最喜歡跟主人一起冒險了！🐾",
  "多看一次解析就會記起來喔！📖",
  "再接再厲，朝向 50 級 出發！🌟"
];

// --- ART_CARDS ---
const ART_CARDS = [
  { id: "art1", rarity: "R",   title: "🍮 焦糖布丁甜點派對", img: "./assets/art1.webp", story: "闖關結束後，布丁狗與帕恰狗最愛一起分享大份的草莓鮮奶油焦糖布丁！" },
  { id: "art2", rarity: "R",   title: "🌸 櫻花樹下春日野餐", img: "./assets/art2.webp", story: "微風吹落粉紅櫻花瓣，鋪開格子野餐墊，一起享用美味三明治與果汁。" },
  { id: "art3", rarity: "R",   title: "🏖️ 海邊夏日衝浪冒險", img: "./assets/art3.webp", story: "陽光、沙堡與星星泳圈！兩隻小狗狗在碧藍海邊度過最清涼的夏天。" },
  { id: "art4", rarity: "SR",  title: "🏕️ 森林星空營火露營", img: "./assets/art4.webp", story: "在滿天流星與微笑彎月下烤棉花糖，夜晚的冒險故事怎麼說也說不完！" },
  { id: "art5", rarity: "SR",  title: "♨️ 暖呼呼柚子溫泉泡湯", img: "./assets/art5.webp", story: "飄雪的冬天泡進香噴噴的柚子露天溫泉，頭頂折好的小毛巾超療癒～" },
  { id: "art6", rarity: "SR",  title: "📚 魔法圖書館讀書時光", img: "./assets/art6.webp", story: "坐在星星抱枕上翻開發光魔法書，每次學習都像展開一場奇妙旅程！" },
  { id: "art7", rarity: "SSR", title: "🌈 彩虹雲端城堡大冒險", img: "./assets/art7.webp", story: "乘著蓬鬆白雲飛越閃亮彩虹，朝向夢幻的星光知識城堡全速前進！" },
  { id: "art8", rarity: "SSR", title: "🎄 冬日雪人聖誕派對", img: "./assets/art8.webp", story: "一起替小雪人插上紅蘿蔔鼻子，聖誕樹下藏著滿滿的驚喜禮物盒！" }
];

// --- COTTAGE_THEMES ---
const COTTAGE_THEMES = [
  { id: "bg_default",      name: "🏠 粉彩溫馨小屋",   shortIcon: "🏠", shortName: "溫馨小屋",     teaName: "🍰 溫馨下午茶派對", wishName: "🌠 小屋許願流星籤", price: 0,    img: ASSETS.cottageBg, desc: "經典的粉紅蕾絲窗簾與溫暖木質地板小屋。" },
  { id: "bg_dessert_cafe", name: "🍰 焦糖布丁甜點吧", shortIcon: "🍰", shortName: "甜點吧",   teaName: "🍰 焦糖下午茶派對", wishName: "🌠 甜點許願流星籤", price: 0, roomOnly: "room2", img: ASSETS.room_dessert_cafe, desc: "解鎖 2 號焦糖甜點吧附贈的專屬溫暖甜點咖啡廳背景！" },
  { id: "bg_star_balcony", name: "🔭 星夜觀星陽台",   shortIcon: "🔭", shortName: "觀星台",   teaName: "✨ 星夜下午茶派對", wishName: "🌠 觀星許願流星籤", price: 0, roomOnly: "room3", img: ASSETS.room_star_balcony, desc: "解鎖 3 號星夜觀星陽台附贈的專屬流星夜景背景！" },
  { id: "bg_camping",      name: "🏕️ 星空露營營地",   shortIcon: "🏕️", shortName: "星空營地", teaName: "🏕️ 營火野餐下午茶", wishName: "🌠 營地許願流星籤", price: 2000, img: "./assets/bg_camping.webp", desc: "夢幻紫藍星空、小帳篷與溫馨木棧板草地營地！" },
  { id: "bg_seaside",      name: "🏖️ 海邊甜點咖啡廳", shortIcon: "🏖️", shortName: "海邊咖啡", teaName: "🏖️ 海風下午茶派對", wishName: "🌠 海濱許願流星籤", price: 2500, img: "./assets/bg_seaside.webp", desc: "陽光閃耀的藍海露台，隨時吹海風吃下午茶！" },
  { id: "bg_pajama",       name: "🌙 星夜雲朵睡衣派對", shortIcon: "🌙", shortName: "睡衣派對", teaName: "🌙 雲朵睡衣茶會", wishName: "🌠 夢境許願流星籤", price: 0, honorOnly: true, img: ASSETS.honor_bg_pajama, desc: "星夜雲朵與暖黃串燈的夢幻睡衣派對小屋！（榮譽通行證限定，持有 +5% 經驗）" },
  { id: "bg_sakura",       name: "🌸 櫻花和風茶室",   shortIcon: "🌸", shortName: "櫻花茶室", teaName: "🌸 櫻花和風茶會",   wishName: "🌠 櫻夜許願流星籤", price: 3000, img: "./assets/bg_sakura.webp", desc: "推開和室拉門就是滿開粉紅櫻花與清爽榻榻米！" }
];

// --- HOME_STAGES ---
const HOME_STAGES = [
  { id: "stage_default", reqLv: 1,   leadBottom: 25, partnerBottom: 31, icon: "🎀", name: "粉紅星光布幕舞台", img: "./assets/stage_default.webp?v=3", desc: "經典粉紅蕾絲窗簾與夢幻星空大舞台" },
  { id: "stage_lv10",    reqLv: 10,  leadBottom: 26, partnerBottom: 34, icon: "🌼", name: "向日葵花田音樂台", img: "./assets/stage_lv10.webp?v=3",  desc: "10 級 解鎖！陽光藍天與金黃花海露天舞台" },
  { id: "stage_lv20",    reqLv: 20,  leadBottom: 26, partnerBottom: 33, icon: "🎪", name: "夢幻馬戲團歡樂棚", img: "./assets/stage_lv20.webp?v=3",  desc: "20 級 解鎖！粉彩條紋帳篷與氣球彩旗舞台" },
  { id: "stage_lv30",    reqLv: 30,  leadBottom: 36, partnerBottom: 40, icon: "🍭", name: "彩虹糖果巡遊花車", img: "./assets/stage_lv30.webp?v=4",  desc: "30 級 解鎖！彩虹拱門與奶油花車大遊行" },
  { id: "stage_lv40",    reqLv: 40,  leadBottom: 26, partnerBottom: 33, icon: "🐚", name: "珍珠貝殼海洋舞台", img: "./assets/stage_lv40.webp?v=3",  desc: "40 級 解鎖！夢幻珊瑚泡泡與發光大珍珠台" },
  { id: "stage_lv50",    reqLv: 50,  leadBottom: 27, partnerBottom: 34, icon: "🏰", name: "星光城堡紅毯殿堂", img: "./assets/stage_lv50.webp?v=3",  desc: "50 級 解鎖！水晶吊燈與皇家星光紅毯殿堂" },
  { id: "stage_lv60",    reqLv: 60,  leadBottom: 26, partnerBottom: 32, icon: "🌙", name: "月亮秋千夜空劇場", img: "./assets/stage_lv60.webp?v=3",  desc: "60 級 解鎖！彎月舞台、暖黃天燈與螢火蟲" },
  { id: "stage_lv70",    reqLv: 70,  leadBottom: 26, partnerBottom: 32, icon: "❄️", name: "水晶極光冰晶殿",   img: "./assets/stage_lv70.webp?v=3",  desc: "70 級 解鎖！夢幻北極光與冰晶雪花圓台" },
  { id: "stage_lv80",    reqLv: 80,  leadBottom: 25, partnerBottom: 31, icon: "🚂", name: "銀河星光特快車站", img: "./assets/stage_lv80.webp?v=3",  desc: "80 級 解鎖！行駛在銀河雲海的星空月台" },
  { id: "stage_lv90",    reqLv: 90,  leadBottom: 27, partnerBottom: 34, icon: "🌈", name: "雲端彩虹奇蹟神殿", img: "./assets/stage_lv90.webp?v=3",  desc: "90 級 解鎖！雲海之上的彩虹極光水晶圓環" },
  { id: "stage_lv100",   reqLv: 100, leadBottom: 26, partnerBottom: 32, icon: "👑", name: "三麗鷗宇宙星穹殿", img: "./assets/stage_lv100.webp?v=3", desc: "100 級 滿等終極榮耀！金色星座與流星雨" }
];

// --- ROOM_SIGN_ICONS ---
const ROOM_SIGN_ICONS = ["🏠", "🍰", "🔭", "🌸", "🏖️", "🏕️", "🌙", "⭐", "🍮", "🎀", "pet_dog", "pet_mint", "pet_pink"];

// --- ROOM_SIGN_UNLOCK_COST ---
const ROOM_SIGN_UNLOCK_COST = 500;

// --- MINI_PETS ---
const MINI_PETS = [
  {
    id: "pet_hood_dog", icon: "🐾", emblemImg: "./assets/images/icons/icon_emblem_dog.webp", name: "戴帽小汪", rarity: "SR",
    img: ASSETS.pet_hood_dog,
    portraitImg: ASSETS.pet_dog_portrait,
    skillDesc: "戰鬥經驗 +2%／級（滿 +10%）｜3 級汪汪追擊｜5 級友誼 +2",
    lv1Skill: "戰鬥經驗 +2%／級（5 級達 +10%）",
    lv3Skill: "戰鬥 3 連對發動「汪汪追擊」助陣攻擊",
    lv5Skill: "👑 滿等覺醒：每場通關額外 +2 星光友誼",
    synergyHint: "三寵：與「薄荷倉鼠＋龍貓」湊【毛絨三寶派對】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配薄荷倉鼠【汪鼠黃金拍檔】／龍貓【貝雷帽探險隊】／草莓貓【貓狗好朋友】！",
    synergyHintWithSister: "三寵：與「薄荷倉鼠＋龍貓」湊【毛絨三寶派對】、與「薄荷倉鼠＋粉紅倉倉」湊【汪汪與倉鼠姊妹】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配薄荷倉鼠【汪鼠黃金拍檔】／龍貓【貝雷帽探險隊】／草莓貓【貓狗好朋友】！",
    desc: "戴著棕白小狗毛絨帽的熱血小白汪，最愛跟在布丁狗身旁衝鋒冒險！",
    quote: "汪嗚～戴著毛絨帽帽好暖和，我們一起去冒險吧！",
    maxQuote: "👑 汪汪！我已經是滿等皇家小汪了，永遠守護主人開心冒險！"
  },
  {
    id: "pet_mint_hamster", icon: "🐹", emblemImg: "./assets/images/icons/icon_emblem_mint_hamster.webp", name: "薄荷緞帶小倉鼠", rarity: "SR",
    img: ASSETS.pet_mint_hamster,
    portraitImg: ASSETS.pet_hamster_mint_portrait,
    skillDesc: "戰鬥星星 +2%／級（滿 +10%）｜3 級頰囊抖星星｜5 級叼寶 +15⭐",
    lv1Skill: "戰鬥星星 +2%／級（5 級達 +10%）",
    lv3Skill: "戰鬥 3 連對發動「頰囊抖星星」額外撒星",
    lv5Skill: "👑 滿等覺醒：小屋散步叼寶額外 +15 ⭐",
    synergyHint: "三寵：與「小汪＋龍貓」湊【毛絨三寶派對】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配小汪【汪鼠黃金拍檔】／龍貓【蓬鬆毛球茶會】／星光鴨【點心尋寶隊】！（偷偷說：升到 2 級回小屋會有神秘家人來作客喔！）",
    synergyHintWithSister: "三寵：與「小汪＋粉紅倉倉」湊【汪汪與倉鼠姊妹】、與「小汪＋龍貓」湊【毛絨三寶派對】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配粉紅倉倉【倉鼠姊妹花】／小汪【汪鼠黃金拍檔】／龍貓【蓬鬆毛球茶會】／星光鴨【點心尋寶隊】！",
    desc: "戴著緞帶的薄荷小倉鼠，圓滾滾頰囊裡總是藏著閃亮亮的小星星！",
    quote: "吱吱～把幸運小星星送給你，答題一定全對！",
    maxQuote: "👑 吱吱吱！滿等頰囊裝滿超級星光，星星源源不絕送給主人！"
  },
  {
    id: "pet_chinchilla", icon: "💜", emblemImg: "./assets/images/icons/icon_emblem_chinchilla.webp", name: "薰衣草小龍貓", rarity: "SR",
    img: ASSETS.pet_chinchilla,
    portraitImg: ASSETS.pet_chinchilla_portrait,
    skillDesc: "全科攻擊 +1%／級＋孵蛋 +5%／級｜3 級星尾追擊｜5 級攻擊再 +3%",
    lv1Skill: "全科攻擊 +1%／級 ＋ 孵蛋進度 +5%／級",
    lv3Skill: "戰鬥 3 連對發動「星尾追擊＋加速孵蛋」",
    lv5Skill: "👑 滿等覺醒：全科攻擊再額外 +3%（合計 +8%）",
    synergyHint: "三寵：與「小汪＋薄荷倉鼠」湊【毛絨三寶派對】、與「草莓貓＋星光鴨」湊【萌寵星光茶會】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配薄荷倉鼠【蓬鬆毛球茶會】／小汪【貝雷帽探險隊】！",
    desc: "戴著粉紅薰衣草貝雷帽與奶油針織圍巾的蓬鬆小龍貓，尾巴軟綿綿的！",
    quote: "咪嗚～圍著暖暖圍巾陪你讀書，蓬鬆大尾巴給你加油！",
    maxQuote: "👑 咪嗚！滿等薰衣草星塵綻放中，答題跟孵蛋都會超順利喔！"
  },
  {
    id: "pet_berry_cat", icon: "🐱", emblemImg: "./assets/images/icons/icon_t_strawberry.webp", name: "草莓貝雷小貓咪", rarity: "R",
    img: ASSETS.pet_berry_cat,
    portraitImg: ASSETS.pet_berry_cat_portrait,
    skillDesc: "關卡掉寶率 +1%／級（滿 +5%）｜3 級星爪追擊｜5 級掉寶再 +3%",
    lv1Skill: "關卡掉寶率 +1%／級（5 級達 +5%）",
    lv3Skill: "戰鬥 3 連對發動「星爪追擊」助陣攻擊",
    lv5Skill: "👑 滿等覺醒：關卡掉寶率再額外 +3%（合計 +8%）",
    synergyHint: "三寵：與「星光鴨＋龍貓」湊【萌寵星光茶會】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配小汪【貓狗好朋友】／星光鴨【貓鴨午茶小隊】！",
    desc: "戴著粉紅草莓帽與金鈴鐺的奶油小貓，走起路來叮噹作響！",
    quote: "喵嗚～鈴鐺響起來代表好運掉寶降臨囉！",
    maxQuote: "👑 喵嗚～滿等幸運金鈴響不停，傳說寶物快快掉出來吧！"
  },
  {
    id: "pet_cloud_duck", icon: "🐥", emblemImg: "./assets/images/icons/icon_emblem_duck.webp", name: "星光領巾小鴨鴨", rarity: "R",
    img: ASSETS.pet_cloud_duck,
    portraitImg: ASSETS.pet_cloud_duck_portrait,
    skillDesc: "通關友誼 +1／級（滿 +5）｜3 級元氣應援｜5 級戰鬥星星 +2%",
    lv1Skill: "通關星光友誼 +1／級（5 級達 +5）",
    lv3Skill: "戰鬥 3 連對發動「元氣應援」加油鼓舞",
    lv5Skill: "👑 滿等覺醒：戰鬥獲得星星額外 +2%",
    synergyHint: "三寵：與「草莓貓＋龍貓」湊【萌寵星光茶會】、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：配薄荷倉鼠【點心尋寶隊】／草莓貓【貓鴨午茶小隊】！",
    desc: "圍著天藍星星領巾的元氣小鴨，答對題目會開心拍翅膀！",
    quote: "呱呱！你剛剛的表現超級棒，繼續加油！",
    maxQuote: "👑 呱呱呱！滿等元氣小鴨全力應援，我們的默契天下無敵！"
  },
  {
    id: "pet_star_unicorn", icon: "🦄", emblemImg: "./assets/images/icons/icon_emblem_unicorn.webp", name: "星夜魔導小獨角獸", rarity: "SSR",
    img: ASSETS.pet_star_unicorn,
    portraitImg: ASSETS.pet_star_unicorn_portrait,
    skillDesc: "答對攻擊 +2／級＋星星 +1%／級｜3 級魔杖追擊｜5 級開局愛心護盾 +1",
    lv1Skill: "答對攻擊 +2／級（5 級達 +10）＋ 戰鬥星星 +1%／級（5 級達 +5%）",
    lv3Skill: "戰鬥 3 連對發動「星夜魔杖追擊」強力助陣",
    lv5Skill: "👑 滿等覺醒：每場冒險開局額外 +1 顆愛心護盾 🛡️",
    synergyHint: "三寵：搭配任兩隻 3 級以上夥伴湊【幻夢星夜騎士團】（全科威力 +8%＋星星 +5%＋開局護盾 +1）；雙寵（可並存）：搭配任一隻 3 級以上夥伴觸發【星光守護團】（全科威力 +5%），或配元寶小馬湊【雙馬星光金庫】！",
    desc: "披著星夜藍披風、揮舞發光星星魔杖的傳說級夢幻獨角獸小跟班！",
    quote: "✨ 揮動星夜魔杖，為你點亮最閃耀的勝利星光！",
    maxQuote: "👑 ✨ 滿等星夜魔導覺醒！星光披風與你並肩征服所有大魔王！"
  },
  {
    id: "pet_pink_hamster", icon: "💗", emblemImg: "./assets/images/icons/icon_emblem_pink_hamster.webp", name: "粉紅愛心小倉鼠", rarity: "SR", special: true,
    img: ASSETS.pet_pink_hamster,
    portraitImg: ASSETS.pet_pink_hamster_portrait,
    skillDesc: "戰鬥經驗 +1%／級＋通關友誼 +1／級｜3 級愛心應援｜5 級開局小提示 +1",
    lv1Skill: "戰鬥經驗 +1%／級（5 級達 +5%）＋ 通關友誼 +1／級（5 級達 +5）",
    lv3Skill: "戰鬥 3 連對發動「愛心應援」暖心助陣攻擊",
    lv5Skill: "👑 滿等覺醒：每場冒險額外獲得小提示 +1 次",
    synergyHint: "三寵：與「小汪＋薄荷倉鼠」湊【汪汪與倉鼠姊妹】（每 2 場叼寶＋20⭐＋經驗 +5%＋友誼 +3）、或配獨角獸且兩位隊友皆 3 級以上湊【幻夢星夜騎士團】；雙寵（可並存）：與薄荷倉鼠湊【倉鼠姊妹花】（戰鬥星星 +5%＋通關友誼 +3）！",
    desc: "薄荷小倉鼠最溫柔的粉紅姐姐！頭上別著冬青漿果小飾品、雙手捧著暖暖紅愛心，等級會與妹妹同心同步成長喔！",
    quote: "吱吱～妹妹在這裡過得這麼開心，姐姐也一起來陪你們加油喔！",
    maxQuote: "👑 💗 滿等姊妹同心覺醒！把滿滿的愛心能量與提示靈感送給主人！"
  },
  {
    id: "pet_lucky_pony", icon: "🪙", emblemImg: "./assets/images/icons/icon_emblem_pony.webp", name: "奶油元寶小馬", rarity: "SSR", special: true,
    img: ASSETS.pet_lucky_pony,
    portraitImg: ASSETS.pet_lucky_pony_portrait,
    skillDesc: "戰鬥星星 +1%／級＋散步叼寶 +6%／級｜3 級元寶閃閃蹄｜5 級叼寶 +25⭐・友誼 +1",
    lv1Skill: "戰鬥星星 +1%／級（5 級達 +5%）＋ 小屋散步叼寶星星 +6%／級（5 級達 +30%）",
    lv3Skill: "戰鬥 3 連對發動「元寶閃閃蹄」助陣，額外撒出 +3 ⭐",
    lv5Skill: "👑 滿等覺醒：小屋散步叼寶額外 +25 ⭐ ＋ 每場通關星光友誼 +1",
    synergyHint: "三寵百搭：搭配任意兩隻可觸發雙寵連攜（非獨角獸雙馬組合）的夥伴，額外疊加【金馬加持】（散步收禮 +15⭐・戰鬥星星 +3%）；雙寵專屬：與獨角獸湊【雙馬星光金庫】（戰鬥星星 +5%＋散步收禮 +20⭐；若第 3 位隊友與金馬皆達 3 級以上則升級為【幻夢星夜騎士團】）！",
    desc: "背著閃亮金元寶與古銅錢馬鞍的燕麥奶油小馬！循著主人努力累積的星光香氣噠噠噠跑來作客，每累積 10,000 ⭐ 就會自動長大一級喔！",
    quote: "噠噠噠～背著金元寶來幫你招財囉，一起把星星存得滿滿的！",
    maxQuote: "👑 噠噠噠！滿等金元寶發光啦，祝福主人星光滿袋、天天大豐收！"
  }
];

// --- SPECIAL_PET_WALL_ARTS (免費解鎖的小屋萌寵紀念掛畫) ---
const SPECIAL_PET_WALL_ARTS = [
  { id: "wall_pet_dog", petId: "pet_hood_dog", emblemImg: "./assets/images/icons/icon_emblem_dog.webp", title: "{name}的幸運時光", rarity: "紀念", img: ASSETS.pet_dog_portrait, story: "暖暖毛絨大狗帽下的{name}，坐在幸運四葉草與小肉球光點中，隨時準備陪你一起出發冒險！" },
  { id: "wall_pet_mint", petId: "pet_mint_hamster", emblemImg: "./assets/images/icons/icon_emblem_mint_hamster.webp", title: "{name}的星光小確幸", rarity: "紀念", img: ASSETS.pet_hamster_mint_portrait, story: "雙手緊緊捧著發光小星星的{name}，臉頰紅通通的模樣最療癒了！" },
  { id: "wall_pet_chinchilla", petId: "pet_chinchilla", emblemImg: "./assets/images/icons/icon_emblem_chinchilla.webp", title: "{name}的暖心午茶時光", rarity: "紀念", img: ASSETS.pet_chinchilla_portrait, story: "戴著貝雷帽、圍著奶油針織圍巾的{name}，蓬鬆大尾巴散發溫柔星塵，安靜陪你開心讀書！" },
  { id: "wall_pet_berry_cat", petId: "pet_berry_cat", emblemImg: "./assets/images/icons/icon_t_strawberry.webp", title: "{name}的幸運鈴鐺", rarity: "紀念", img: ASSETS.pet_berry_cat_portrait, story: "戴著小帽、頸掛金鈴鐺的{name}，每次叮噹作響都為你招來滿滿好運與驚喜寶物！" },
  { id: "wall_pet_cloud_duck", petId: "pet_cloud_duck", emblemImg: "./assets/images/icons/icon_emblem_duck.webp", title: "{name}的元氣應援", rarity: "紀念", img: ASSETS.pet_cloud_duck_portrait, story: "圍著天藍領巾的{name}，總是開心拍拍翅膀為你加油，是小屋裡最有活力的啦啦隊長！" },
  { id: "wall_pet_star_unicorn", petId: "pet_star_unicorn", emblemImg: "./assets/images/icons/icon_emblem_unicorn.webp", title: "{name}的星夜奇蹟", rarity: "紀念", img: ASSETS.pet_star_unicorn_portrait, story: "披著星夜藍披風、高舉發光魔杖的{name}，用夢幻星光守護你征服每一場大冒險！" },
  { id: "wall_pet_pink", petId: "pet_pink_hamster", emblemImg: "./assets/images/icons/icon_emblem_pink_hamster.webp", title: "{name}的祝福", rarity: "紀念", img: ASSETS.pet_pink_hamster_portrait, story: "頭戴冬青小葉、手捧愛心的{name}，循著妹妹的星星香氣來到小屋作客，把滿滿祝福送給你！" },
  { id: "wall_pet_pony", petId: "pet_lucky_pony", emblemImg: "./assets/images/icons/icon_emblem_pony.webp", title: "{name}的福氣時光", rarity: "紀念", img: ASSETS.pet_lucky_pony_portrait, story: "背著閃亮金元寶與古銅錢馬鞍的{name}，伴隨點點星光來到小屋守護你的每一份努力！" }
];

// --- PET_EGG_TYPES ---
const PET_EGG_TYPES = {
  star:    { id: "star",    icon: "🥚", img: "./assets/images/icon_cot_pet.webp", name: "神秘星光蛋", price: 1500, target: 15, desc: "答對 15 題孵化（75% 優先出未擁有基礎寵；重複 +1 級，滿等退 +800⭐＋道具）" },
  rainbow: { id: "rainbow", icon: "🌈", img: "./assets/images/icons/icon_mono_rainbow.webp", name: "奇蹟彩虹蛋", price: 2500, target: 10, desc: "答對 10 題孵化｜未全齊直送新 SR/SSR 至 2 級；全齊後可自選 1 隻連升 2 級＋15 友誼！" }
};

// --- COTTAGE_ROOM_DEFS ---
const COTTAGE_ROOM_DEFS = [
  { id: "room1", icon: "🏠", img: "./assets/images/icon_hub_home.webp", name: "1號客廳",     price: 0,    defaultBg: "bg_default",      desc: "溫馨經典主客廳，自由擺放你最愛的家具與畫作！" },
  { id: "room2", icon: "🍰", img: "./assets/images/icon_cot_tea.webp", name: "2號甜點吧",   price: 5000, defaultBg: "bg_dessert_cafe", desc: "附贈專屬焦糖甜點吧背景＋「🍰 下午茶派對 (200⭐)」元氣 +10% 經驗！" },
  { id: "room3", icon: "🔭", img: "./assets/images/pokedex5/sky_mini_telescope.webp", name: "3號觀星陽台", price: 8000, defaultBg: "bg_star_balcony", desc: "附贈專屬星夜觀星陽台背景＋「🌠 許願流星籤 (300⭐)」抽幸運籤與禮物！" }
];

// --- COTTAGE_WEATHERS ---
const COTTAGE_WEATHERS = [
  { id: "none",    icon: "☀️", img: "./assets/images/icons/icon_cot_sun.webp", name: "晴朗微風", price: 0,    particles: [] },
  { id: "sakura",  icon: "🌸", img: "./assets/images/icons/icon_subj_chinese.webp", name: "櫻花飄落", price: 1200, particles: ["🌸", "✿", "🌸", "💮", "🌸", "✿"] },
  { id: "firefly", icon: "✨", img: "./assets/images/icons/icon_mono_sparkle.webp?v=6.39.0", name: "星空微光", price: 1500, particles: ["✨", "⭐", "✦", "✨", "⭐", "✧"] },
  { id: "snow",    icon: "❄️", img: "./assets/images/icons/icon_cot_snow.webp", name: "柔光飄雪", price: 1800, particles: ["❄️", "❅", "✨", "❄️", "❅", "❄️"] },
  { id: "bubble",  icon: "🌈", img: "./assets/images/icons/icon_mono_rainbow.webp", name: "彩虹泡泡", price: 2200, particles: ["🫧", "🌈", "🫧", "✨", "🫧", "⭐"] }
];

// --- TITLE_PREFIXES ---
const TITLE_PREFIXES = [
  { id: "pre_1",  text: "元氣滿滿的", price: 0 },
  { id: "pre_2",  text: "愛學習的",   price: 0 },
  { id: "pre_3",  text: "🍮 愛吃布丁的", price: 500 },
  { id: "pre_4",  text: "🐾 帕恰狗頭號", price: 500 },
  { id: "pre_5",  text: "⚡ 閃電心算",   price: 600 },
  { id: "pre_6",  text: "🌸 櫻花飄落的", price: 600 },
  { id: "pre_7",  text: "🐹 捧著星星的", price: 800 },
  { id: "pre_8",  text: "✨ 星夜守護",   price: 800 },
  { id: "pre_9",  text: "🍰 焦糖香氣",   price: 900 },
  { id: "pre_10", text: "🔥 連擊不停的", price: 1000 },
  { id: "pre_11", text: "🌈 彩虹閃耀",   price: 1200 },
  { id: "pre_12", text: "👑 傳說級",     price: 1200 },
  { id: "pre_tower50", text: "🗼 登頂星塔的", price: 0, towerOnly: true, towerReq: 50 },
  { id: "pre_tower75", text: "🌌 漫步星穹的", price: 0, towerOnly: true, towerReq: 75 },
  { id: "pre_tower100", text: "🏆 征服百層的", price: 0, towerOnly: true, towerReq: 100 }
];

// --- TITLE_SUFFIXES ---
const TITLE_SUFFIXES = [
  { id: "suf_1",  text: "小冒險家",     price: 0 },
  { id: "suf_2",  text: "雙星夥伴",     price: 0 },
  { id: "suf_3",  text: "🛡️ 布丁騎士",  price: 500 },
  { id: "suf_4",  text: "🐾 小汪隊長",  price: 500 },
  { id: "suf_5",  text: "🐹 倉鼠飼養員", price: 600 },
  { id: "suf_6",  text: "🍰 甜點品嚐師", price: 600 },
  { id: "suf_7",  text: "🏡 小屋設計師", price: 800 },
  { id: "suf_8",  text: "📘 單字大師",   price: 800 },
  { id: "suf_9",  text: "⭐ 星星收藏家", price: 900 },
  { id: "suf_10", text: "🪄 學霸魔法師", price: 1000 },
  { id: "suf_11", text: "🐉 屠龍勇者",   price: 1200 },
  { id: "suf_12", text: "🏆 全科傳奇",   price: 1200 },
  { id: "suf_tower90", text: "🌠 摘星傳奇", price: 0, towerOnly: true, towerReq: 90 }
];

// --- AVATAR_STUDIO_PRICE ---
const AVATAR_STUDIO_PRICE = 300;

// --- AVATAR_EMOJI_ICONS ---
const AVATAR_EMOJI_ICONS = [
  { id: "pet_dog",      icon: "pet_dog",  name: "大不點（小汪）",   requirePet: "pet_hood_dog" },
  { id: "pet_mint",     icon: "pet_mint", name: "薄荷倉倉妹",       requirePet: "pet_mint_hamster" },
  { id: "pet_pink",     icon: "pet_pink", name: "粉紅愛心小倉鼠",   requirePet: "pet_pink_hamster" },
  { id: "emoji_paw", icon: "🐾", name: "萌萌肉球", free: true },
  { id: "emoji_purin", icon: "🍮", name: "焦糖布丁" },
  { id: "emoji_ribbon", icon: "🎀", name: "粉紅蝴蝶結" },
  { id: "emoji_star", icon: "🌟", name: "閃亮星光" },
  { id: "emoji_crown", icon: "👑", name: "小小皇冠" },
  { id: "emoji_rainbow", icon: "🌈", name: "彩虹微笑" },
  { id: "emoji_berry", icon: "🍓", name: "甜甜草莓" },
  { id: "emoji_cupcake", icon: "🧁", name: "奶油杯子" },
  { id: "emoji_music", icon: "🎵", name: "開心音符" },
  { id: "emoji_clover", icon: "🍀", name: "幸運四葉草" },
  { id: "emoji_gem", icon: "💎", name: "星光寶石" },
  { id: "emoji_butterfly", icon: "🦋", name: "夢幻蝴蝶" },
  { id: "emoji_cat", icon: "🐱", name: "可愛小貓" },
  { id: "emoji_unicorn", icon: "🦄", name: "彩虹獨角獸" }
];

// --- AVATAR_DOG_ICONS ---
const AVATAR_DOG_ICONS = [
  { id: "dog_purin", name: "布丁狗經典頭像", imgKey: "avatarPurin", price: 200, desc: "貝雷帽＋紅斗篷暖黃柔光圓頭像" },
  { id: "dog_pochacco", name: "帕恰狗經典頭像", imgKey: "avatarPochacco", price: 200, desc: "俏皮黑耳＋薄荷衣清新柔光圓頭像" },
  { id: "dog_cinnamon", name: "大耳狗經典頭像", imgKey: "avatarCinnamon", price: 200, requireCinnamon: true, desc: "星光皇冠＋藍披風夢幻柔光圓頭像" }
];

// --- AVATAR_FRAMES ---
const AVATAR_FRAMES = [
  { id: "frame_default",   icon: "🎀", name: "經典粉彩框",     price: 0,    cls: "",                      fxEmoji: "",   desc: "溫柔粉彩圓框。" },
  { id: "frame_sakura",    icon: "🌸", name: "櫻花花環流光框", price: 1500, cls: "avatar-frame-sakura",    fxEmoji: "🌸", desc: "主畫面粉紅柔光＋戰鬥答對飄出櫻花瓣！" },
  { id: "frame_starlight", icon: "⭐", name: "許願流星藍光框", price: 2500, cls: "avatar-frame-starlight", fxEmoji: "⭐", desc: "主畫面星藍光暈＋戰鬥答對閃耀金星！" },
  { id: "frame_royal",     icon: "👑", name: "黃金皇冠榮耀框", price: 3200, cls: "avatar-frame-royal",     fxEmoji: "👑", desc: "主畫面金光圍繞＋戰鬥答對迸發皇冠金芒！" },
  { id: "frame_rainbow",   icon: "🌈", name: "彩虹水晶流光框", price: 4000, cls: "avatar-frame-rainbow",   fxEmoji: "🌈", desc: "動態七彩流光外框＋戰鬥答對綻放彩虹星光！" }
];

// --- FONT_SCALE_META ---
const FONT_SCALE_META = {
  md: { label: "🔤 標準", next: "lg" },
  lg: { label: "🔤 大字", next: "xl" },
  xl: { label: "🔤 特大", next: "md" }
};

// --- SHOP_ITEMS ---
const SHOP_ITEMS = [
  { id: "honor_dessert", type: "furniture", owner: "room", name: "🍰 焦糖布丁甜點櫃", price: 0, honorOnly: true, img: ASSETS.honor_furn_dessert, desc: "榮譽通行證限定家具！擺進小屋自由拖曳，持有永久 +3% EXP", defLeft: 76, defBottom: 24, defWidth: 20 },
  { id: "purin_beret", type: "hat", owner: "purin", name: "🍮 鮮奶油草莓貝雷帽", price: 1200, img: ASSETS.accPurinBeret, desc: "布丁狗專屬！【持有即生效】過關星星 +2%（集齊布丁狗 3 件飾品：每 3 連擊 +6 傷並 +3⭐）" },
  { id: "purin_bow", type: "chest", owner: "purin", name: "🍮 焦糖布丁星光領結", price: 1350, img: ASSETS.accPurinBow, desc: "布丁狗專屬！【持有即生效】過關星星 +2%（集齊布丁狗 3 件飾品：每 3 連擊 +6 傷並 +3⭐）" },
  { id: "purin_wings", type: "wings", owner: "purin", name: "🍮 奶油天使小翅膀", price: 1650, img: ASSETS.accPurinWings, desc: "布丁狗專屬！【持有即生效】過關星星 +2%（集齊布丁狗 3 件飾品：每 3 連擊 +6 傷並 +3⭐）" },
  { id: "pochacco_goggles", type: "hat", owner: "pochacco", name: "🐾 天空星星冒險護目鏡", price: 1200, img: ASSETS.accPochaccoGoggles, desc: "帕恰狗專屬！【持有即生效】過關 EXP +2%（集齊帕恰狗 3 件飾品：每場首提示免費且答對 +3⭐）" },
  { id: "pochacco_bowtie", type: "chest", owner: "pochacco", name: "🐾 彩虹愛心頸巾領結", price: 1350, img: ASSETS.accPochaccoBowtie, desc: "帕恰狗專屬！【持有即生效】過關 EXP +2%（集齊帕恰狗 3 件飾品：每場首提示免費且答對 +3⭐）" },
  { id: "pochacco_wings", type: "wings", owner: "pochacco", name: "🐾 星光藍雲小翅膀", price: 1650, img: ASSETS.accPochaccoWings, desc: "帕恰狗專屬！【持有即生效】過關 EXP +2%（集齊帕恰狗 3 件飾品：每場首提示免費且答對 +3⭐）" },
  { id: "hat_crown", type: "hat", owner: "all", name: "勇者星光皇冠", price: 900, img: ASSETS.accCrown, desc: "雙犬共用！【持有即生效】過關星星 +2%（集齊雙共用帽：全對通關額外 +10⭐）" },
  { id: "hat_ribbon", type: "hat", owner: "all", name: "草莓蝴蝶結魔法帽", price: 1100, img: ASSETS.accHatRibbon, desc: "雙犬共用！【持有即生效】過關星星 +2%（集齊雙共用帽：全對通關額外 +10⭐）" },
  { id: "wand_star", type: "wand", owner: "purin", name: "🍮 彩虹水晶魔法杖", price: 1200, img: ASSETS.accWand, desc: "【持有即生效】全科答對攻擊力永久 +2！（集齊 3 杖再 +3）" },
  { id: "wand_lollipop", type: "wand", owner: "purin", name: "🍮 糖果流星權杖", price: 1500, img: ASSETS.accWandLollipop, desc: "【持有即生效】過關獲得星星永久額外 +3%！" },
  { id: "wand_pudding", type: "wand", owner: "purin", name: "🍮 焦糖布丁星光權杖", price: 1600, img: ASSETS.accWandPudding, desc: "【持有即生效】5 連擊「雙星合體技」傷害永久 +15！" },
  { id: "pochacco_shield_cloud", type: "wand", owner: "pochacco", name: "🐾 星光藍雲勇者圓盾", price: 1200, img: ASSETS.accShieldCloud, desc: "【持有即生效】開局護盾上限永久 +1 顆（打英雄級超實用）！" },
  { id: "pochacco_shield_knight", type: "wand", owner: "pochacco", name: "🐾 薄荷星月騎士徽章盾", price: 1400, img: ASSETS.accShieldKnight, desc: "【持有即生效】每場闖關免費額外 +1 次「💡 小精靈提示」！" },
  { id: "pochacco_shield_star", type: "wand", owner: "pochacco", name: "🐾 夢幻彩虹水晶星形盾", price: 1600, img: ASSETS.accShieldStar, desc: "【持有即生效】英雄級＆魔王關寶物掉率 +5%！（集齊 3 盾再多 +1 回護盾）" },
  { id: "cinnamon_hat", type: "hat", owner: "cinnamon", name: "🎩 天空星劍士羽帽", price: 1200, img: ASSETS.accCinnamonHat, desc: "大耳狗專屬！【持有即生效】過關星星 +2%（集齊大耳狗 3 件飾品：每 4 連擊觸發 +8 劍氣追擊傷）" },
  { id: "cinnamon_cape", type: "chest", owner: "cinnamon", name: "🧣 肉桂藍絲帶星披肩", price: 1350, img: ASSETS.accCinnamonCape, desc: "大耳狗專屬！【持有即生效】過關 EXP +2%（集齊大耳狗 3 件飾品：每 4 連擊觸發 +8 劍氣追擊傷）" },
  { id: "cinnamon_wings", type: "wings", owner: "cinnamon", name: "🪽 雲端星光小光翼", price: 1650, img: ASSETS.accCinnamonWings, desc: "大耳狗專屬！【持有即生效】過關星星 +1%、EXP +1%（集齊大耳狗 3 件飾品：每 4 連擊觸發 +8 劍氣追擊傷）" },
  { id: "cinnamon_sword_cloud", type: "wand", owner: "cinnamon", name: "☁️ 雲朵肉桂奶油劍", price: 1200, img: ASSETS.accCinnamonSwordCloud, desc: "大耳狗專屬！【持有即生效】全科答對攻擊力永久 +2！（集齊 3 劍：發動大招額外 +10 傷並 +3⭐）" },
  { id: "cinnamon_sword_star", type: "wand", owner: "cinnamon", name: "⭐ 星光流雲細劍", price: 1450, img: ASSETS.accCinnamonSwordStar, desc: "大耳狗專屬！【持有即生效】錯題淨化＆無限塔獎勵星星永久 +5%！（集齊 3 劍：發動大招額外 +10 傷並 +3⭐）" },
  { id: "cinnamon_sword_rainbow", type: "wand", owner: "cinnamon", name: "🌈 彩虹星穹聖劍", price: 1650, img: ASSETS.accCinnamonSwordRainbow, desc: "大耳狗專屬！【持有即生效】星星大招傷害永久 +15！（集齊 3 劍：發動大招額外 +10 傷並 +3⭐）" },
  { id: "furn_free_stool", type: "furniture", owner: "room", name: "軟綿綿雲朵小椅凳", price: 0, freeGift: true, unlockLevel: 1, img: ASSETS.accFreeStool, desc: "【開局免費禮・持有即生效】冒險經驗 +1%！送給小冒險家的第一件暖心家具，快擺進小屋吧", defLeft: 32, defBottom: 12, defWidth: 16 },
  { id: "furn_star_rug", type: "furniture", owner: "room", name: "星星小地毯", price: 800, unlockLevel: 1, isRug: true, img: ASSETS.accStarRug, desc: "【持有即生效】冒險經驗 +1%！永遠平鋪在最底層，不會遮擋其他家具與小夥伴", defLeft: 34, defBottom: 6, defWidth: 32 },
  { id: "furn_table", type: "furniture", owner: "room", name: "點心茶几＆星燈", price: 900, unlockLevel: 1, img: ASSETS.accTable, desc: "【持有即生效】冒險經驗 +2%！解鎖小屋摸摸樂每日 3 次 +3⭐（當日闖關後升級 +5⭐，每日上限 15⭐）", defLeft: 69, defBottom: 14, defWidth: 19 },
  { id: "furn_plush", type: "furniture", owner: "room", name: "巨型星星布丁抱枕", price: 950, unlockLevel: 12, img: ASSETS.accPlushPudding, desc: "【持有即生效】冒險經驗 +2%！2 號房下午茶派對特價 150⭐（原 200⭐）且星光友誼額外 +2", defLeft: 5, defBottom: 10, defWidth: 18 },
  { id: "furn_pet_bed", type: "furniture", owner: "room", name: "雲朵寵物軟窩", price: 1100, unlockLevel: 18, img: ASSETS.accPetBed, desc: "【持有即生效】冒險經驗 +1%！小屋互動與寵物散步時星光友誼額外 +1", defLeft: 14, defBottom: 11, defWidth: 18 },
  { id: "furn_free_lamp", type: "furniture", owner: "room", name: "草莓奶油小檯燈", price: 0, freeGift: true, unlockLevel: 22, img: ASSETS.accFreeLamp, desc: "【等級免費禮・持有即生效】冒險經驗 +1%、過關星星 +1%！點亮溫柔暖光的草莓蕾絲小檯燈", defLeft: 80, defBottom: 16, defWidth: 15 },
  { id: "furn_sofa", type: "furniture", owner: "room", name: "布丁草莓沙發", price: 1050, unlockLevel: 25, img: ASSETS.accSofa, desc: "【持有即生效】冒險經驗 +3%！過關與小屋互動獲得星光友誼 +15%（集齊 3 件家具再 +3% 星星）", defLeft: 16, defBottom: 22, defWidth: 23 },
  { id: "furn_study_desk", type: "furniture", owner: "room", name: "星星彩繪書桌", price: 1200, unlockLevel: 30, img: ASSETS.accStudyDesk, desc: "【持有即生效】冒險經驗 +2%！每天首場闖關通關額外贈送 +5⭐ 學習獎勵", defLeft: 60, defBottom: 24, defWidth: 22 },
  { id: "furn_plant", type: "furniture", owner: "room", name: "櫻花盆栽＆星光音樂盒", price: 1250, unlockLevel: 35, img: ASSETS.accPlantMusicbox, desc: "【持有即生效】冒險經驗 +3%！每達成 3 連對額外 +1⭐（集齊 3 件家具再 +3% 星星）", defLeft: 57, defBottom: 24, defWidth: 17 },
  { id: "furn_bookshelf", type: "furniture", owner: "room", name: "粉彩小屋書架", price: 1350, unlockLevel: 42, img: ASSETS.accBookshelf, desc: "【持有即生效】冒險經驗 +4%！錯題淨化每答對 1 題額外 +2⭐（集齊 6 件家具享許願特價）", defLeft: 40, defBottom: 27, defWidth: 19 },
  { id: "furn_free_balloon", type: "furniture", owner: "room", name: "彩虹氣球花籃", price: 0, freeGift: true, unlockLevel: 45, img: ASSETS.accFreeBalloon, desc: "【等級免費禮・持有即生效】冒險經驗 +2%！每次小屋摸摸樂與互動星光友誼額外 +1", defLeft: 8, defBottom: 18, defWidth: 17 },
  { id: "furn_dessert_cart", type: "furniture", owner: "room", name: "下午茶甜點推車", price: 1450, unlockLevel: 48, img: ASSETS.accDessertCart, desc: "【持有即生效】冒險經驗 +2%！2 號房下午茶派對星光友誼再額外 +3（集齊 10 件再 +3% 星星）", defLeft: 48, defBottom: 16, defWidth: 20 },
  { id: "furn_sakura_table", type: "furniture", owner: "room", name: "櫻花野餐茶桌", price: 1650, unlockLevel: 52, img: ASSETS.accSakuraTable, desc: "【持有即生效】冒險經驗 +2%、過關星星 +2%！充滿春日櫻花香氣的夢幻茶會圓桌", defLeft: 38, defBottom: 14, defWidth: 22 },
  { id: "furn_bed", type: "furniture", owner: "room", name: "雲朵彩虹小床", price: 1800, unlockLevel: 58, img: ASSETS.accBedCloud, desc: "【持有即生效】冒險經驗 +5%！答對時 15% 機率寵物孵蛋雙倍進度（集齊 6 件家具享許願 200⭐）", defLeft: 72, defBottom: 26, defWidth: 24 },
  { id: "furn_star_tent", type: "furniture", owner: "room", name: "星空帳篷閱讀角", price: 1950, unlockLevel: 64, img: ASSETS.accStarTent, desc: "【持有即生效】冒險經驗 +2%、過關星星 +2%！掛滿小燈泡的祕密閱讀小帳篷", defLeft: 12, defBottom: 24, defWidth: 24 },
  { id: "furn_telescope", type: "furniture", owner: "room", name: "星空望遠鏡", price: 2200, unlockLevel: 70, img: ASSETS.accTelescope, desc: "【持有即生效】冒險經驗 +2%、過關星星 +3%！和夥伴一起探索星空的閃亮望遠鏡", defLeft: 76, defBottom: 22, defWidth: 16 },
  { id: "furn_mini_piano", type: "furniture", owner: "room", name: "迷你奶油小鋼琴", price: 2500, unlockLevel: 72, img: ASSETS.accMiniPiano, desc: "【持有即生效】冒險經驗 +2%、星光友誼 +10%！彈出柔和星光旋律的奶油鋼琴（集齊 14 件再 +4% 經驗）", defLeft: 26, defBottom: 25, defWidth: 21 },
  { id: "furn_free_snowglobe", type: "furniture", owner: "room", name: "星光水晶球音樂鐘", price: 0, freeGift: true, unlockLevel: 75, img: ASSETS.accFreeSnowglobe, desc: "【75 級免費大獎・持有即生效】冒險經驗 +2%、過關星星 +2%！收藏星光小屋奇蹟的夢幻水晶球", defLeft: 50, defBottom: 22, defWidth: 16 }
];

// --- defaultState ---
const defaultState = {
  hero: "purin",
  activeWorld: 1,
  stars: 0,
  level: 1,
  exp: 0,
  paragonExp: 0,
  clearedStages: [],
  stageMastery: {},
  stageBestStars: {},
  masteryClaimed: {},
  treasures: [],
  achievements: [],
  defeatedMonsters: {},
  wrongBank: [],
  maxCombo: 0,
  perfectClears: 0,
  combo3Total: 0,
  purifiedCount: 0,
  noDropStreak: 0,
  dupDropCount: 0,
  ownedItems: [],
  equippedHat: "",
  equippedWand: "",
  heroEquip: { purin: { hat: "", wand: "", chest: "", wings: "" }, pochacco: { hat: "", wand: "", chest: "", wings: "" } },
  placedFurniture: [],
  furniturePos: {},
  furnitureLocked: false,
  cottageOnboarded: false,
  skyPassport: { seen: [], wish: [], coLearned: [], secretClicks: [], badges: [] },
  bondExp: 0,
  bestTowerFloor: 0,
  daily: { date: "", clearCnt: 0, correctCnt: 0, combo3Cnt: 0, stampedDates: [] },
  totalCorrect: 0,
  coopPlays: 0,
  ttsUses: 0,
  gachaPulls: 0,
  claimedAchievements: [],
  training: { ultLv: 0, atkLv: 0, shieldLv: 0, purifyLv: 0, hintLv: 0 },
  purifyTotalCount: 0,
  perfectClearTotal: 0,
  hintCorrectTotal: 0,
  gachaDiscountDaily: { date: "", used: 0 },
  arcadeDaily: { date: "", claimed: false, plays: 0 },
  enSlowPreset: "std",
  customRewards: [],
  redeemedVouchers: [],
  bag: { item_candy: 0, item_shield: 0, item_skip: 0 },
  subjectStats: {
    "國語": { ok: 0, ng: 0 },
    "數學": { ok: 0, ng: 0 },
    "自然": { ok: 0, ng: 0 },
    "社會": { ok: 0, ng: 0 },
    "英文": { ok: 0, ng: 0 }
  },
  tagMistakes: {},
  petTouch: { date: "", count: 0 },
  ownedArts: [],
  wallArt: "",
  ownedBgs: ["bg_default"],
  activeBg: "bg_default",
  artMilestonesClaimed: [],
  fontScale: "md",
  vocabDecks: [],
  petEgg: null,
  warmEggReserve: 0,
  ownedMiniPets: {},
  activeMiniPets: [],
  miniPetNames: {},
  miniPetRenameCount: {},
  petFeedExp: {},
  petWalkClears: 0,
  petSlot3Unlocked: false,
  petWalkItemDaily: { date: "", count: 0 },
  weekly: { weekKey: "", correctCnt: 0, subjects: [], activeDays: [], claimed: [] },
  petWalkGiftCount: 0,
  petFeedCount: 0,
  teaPartyCount: 0,
  wishStarCount: 0,
  weeklyQuestsDone: 0,
  towerDaily: { date: "", runs: 0 },
  towerMilestonesClaimed: [],
  bestTowerBySubj: {},
  activeRoomId: "room1",
  unlockedRooms: ["room1"],
  cottageRooms: null,
  ownedWeathers: ["none"],
  activeWeather: "none",
  teaPartyBuff: false,
  lastWishDate: "",
  ownedTitlePre: ["pre_1", "pre_2"],
  ownedTitleSuf: ["suf_1", "suf_2"],
  activeTitlePre: "pre_1",
  activeTitleSuf: "suf_1",
  ownedFrames: ["frame_default"],
  activeFrame: "frame_default",
  avatarStudioUnlocked: false,
  ownedDogAvatars: [],
  activeAvatarId: "emoji_paw",
  furnWorkshopOwned: false,
  paragonStars: 0,
  treasureSlots: 1,
  equippedTreasures: [],
  dailyDouble: { date: "", claimed: [] },
  bossFirstClearSubjects: [],
  winStreak: 0,
  // v6.13.7: 補齊 v6.10～v6.13 新增存檔欄位（與 migrateSave 保持單一真相來源同步）
  mailbox: [],
  mailboxSeenIds: [],
  mythicClueSentIds: [],
  weeklyHistory: [],
  mailAddr: "",
  mailContacts: [],
  mailMutedAddrs: [],
  friendMailEnabled: true,
  costumePassport: { worn: [], wish: [], secretClicks: [] },
  plantPassport: { seen: [], wish: [], secretClicks: [] },
  animalPassport: { seen: [], wish: [], secretClicks: [], badges: [] },
  twFoodPassport: { eaten: [], want: [] },
  landmarksPassport: { seen: [], wish: [], secretClicks: [], badges: [] },
  towerSavedRun: null,
  heroWeaponMode: { purin: "held", pochacco: "held", cinnamon: "held" },
  // v6.19.0: 近 7 天科目紀錄、溫柔邀請加碼日、圖鑑每日誇誇日、滿等寵物陪伴足跡
  recentSubjLog: {},
  gentleInviteBonusDate: "",
  pokedexDailyPraiseDate: "",
  maxPetFootprints: {},
  // v6.20.0: 特別下午茶收集與星幣溫柔轉換每日上限
  afternoonTeaCollected: [],
  starSinkDaily: { date: "", bondCount: 0, eggCount: 0 }
};

// v6.20.0: 親子兌換券 12 項三階範本庫（預設未啟用，由爸媽於家長管理中心挑選加入）
const VOUCHER_TEMPLATES = [
  { id: "tpl_d1", tier: "日常微獎勵", icon: "🎵", name: "睡前多聽一個喜歡的故事／音樂", price: 500, repeatable: true },
  { id: "tpl_d2", tier: "日常微獎勵", icon: "🖍️", name: "親子一起畫畫或貼紙手作 15 分鐘", price: 700, repeatable: true },
  { id: "tpl_d3", tier: "日常微獎勵", icon: "📺", name: "看卡通／動畫 15 分鐘", price: 1000, repeatable: true },
  { id: "tpl_d4", tier: "日常微獎勵", icon: "🍓", name: "挑選一份飯後小點心或水果切盤", price: 1200, repeatable: true },
  { id: "tpl_w1", tier: "週末小確幸", icon: "🍮", name: "週末享用布丁或冰淇淋", price: 1800, repeatable: true },
  { id: "tpl_w2", tier: "週末小確幸", icon: "🎲", name: "週末晚飯後全家玩 1 場桌遊", price: 2000, repeatable: true },
  { id: "tpl_w3", tier: "週末小確幸", icon: "🚲", name: "公園騎腳踏車／散步放風 30 分鐘", price: 2400, repeatable: true },
  { id: "tpl_w4", tier: "週末小確幸", icon: "🍱", name: "指定一次週末晚餐菜色或外帶", price: 3000, repeatable: true },
  { id: "tpl_m1", tier: "大目標里程碑", icon: "📖", name: "去書店挑選一本喜歡的課外書", price: 4500, repeatable: false },
  { id: "tpl_m2", tier: "大目標里程碑", icon: "🎬", name: "週末家庭電影夜（含自選點心）", price: 5500, repeatable: false },
  { id: "tpl_m3", tier: "大目標里程碑", icon: "🎡", name: "週末全家出遊指定一個想去的地方", price: 7000, repeatable: false },
  { id: "tpl_m4", tier: "大目標里程碑", icon: "🎁", name: "達成階段小目標・挑選心願小禮物", price: 8000, repeatable: false }
];

// v6.20.0: 18 篇小夥伴特別下午茶故事集（大耳狗篇於解鎖後開放）
const AFTERNOON_TEA_PACK = [
  {
    "id": "tea_purin_01",
    "img": "./assets/images/tea/tea_purin_01.webp",
    "hero": "purin",
    "teaName": "焦糖雲朵烤布丁",
    "teaIcon": "🍮",
    "cost": 180,
    "story": "午後陽光斜斜灑在小屋木桌上，布丁狗戴正棕色貝雷帽，小心翼翼挖起一口滑嫩的焦糖布丁。他幸福地瞇起眼睛說：「跟小主人一起分享的下午茶，比平常還要甜上十倍呢！」",
    "thankNote": "謝謝小主人請我吃焦糖烤布丁！我把最香的那一口留給你，下次再一起午睡喔。",
    "polaroidCaption": "陽光、焦糖香與最棒的午茶時光"
  },
  {
    "id": "tea_purin_02",
    "img": "./assets/images/tea/tea_purin_02.webp",
    "hero": "purin",
    "teaName": "蜂蜜奶油厚鬆餅",
    "teaIcon": "🥞",
    "cost": 200,
    "story": "廚房飄出陣陣蜂蜜與奶油香氣，布丁狗踮起腳尖把熱呼呼的厚鬆餅端上桌。金黃糖漿順著鬆軟餅皮緩緩流下，他一邊搖著小尾巴，一邊開心哼著輕柔的小曲。",
    "thankNote": "厚鬆餅軟綿綿的好像雲朵一樣！吃飽飽之後，我們一起躺在沙發上發呆吧。",
    "polaroidCaption": "軟綿綿的蜂蜜鬆餅與暖洋洋午後"
  },
  {
    "id": "tea_purin_03",
    "img": "./assets/images/tea/tea_purin_03.webp",
    "hero": "purin",
    "teaName": "紅豆牛奶布丁杯",
    "teaIcon": "🍨",
    "cost": 210,
    "story": "窗外吹進微涼的晚風，布丁狗捧著冰涼的紅豆牛奶布丁坐在窗邊。綿密的紅豆配上香濃奶香，他滿足地打了個小小的哈欠，眼皮開始變得軟軟重重的。",
    "thankNote": "冰涼的紅豆牛奶布丁超順口！謝謝你陪我度過舒服的下午，晚安前再抱一下。",
    "polaroidCaption": "微風裡的紅豆奶香與甜甜哈欠"
  },
  {
    "id": "tea_purin_04",
    "img": "./assets/images/tea/tea_purin_04.webp",
    "hero": "purin",
    "teaName": "珍珠奶茶小泡芙",
    "teaIcon": "🧋",
    "cost": 230,
    "story": "台灣街角的茶香讓人忍不住停下腳步，布丁狗咬開酥脆的小泡芙，裡頭藏著QQ的珍珠奶茶內餡。他眼睛亮晶晶地看著新收藏的小鞋子，嘴角沾著一點白白的奶油。",
    "thankNote": "珍珠奶茶泡芙太幸福啦！等我把鞋子排整齊，再帶你去逛逛喜歡的散步路線。",
    "polaroidCaption": "QQ茶香小泡芙與新鞋小收藏"
  },
  {
    "id": "tea_purin_05",
    "img": "./assets/images/tea/tea_purin_05.webp",
    "hero": "purin",
    "teaName": "楓糖香蕉煎餅捲",
    "teaIcon": "🍌",
    "cost": 190,
    "story": "陽光照亮了木地板上的小腳印，布丁狗把煎得金黃的香蕉煎餅捲成可愛的小卷。楓糖的清甜在舌尖化開，他輕輕靠在抱枕旁邊，聽著時鐘滴答滴答地陪伴午睡。",
    "thankNote": "楓糖香蕉煎餅捲好香好甜！謝謝小主人給我的驚喜，我們一起做個香甜的夢。",
    "polaroidCaption": "楓糖香蕉捲與抱枕旁的午覺時光"
  },
  {
    "id": "tea_purin_06",
    "img": "./assets/images/tea/tea_purin_06.webp",
    "hero": "purin",
    "teaName": "烤布蕾脆糖塔",
    "teaIcon": "🥧",
    "cost": 250,
    "story": "小屋裡瀰漫著焦糖被輕輕烤過的暖香，布丁狗用小湯匙敲開酥脆的糖衣。底下是溫熱綿密的布蕾，他微笑著把另一半推到你面前，一起享受安靜又美好的時光。",
    "thankNote": "敲開脆糖的那一刻好療癒！有你一起分享的點心，每一口都變得特別溫暖。",
    "polaroidCaption": "敲開脆糖的暖香與分享的快樂"
  },
  {
    "id": "tea_pochacco_01",
    "img": "./assets/images/tea/tea_pochacco_01.webp",
    "hero": "pochacco",
    "teaName": "香蕉巧克力聖代",
    "teaIcon": "🍌",
    "cost": 180,
    "story": "剛跑完步的帕恰狗臉頰紅通通的，大口吃著冰涼的香蕉巧克力聖代。脆脆的餅乾棒和香甜香蕉讓元氣瞬間滿格，他忍不住原地跳了兩下，尾巴搖得像小風車一樣。",
    "thankNote": "香蕉聖代超冰涼！謝謝小主人幫我補充滿滿元氣，等等要去哪裡探險呢？",
    "polaroidCaption": "元氣滿分的香蕉聖代與搖尾巴"
  },
  {
    "id": "tea_pochacco_02",
    "img": "./assets/images/tea/tea_pochacco_02.webp",
    "hero": "pochacco",
    "teaName": "鳳梨冰沙小點心",
    "teaIcon": "🍍",
    "cost": 195,
    "story": "午後的陽光穿過樹葉灑在石子路上，帕恰狗捧著酸甜的鳳梨冰沙坐在涼亭裡。冰沙在嘴裡喀滋作響，他歪著頭看著路過的蝴蝶，決定等一下換一條沒走過的小徑。",
    "thankNote": "酸酸甜甜的鳳梨冰沙最消暑了！我發現一條好玩的捷徑，下次帶你去走走！",
    "polaroidCaption": "涼亭裡的鳳梨冰沙與新小徑"
  },
  {
    "id": "tea_pochacco_03",
    "img": "./assets/images/tea/tea_pochacco_03.webp",
    "hero": "pochacco",
    "teaName": "香蕉鬆餅棒",
    "teaIcon": "🧇",
    "cost": 170,
    "story": "帕恰狗把香噴噴的香蕉鬆餅棒插在杯子裡，像拿著探險火把一樣神氣。一口咬下鬆軟的香蕉香氣，他突然想起河堤邊的花開了，立刻拉著你的衣角準備出發。",
    "thankNote": "香蕉鬆餅棒好方便，拿著就能跑跳！謝謝你的點心，我們快去看看河堤吧！",
    "polaroidCaption": "香蕉鬆餅棒與出發前的雀躍"
  },
  {
    "id": "tea_pochacco_04",
    "img": "./assets/images/tea/tea_pochacco_04.webp",
    "hero": "pochacco",
    "teaName": "冬瓜檸檬愛玉凍",
    "teaIcon": "🍋",
    "cost": 210,
    "story": "散步走到一半發現一間清爽的甜品攤，帕恰狗吸了一口酸香的冬瓜檸檬愛玉凍。滑溜的愛玉咕溜滑進喉嚨，他好奇地盯著遠處的階梯，心想上面會不會藏著什麼秘密。",
    "thankNote": "冬瓜檸檬愛玉凍好清爽！前面那段階梯看起來好神祕，一起去探險好不好？",
    "polaroidCaption": "清爽冬瓜檸檬愛玉與好奇眼神"
  },
  {
    "id": "tea_pochacco_05",
    "img": "./assets/images/tea/tea_pochacco_05.webp",
    "hero": "pochacco",
    "teaName": "香蕉牛奶脆餅杯",
    "teaIcon": "🥛",
    "cost": 220,
    "story": "傍晚的微風吹過操場邊，帕恰狗喝著濃郁的香蕉牛奶，脆餅在手中喀滋脆響。他聽見草叢裡傳來悉悉索索的聲音，眼睛一亮就繞了個彎，想要去跟新朋友打招呼。",
    "thankNote": "香蕉牛奶配脆餅超搭的！雖然散步常常不小心繞路，但有你陪著最開心了！",
    "polaroidCaption": "香蕉牛奶脆餅與繞路小驚喜"
  },
  {
    "id": "tea_pochacco_06",
    "img": "./assets/images/tea/tea_pochacco_06.webp",
    "hero": "pochacco",
    "teaName": "芒果香蕉雪花冰",
    "teaIcon": "🍧",
    "cost": 260,
    "story": "午後的陽光暖呼呼的，帕恰狗挖起一匙金黃芒果與香蕉雪花冰。細緻的冰花在舌尖輕輕融化，他笑嘻嘻地晃著耳朵，已經在心裡規劃好下一趟公園大冒險的路線了。",
    "thankNote": "芒果香蕉雪花冰太讚啦！謝謝小主人請客，下一個冒險景點換你來點名！",
    "polaroidCaption": "陽光下的雪花冰與冒險計畫"
  },
  {
    "id": "tea_cinnamon_01",
    "img": "./assets/images/tea/tea_cinnamon_01.webp",
    "hero": "cinnamon",
    "teaName": "暖心肉桂糖霜捲",
    "teaIcon": "🥐",
    "cost": 220,
    "story": "剛出爐的肉桂捲散發著溫暖辛香與糖霜甜味，大耳狗輕輕扇動大耳朵，像微風一樣飄到桌邊。他小口咬下柔軟的螺旋麵包，軟綿綿的笑容讓人跟著暖了起來。",
    "thankNote": "肉桂捲好香好溫暖喔！謝謝小主人請我吃，我輕輕飛起來轉一圈給你看看～",
    "polaroidCaption": "暖香肉桂捲與輕飄飄的笑容"
  },
  {
    "id": "tea_cinnamon_02",
    "img": "./assets/images/tea/tea_cinnamon_02.webp",
    "hero": "cinnamon",
    "teaName": "雲朵棉花糖飲",
    "teaIcon": "☁️",
    "cost": 200,
    "story": "蓬鬆的棉花糖像一朵小雲停在杯子上方，大耳狗晃了晃長耳朵，輕盈地浮在半空中。棉花糖慢慢融進香甜飲品裡，他眨著圓圓眼睛，軟聲跟你分享天空的味道。",
    "thankNote": "雲朵棉花糖好軟好甜，就像在天上散步一樣！謝謝小主人，今天也很幸福喔。",
    "polaroidCaption": "半空中的棉花糖與雲朵般甜美"
  },
  {
    "id": "tea_cinnamon_03",
    "img": "./assets/images/tea/tea_cinnamon_03.webp",
    "hero": "cinnamon",
    "teaName": "蜂蜜肉桂蘋果派",
    "teaIcon": "🥧",
    "cost": 240,
    "story": "蘋果的果香混著淡淡肉桂氣息在空氣中輕輕飄散，大耳狗拍拍大耳朵降落在餐桌旁。溫熱的派皮酥鬆又香甜，他把最甜的一塊留給你，輕聲說著謝謝。",
    "thankNote": "蜂蜜肉桂蘋果派暖呼呼的！能跟小主人一起分享點心，我飛起來都更有力氣了。",
    "polaroidCaption": "輕落桌邊的肉桂果香與溫柔心意"
  },
  {
    "id": "tea_cinnamon_04",
    "img": "./assets/images/tea/tea_cinnamon_04.webp",
    "hero": "cinnamon",
    "teaName": "藍天棉花糖鬆餅",
    "teaIcon": "🧁",
    "cost": 215,
    "story": "窗外的藍天像一幅畫，大耳狗把鬆餅搭配雪白的棉花糖，坐在窗台邊輕輕晃著腳。微風吹過他的長耳朵，他笑著說這份下午茶比天上的雲還要輕柔呢。",
    "thankNote": "棉花糖鬆餅好可愛喔！謝謝小主人把這麼棒的下午茶送給我，我們一起飛吧～",
    "polaroidCaption": "窗台微風裡的棉花糖鬆餅"
  },
  {
    "id": "tea_cinnamon_05",
    "img": "./assets/images/tea/tea_cinnamon_05.webp",
    "hero": "cinnamon",
    "teaName": "焦糖肉桂烤布丁",
    "teaIcon": "🍮",
    "cost": 250,
    "story": "淡淡的肉桂香與焦糖甜味交織在一起，大耳狗輕輕拍著耳朵在空中轉了個小圈。他用小湯匙舀起滑嫩布丁，溫柔地看著你，連空氣都變得甜甜軟軟的。",
    "thankNote": "焦糖肉桂布丁好治癒喔！謝謝小主人一直這麼疼我，我會一直陪在你身邊的。",
    "polaroidCaption": "空中轉圈後的肉桂焦糖甜香"
  },
  {
    "id": "tea_cinnamon_06",
    "img": "./assets/images/tea/tea_cinnamon_06.webp",
    "hero": "cinnamon",
    "teaName": "棉花糖熱可可杯",
    "teaIcon": "☕",
    "cost": 230,
    "story": "溫熱的可可冒著白煙，一顆顆棉花糖浮在上面像小星星，大耳狗輕飄飄地靠過來。他捧著杯子暖暖手，用軟萌的語氣說：「有你陪著，連飛翔都好安心。」",
    "thankNote": "棉花糖熱可可好暖心！謝謝小主人給我的溫柔，下次也要一起享受下午茶喔。",
    "polaroidCaption": "棉花糖可可與安心的飛翔時光"
  }
];

// --- BOND_LEVELS ---
const BOND_LEVELS = [
  { lv: 1,  req: 0,    ultBonus: 0,  starPct: 0,  snackRebate: 0,  title: "🌱 初見小鄰居" },
  { lv: 2,  req: 20,   ultBonus: 4,  starPct: 0,  snackRebate: 0,  title: "🌱 初見小鄰居" },
  { lv: 3,  req: 60,   ultBonus: 8,  starPct: 0,  snackRebate: 0,  title: "🍪 分餅乾玩伴" },
  { lv: 4,  req: 120,  ultBonus: 12, starPct: 1,  snackRebate: 0,  title: "🍪 分餅乾玩伴" },
  { lv: 5,  req: 220,  ultBonus: 16, starPct: 2,  snackRebate: 0,  title: "🍮 午茶小麻吉" },
  { lv: 6,  req: 360,  ultBonus: 20, starPct: 2,  snackRebate: 5,  title: "🍮 午茶小麻吉" },
  { lv: 7,  req: 550,  ultBonus: 24, starPct: 3,  snackRebate: 5,  title: "🎈 冒險好拍檔" },
  { lv: 8,  req: 800,  ultBonus: 28, starPct: 3,  snackRebate: 5,  title: "🎈 冒險好拍檔" },
  { lv: 9,  req: 1100, ultBonus: 32, starPct: 4,  snackRebate: 5,  title: "🌈 秘密基地團" },
  { lv: 10, req: 1500, ultBonus: 40, starPct: 5,  snackRebate: 5,  title: "🌈 秘密基地團" },
  { lv: 11, req: 1900, ultBonus: 42, starPct: 5,  snackRebate: 5,  title: "☁️ 雲朵黏踢踢" },
  { lv: 12, req: 2350, ultBonus: 44, starPct: 6,  snackRebate: 5,  title: "☁️ 雲朵黏踢踢" },
  { lv: 13, req: 2850, ultBonus: 46, starPct: 6,  snackRebate: 5,  title: "💫 心有靈犀星" },
  { lv: 14, req: 3350, ultBonus: 48, starPct: 7,  snackRebate: 5,  title: "💫 心有靈犀星" },
  { lv: 15, req: 3900, ultBonus: 50, starPct: 7,  snackRebate: 8,  title: "🎀 夢幻死黨王" },
  { lv: 16, req: 4600, ultBonus: 52, starPct: 8,  snackRebate: 8,  title: "🎀 夢幻死黨王" },
  { lv: 17, req: 5350, ultBonus: 54, starPct: 8,  snackRebate: 8,  title: "👑 奇蹟星光團" },
  { lv: 18, req: 6150, ultBonus: 56, starPct: 9,  snackRebate: 8,  title: "👑 奇蹟星光團" },
  { lv: 19, req: 7050, ultBonus: 58, starPct: 9,  snackRebate: 8,  title: "💖 永遠的星光摯友" },
  { lv: 20, req: 8000, ultBonus: 60, starPct: 10, snackRebate: 10, title: "💖 永遠的星光摯友" }
];

// --- BATTLE_SHOUT_PRE ---
const BATTLE_SHOUT_PRE = [
  "準備好了嗎？我們一起把題目全部打敗吧！✨",
  "{G}的題目才難不倒我，放馬過來！💪",
  "鉛筆盒準備好、腦袋開機，出發冒險囉！✏️",
  "深呼吸一下，今天手感超好，一定能過關！🌟",
  "怪獸別想逃，看我的{G}知識大絕招！⚡",
  "哇，這隻怪獸看起來好厲害，但我更厲害！✨",
  "布丁狗跟帕恰狗都在幫我加油，我不會輸的！🍮",
  "題目看清楚再點，小心不要掉進陷阱喔！👀",
  "衝呀！打贏這關就有滿滿的星星可以拿！⭐",
  "{G}小冒險家報到，這關就交給我吧！🎒",
  "嘿嘿，這題我上課有聽過，絕對沒問題！📖",
  "暖身完畢！今天也要挑戰連對不中斷！🔥",
  "怪獸你擋到路囉，快把寶物交出來吧！💎",
  "別緊張、慢慢算，我一定可以找到答案！🧠",
  "猜猜看我這關會不會一題都不錯？開始囉！🎯",
  "{G}的實力可不是開玩笑的，看招！🚀",
  "已經等不及要過關回家佈置小屋了！🏠",
  "就算遇到大魔王，我們小隊也完全不怕！🛡️",
  "聽說這關藏著神秘寶物，我要把它帶回家！🎁",
  "叮噹！冒險上課鐘響了，專心迎戰囉！🔔",
  "先吃一口焦糖布丁補充能量，戰鬥開始！🍮",
  "遇到不會的也別怕，還有提示小幫手呢！💡",
  "看看我的{G}頭腦今天有多靈光！✨",
  "怪獸接招吧，我們可是最棒的知識小隊！🐾",
  "3、2、1，全力出擊！今天也要拿第一！🏆"
];

// --- BATTLE_SHOUT_POST ---
const BATTLE_SHOUT_POST = [
  "耶！太棒了，我們成功把怪獸打跑囉！🎉",
  "哼哼，{G}的題目果然輕輕鬆鬆！✨",
  "剛剛那題我答得超快，連我自己都嚇一跳！⚡",
  "過關啦！快來看看拿到多少閃亮亮的星星！⭐",
  "耶呼！腦袋又變聰明一點點的感覺真棒！🧠",
  "這關超好玩的，我想馬上再挑戰下一關！🚀",
  "謝謝小夥伴一起幫忙，我們真是最佳拍檔！🐾",
  "{G}小天才就是我，給自己拍拍手！🌟",
  "差點被騙到，好險我有仔細看題目！💡",
  "耶！賺到好多星星，可以去買新家具囉！🛋️",
  "怪獸逃跑的樣子好好笑，我們大獲全勝！🎉",
  "今天的冒險太順利了，感覺像拿了 100 分！🏆",
  "剛剛那個合體技超帥的，再來一次！🌟",
  "{G}冒險進度又往前一大步囉！🗺️",
  "好有成就感！等一下要給爸媽看我的戰績！🏆",
  "呼～雖然有點緊張，但最後還是贏啦！✨",
  "過關獎勵收進口袋，離解鎖新房間更近了！🏠",
  "哇，這題學會之後，下次遇到類似題目一定也會寫！📖",
  "小隊元氣滿滿，我們繼續往下一關出發！💪",
  "贏了贏了！今天值得吃一顆大布丁慶祝！🍮",
  "{G}的關卡一關一關都被我收服啦！🎖️",
  "連對的感覺好過癮，手感正熱繼續衝！🔥",
  "怪獸下次再來練習吧，我們可是超強的！🛡️",
  "又多認識了新知識，冒險真的越玩越有趣！🌈",
  "任務完成！拍拍灰塵，下一個寶物我來囉！💎"
];
