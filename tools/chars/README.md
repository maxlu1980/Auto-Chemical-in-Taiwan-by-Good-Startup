# 訓練場的人物模型（v95）

`worker_m.glb`（男性，1.71 m）與 `worker_f.glb`（女性，1.58 m）：訓練場示範工地的施工人員與各城主任講師所用的寫實人物，35 歲的日本成人，原創、參數化的臉與身形。建置時（`build.py`）各轉為 base64 的腳本檔 `docs/chars/worker_m.js`、`worker_f.js`（v96 起；腳本檔在 GitHub Pages、artifact 與以檔案開啟的網頁都能載入），網頁在第一位人物出現時才載入（`src/jobsite_people.js`）；載入失敗、超出預算或最低畫質時保留原本的繪製人物。

## 怎麼做的

- 建置工具：業主另一個專案（私人）的人物建置流程 `mh_build.py`，以本資料夾的規格產生：
  `mh_build.py --spec worker_m.json --quantize --webp 86 --tex-max 1024`（女性同）。工具本身不收錄於本倉庫。
- 年齡：MakeHuman 的年齡參數 0.5 為 25 歲、1.0 為 90 歲，35 歲取 0.5 + (35 − 25) / (90 − 25) × 0.5 = 0.5769。
- 族群：資料集的 asian 1.0（東亞成人的體型與臉型；資料集沒有更細的國別設定）。臉部細節以少量目標微調，不仿照任何真人。
- 皮膚：資料集沒有 35 歲的皮膚，以 young asian 與 middleage asian 兩張貼圖混合（男性 58:42、女性 64:36），在規格中以 `skins/asian_male_35`、`skins/asian_female_35` 引用。
- 衣物與鞋：沿用該專案人物的 male_casualsuit06／female_casualsuit01 與 shoes04／shoes02（標誌與文字依規格塗除）；網頁中改為工作服的顏色、加上長袖、反光背心與安全帽。
- 檢查值見 `worker_m.report.json`、`worker_f.report.json`（面數、骨頭數、貼圖）。

## 來源與授權

- 人體基底、體型目標、骨架與蒙皮權重：MPFB2 2.0.18（commit `d9648f3`）的資料，CC0 1.0。
- 眼球：MakeHuman（commit `a8bc2d5`）的資料，CC0 1.0。
- 皮膚、頭髮、眉毛、睫毛、衣物、鞋：MakeHuman「system assets」素材包，CC0 1.0（zip 的 sha256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`）。
- 走路與跑步：CMU Graphics Lab Motion Capture Database（mocap.cs.cmu.edu；The database was created with funding from NSF EIA-0196217），見 `src/data_motion.js`。

## 檔案的 SHA-256

| 檔案 | SHA-256 |
|---|---|
| `tools/chars/worker_m.glb` | `3dd7d9d3d4353ddb2115ea257e59a5e296ca9afe6be0fdc1dbb1a474621033f3` |
| `tools/chars/worker_f.glb` | `940d06c5eee8e7c67541dfe6d7264769b29076dbb76bc09c204849f9b353380c` |
| 混合皮膚 `asian_male_35_diffuse.png`（建置時的中間檔，未收錄） | `420c737c95f39a6ea10a6f42b5abfb0720f2f5ecf0040931720eb65534674c37` |
| 混合皮膚 `asian_female_35_diffuse.png`（同上） | `5576f670b3a2d4aaf5ffbd70d51e2765f4a52076cedf9658660200816ade1b3f` |

## Max 與軟體公司的業務（v97、v98）

依業主提供的造型參考（立體卡通風，約五頭身）製作，用於 Max 出現的四處（各城訓練中心門口、台中的櫃台、酒吧吧台、雨中撐傘）與業務出現的兩處（大安森林公園的長椅、台北車站南側的草地）。

- 身體與衣物：同一套建置流程，只建身體、衣物與鞋（不含寫實的頭部、頭髮、眉毛、睫毛與眼睛），規格 `max_warm.json`、`max_cool.json`、`ol_casual.json`、`ol_day.json`。v98 起身體套用本站自製的體型目標 `custom/toon-body`（`toon_body_target.py`：全身寬度 ×0.86、厚度 ×0.90），身體高度縮為 Max 1.59 m、業務 1.475 m，加上放大的頭部後總高約 1.74 m 與 1.60 m（約五頭身）。
  - `max_warm.glb`：深炭灰短袖 T 恤、黑色長褲、白球鞋（male_casualsuit06、shoes05 重新上色，標誌塗除）
  - `max_cool.glb`：橄欖綠外套、黑襯衫、深色長褲、白球鞋（male_casualsuit05、shoes05 重新上色）
  - `ol_casual.glb`：黑色上衣、深藍牛仔褲、白球鞋（female_casualsuit01、shoes05 重新上色，標誌塗除）
  - `ol_day.glb`：黑色洋裝的上身、白球鞋（female_elegantsuit01、shoes05 重新上色）；裙襬在網頁中以程式產生
- 貼圖：`stylize_assets.py`（本站原創程式，`python3 -I stylize_assets.py <素材包> <makehuman data> <mpfb data>`）把素材包的衣物與鞋重新上色、塗除標誌；球鞋的鞋面改為素面白色（原素材側邊的條紋、透氣孔與字樣都塗除）、鞋底改為單一深色；牛仔褲的褲腳與縫線外緣以鄰近的布色填滿（不露出貼圖底色）。網頁中皮膚改為單一膚色，業務的襪子不顯示（露出腳踝）。
- 頭部（圓臉、手繪的眼睛、眉毛、嘴與腮紅，睜眼與閉眼兩張）、頭髮、眼鏡、手錶、T 恤胸口的原創小圖樣、工作褲口袋、外套的帽子、吧台圍裙、開襟衫、洋裝裙襬、斜背包與咖啡杯：`src/people_style.js` 與 `src/jobsite_people.js` 以程式產生，執行時接在骨架上，不使用外部模型。參考圖中 T 恤胸口的圖樣近似特定品牌的標誌，未予仿製。
- 動作：同 `src/jobsite_people.js`，另加坐在長椅上（喝咖啡）、坐在草地上、揮手、撐傘與轉頭。

| 檔案 | SHA-256 |
|---|---|
| `tools/chars/max_warm.glb` | `fb88bfdceba622c98c5f4358249279e6ffa331807a2cfa31c5542db0e5834d06` |
| `tools/chars/max_cool.glb` | `3bc7c88bda48eb67f4930159618f6a2daec4443b0a8f2a5c1e04bff68d0ccbe2` |
| `tools/chars/ol_casual.glb` | `e73dcc0222b41330da7ffbd5798c625343adba96e81ed03698978a9ebc28d11f` |
| `tools/chars/ol_day.glb` | `a95359900070b493c52341737ac2bfbaaed4b47e46376435c2ec651bbdaf877a` |
