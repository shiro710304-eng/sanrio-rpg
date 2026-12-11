# Core Memory Snapshot — v6.29.5 (2026-12-11)
- Version: `v6.29.5` | `APP_CACHE = "sanrio-rpg-app-v6-29-5"` | `ASSET_CACHE = "sanrio-rpg-assets-v1"` (LOCKED) | `BANK_CACHE = "sanrio-rpg-banks-v2"` (LOCKED) | `CLOUD_CFG_KEY = "sanrio_rpg_cloud_cfg_G4"` (LOCKED)
- Script Versions: `styles.css?v=6.18.4`, `game_data.js?v=6.29.2`, `game_core.js?v=6.29.3`, `game_cottage.js?v=6.29.5`, `game_party.js?v=6.29.3`, `game_study.js?v=6.29.1`, `game_systems.js?v=6.29.5`, `english_arcade.js?v=6.21.1`, `banks/tts_pronounce_fix.js?v=6.7.3`
- v6.29.5 Hotfix: Removed `backdrop-blur-[1px]` inside scrollable `#modal-body` in `startTowerMode()` (fixes iOS Safari GPU white-tile clipping of lower half of Starlight Tower modal) + added `#modal-body.scrollTop = 0` reset in `showModal()`.
- Includes all v6.29.4 Cottage dialogue expansion (+66 multi-line skits + 12 click lines across Modules A-E, 6-book Pokedex lit/wish hooks, 4-bucket weighted picker).
