# 自動測試

Python 3 + Playwright（Chromium，SwiftShader 軟體繪圖），所有測試由 `file://` 開啟 `build/test_local.html` 或 `build/test_min.html`（`TK_FILE` 環境變數），不需要網路。先執行 `python3 build.py`。

```bash
pip install playwright
playwright install chromium
```

| 腳本 | 用途 | 範例 |
|---|---|---|
| `qa2.py` | 路由 × 裝置 × 語言的版面掃描：橫向溢出、過小的按鈕、裁切文字、未翻譯字串、原始佔位字、壞圖、console 錯誤 | `python3 tests/qa2.py tests/out/q_desk desk zh,en,ja '#/ureax-hg,#/protect-one,#/sealant,#/adhesive' shots` |
| `axe_run.py` | axe-core WCAG 2.1 AA 稽核（需 `npm i axe-core`；路徑由 `AXE` 環境變數指定，未指定時使用 `node_modules/axe-core/axe.min.js`） | `AXE=node_modules/axe-core/axe.min.js python3 tests/axe_run.py tests/out/axe desk,mobile zh,en,ja '#/ureax-hg'` |
| `tk2.py` | 以 JSON 計畫驅動的流程測試（截圖、輪詢、JS、滑鼠／觸控），遊戲與模擬現場都用它 | `TK_FILE=build/test_min.html python3 tests/tk2.py tests/out/g zh desk "$(cat tests/plans/zy_fix.json)"` |
| `stsweep.py` / `stwalk.py` / `stwell.py` / `stshot.py` | 高鐵站上下樓層的視線檢查：固定取樣、實際行走、樓梯井淨空、截圖 | `python3 tests/stsweep.py taichung,taipei,tainan,zuoying mob sw` |
| `open_chk.py` | 起始順序（v83）：載入後直接是御徒町標題、沒有先播影片；影片的島嶼已備妥；「開始」後的飛行在俯衝處轉白、接上飛越台灣的影片（飛行停在原處等候、標題不出現、飛行自己的讀數與略過鈕收起），片尾的片名與聲音標示，結束後降落臺北並開始遊玩；影片中按略過；同一階段第二次不再播放；載入畫面與標題畫面的「直接看技術資料」按鈕（位置、寬度、開啟指南並展開產品選單）。`SHOTS=1` 另存截圖 | `python3 tests/open_chk.py tests/out/open desk` ／ `python3 tests/open_chk.py tests/out/open mobile boot,tech,fly` |
| `boot_prev.py` | 單獨的載入畫面（不含指南與遊戲）在各尺寸、三種語言的版面：卡片與按鈕都在畫面內、不溢出，並存截圖 | `python3 tests/boot_prev.py tests/out/boot src/_boot.html desk,lap,wide,tab,phone,small,land zh,en,ja` |
| `title_prev.py` | 標題卡片在各尺寸、三種語言是否完整在畫面內、不需捲動，各按鈕的位置與大小（`SHOTS=0` 只列數字） | `python3 tests/title_prev.py tests/out/title 1280x760,390x780,780x360 zh,en,ja` |
| `snd_flow.py` | 聲音解鎖流程（v83 起的順序）：載入畫面的聲音按鈕、標題在觸碰前無聲並有提示、觸碰後標題音樂與車站聲音、開始後標題音樂退出、飛行途中的影片有配樂且不再出現「輕觸開啟聲音」（`TAP=boot｜title｜none`） | `TK_FILE=build/test_min.html DEV=mobile TAP=boot python3 tests/snd_flow.py` |
| `rec_flow.py` | 同上，但以 http 開啟，確認播放的是管弦樂錄音（影片從第幾秒起播、標題每一輪的錄音）；先在倉庫根目錄執行 `python3 -m http.server 8766` | `BASEURL=http://127.0.0.1:8766/ TK_FILE=build/test_min.html DEV=desk TAP=boot python3 tests/rec_flow.py` |
| `dev_chk.py` | 「系統由 好時新創 開發」標示：載入、標題、開場影片結尾、轉場、乘車影片、各面板、結算畫面、模擬現場的用字與位置；遊玩畫面不得出現（`SHOTS=1` 另存截圖） | `python3 tests/dev_chk.py tests/out/dev desk zh,en,ja` |
| `ann_chk.py` | 車站廣播（以替身語音記錄會說出的內容）：高鐵四站與御徒町的進站、上車、發車、宣導廣播，語言與語音的選擇、月台與目的地、畫面字幕的語言與位置、靜音、裝置無語音時的退路 | `python3 tests/ann_chk.py tests/out/ann desk zh tpe,all4,tyo,mute,novoice` |
| `ad_chk.py` | 接著劑指南（三種工法、六支產品）的功能檢查，以及四本指南與產品選單不再出現已移除的產品與用語、內文產品名稱不加粗 | `python3 tests/ad_chk.py desk zh,en,ja` |
| `cam_chk.py` | 鏡頭與操作：滑鼠鍵盤時畫面上的按鈕（旋轉、拉遠拉近、回到背後、切換視角、W A S D、Shift、城市中的動作鍵）與其按鍵標示、互不重疊、都在畫面內；`,` `.` `-` `=` `C`、滑鼠拖曳與各按鈕的作用；點地面行走時鏡頭繞到背後、側向移動時不轉動；觸控時左半邊走路、右半邊轉視角、可同時進行、同側兩指縮放 | `python3 tests/cam_chk.py tests/out/cam desk zh isle,city,tkw` |
| `rot_chk.py` | 鏡頭列按鈕的圖示（v84）：畫質面板開啟前、開啟中、關閉後，六顆按鈕都仍是圖示而沒有被寫入文字；面板自己的「目前：…」標示照常顯示。在御徒町步行與臺北各檢查一次 | `python3 tests/rot_chk.py mobile zh,en,ja` |
| `fx_chk.py` | 御徒町的畫面與模型（v85）：後製流程讀得到深度；環境光遮蔽與螢幕空間反射在御徒町開啟、可個別開關、畫質面板有對應的兩列；雨天時有反射與沒有反射的畫面確實不同；白天下雨時屋簷區域保留（其下乾燥）而不發光；七種車輛的車身沒有壞點、不超出自身的長寬高；高架橋下有乾燥區；到臺北後兩種效果與地面變化都關閉 | `python3 tests/fx_chk.py high`（另有 `mid`、`low`） |
| `fx_shots.py` | 御徒町各視角的成品圖，以及遮蔽、反射、光滑度三張除錯圖；可指定等級、時刻、天氣（`WX` 為 WMO 代碼：63 雨、1 晴） | `WX=63 python3 tests/fx_shots.py tests/out/fx high exitN,p34n,taxi,bld 20.5 on,ao,ssr,gloss` |
| `fx_perf.py` | 同一畫面在兩種效果全關／只開遮蔽／只開反射／全開時各畫三次的平均時間，以及三角形數與繪製次數（軟體繪圖下只有比例有意義） | `python3 tests/fx_perf.py high 960x540` |
| `nav_scan.py` | 御徒町的帶路（v86）：約一萬個站位（月台、大廳、樓梯、北口前、巷道、高架另一側、馬路兩側）與貼著每個障礙物的站位都找得到往月台（或往北口）的路；十一個起點實際走完全程並到達，過馬路時在路緣等行人綠燈、沒有違規 | `python3 tests/nav_scan.py 0.5`（`WALK_ONLY=1` 只走全程；`REG=east,road` 只掃指定區域；`DBG=1` 列出失敗站位周圍的狀態） |
| `gate_chk.py` | 御徒町的改札（v87）：六條閘道中兩條關閉且不可通行；進站、出站各走一次——在擋板前一步取出 IC 卡、手臂舉向讀卡區、讀卡燈亮且只感應一次、到達擋板時已擺開、通過後卡片收起且擋板關閉；由帶路帶上月台途中恰好感應一次 | `python3 tests/gate_chk.py tests/out/gate`（加 `shots` 另存三張感應瞬間的完整繪圖） |
| `sp_fx.py` | 招式的光影與加色光（v88）：五種架式各出一招，光影有畫出、三秒後全數移除；三種必殺技結束後護罩、光彈、光柱都已移除，引燃的火與煙自行結束；在牆面前放一片加色的光，光滑度的畫面與沒有這片光時相同；後製著色器已宣告完整精度的取樣器（手機顯示卡否則以 16 位元浮點數讀回深度），裝置上的深度精度實測通過；指定實測不通過時兩道處理都不啟用 | `python3 tests/sp_fx.py tests/out/sp`（加 `mid shots` 另存必殺技過程中有反射與沒有反射的畫面） |
| `hs_audit.py` | 模擬現場（v89）：四份指南的每個情境依序實跑——每一工序鏡頭移動與轉動的量、到位時工作點是否在畫面內、施作中工具是否離開畫面、是否中斷或卡住、工具是否自動備妥、勘查要按幾次「下一處」，並截圖；`hs_sum.py` 把紀錄整理成一行一工序 | `python3 tests/hs_audit.py tests/out/hs sl,ux,po,ad "" 1280x720 1`，再 `python3 tests/hs_sum.py <log>`；新舊對照 `python3 tests/hs_cmp.py <舊 log> <新 log>` |
| `hs_struct.py` | 模擬現場的結構（v89）：勘查最後一站的結構透視（混凝土半透明、鋼筋與基礎可見、構造說明），以及指南本身的 3D | `python3 tests/hs_struct.py tests/out/st po blockwall,concrete` |
| `dup_chk.js` | 組合後的程式（v88）：同一範圍內沒有重複宣告的函式（各模組共用同一個範圍，後宣告的會無聲地取代先宣告的），也沒有以同一個名稱保存兩次的被包裝函式；以建置所用的 terser 解析。`build.py` 每次建置都會執行，有重複即建置失敗 | `node tests/dup_chk.js build/_build_check.js` |
| `oka_chk.py` / `tyo_shots.py` | 御徒町站：月台門只在列車停妥開門時開啟、發車前關閉；出發案內看板的內容（山手線「約 n 分後／まもなく／停車中」，京浜東北線的種別、時刻、行先）；時鐘；街道到月台的路徑仍可尋得。`tyo_shots.py` 以對照照片的固定視點截圖 | `python3 tests/oka_chk.py tests/out/oka high` ／ `TKTIER=high python3 tests/tyo_shots.py tests/out/tyo low p34n,p12s,gate,arch,corner` |
| `snd_chk.py` | 御徒町站的音效（以分析器監聽街道音效輸出，檢查各音效的音高是否出現）：月台門與列車車門的提示音、樓梯口鳥鳴、改札口導盲鈴與讀卡提示音、主角通過改札的提示音。只確認有發聲，不判斷聽感 | `python3 tests/snd_chk.py tests/out/snd` |
| `kak_chk.py` | 御徒町路口的音響信號「カッコー／カカッコー」（v90）：在頁面載入前掛鉤 Web Audio，記錄所有排程（振盪器、頻率、增益與延遲數值、斜坡、連線），只憑紀錄重建每個音並逐項比對量測值（音高、半振幅長度、間隔、兩端交替時間、+1.9 dB）；另以 AudioWorklet 在音訊執行緒逐樣本錄下路口的乾訊號與匯流排，用分析錄音的同一方法再量一次（並檢查諧波、開關速度）；只在行人綠燈恆亮時發聲、綠燈閃爍與紅燈期間匯流排靜音、夜間（遊戲時鐘 22:00）不叫；反射的延遲與位準與街道幾何一致 | `python3 tests/kak_chk.py tests/out/kak` |
| `ann_rt.py` | 御徒町站廣播的實際節奏（不加速）：站在月台上若干秒，列出每一句廣播何時播出、排隊等了多久、哪些因為過時而略過；用來確認同一班列車的預告、接近、到站、關門廣播依序而不擁擠 | `python3 tests/ann_rt.py 200` |
| `night_chk.py` | 御徒町站的夜間照明：入夜後「亮區」啟用、白天關閉；她站在月台、改札、樓梯時在亮區內（頭燈調暗），在街上則不在；同一視點分別以燈亮與強制關燈各畫一張，亮的那張地面明顯較亮。截圖存於輸出資料夾 | `python3 tests/night_chk.py tests/out/night plat,hall,stair,street` |
| `jit_chk.py` | 鏡頭靜止檢查：她站在御徒町站的月台、改札或街道上不動（各位置 × 八個方向），以不均勻的每格時間（模擬手機）逐格推進；鏡頭定下來之後，位置、角度、視野都不得再變動。列車進站掃過鏡頭所在位置時的單次切換會列出，需人工判讀 | `python3 tests/jit_chk.py mobile plat,hall,street 200` |
| `cred_chk.py` | 標題畫面與載入畫面的聲音標示：完整、不被裁切、在畫面內，標題卡片不超出視窗（手機與桌面、三種語言） | `python3 tests/cred_chk.py mobile zh,en,ja` |
| `rights_chk.py` | 著作權聲明（v91）：頁尾的 © 聲明常駐顯示；`#rights` 展開完整聲明（十一項；v95 起含人物模型與動作）並在畫面內，列出所有權利人與授權（VOICEVOX 各角色、MIT、OFL、CC0、CC BY 4.0…），連結 LICENSE 與 THIRD_PARTY_NOTICES，寬度不溢出；遊戲標題卡的 © 行與「著作權與授權聲明」連結在卡片內、點擊範圍 ≥ 24 px，點擊後離開遊戲並展開聲明；開場片尾逐一完整標示語音（桌機與手機、三種語言） | `python3 tests/rights_chk.py tests/out/rights desk,mobile zh,en,ja` |
| `brand_chk.py` | 競品只以代號表示（v92）：原始碼（略過內嵌的 base64 資料）與四份指南在三種語言下實際呈現的所有文字（含隱藏內容、title／aria-label／alt）都不得出現其他製造商的品牌、產品名稱或型號，也不得連結其文件；UREAX-HG 與密封膠的技術比較仍在，以代號呈現並附說明。v93 起也檢查打膠槍曾仿照的工具品牌；要比對的名稱只以截斷的 SHA-256 雜湊值保存，測試檔本身不含任何名稱 | `python3 tests/brand_chk.py tests/out/brand zh,en,ja` |
| `cover_chk.py` | 遊戲後方的指南（v94）：開啟時遊戲蓋住頁面，後方的指南只建立頁面本身、不建立 3D（主視覺、3D 模型、剖面與步驟圖）；從標題的「技術資料」進入指南後才建立並產生步驟圖；直接以網址開啟的指南照舊立即建立；回到遊戲期間不再產生步驟圖、再回到指南時 3D 仍在；全程無頁面錯誤 | `python3 tests/cover_chk.py desk ux,sl` |
| `people_chk.py` | 人物模型（v95–v97）：v97 起另查 Max（訓練中心門口：身體、眼鏡、手錶、身高；依天氣換衣；揮手）、軟體公司的業務（草地：坐姿、開襟衫、揮手；長椅：坐姿、咖啡舉到嘴邊）與雨中撐傘（傘柄在手中）；先以 http 開啟（模型檔在 `chars/`），臺北訓練中心四位施工人員（UREAX-HG、密封膠為男性，PROTECT ONE、接著劑為女性）為寫實人物、繪製人物隱藏、身高 1.71／1.58 m、腳底著地、長袖、背心、安全帽；行走 3 秒雙腳輪流著地、腳底不離地；再以檔案開啟（v96 起同樣載入寫實人物）、讓女性模型檔載入失敗（兩位女性保留繪製人物、男性不受影響）、最低畫質（不載入、保留繪製人物）（`SHOTS=1` 另存截圖；先在倉庫根目錄執行 `python3 -m http.server 8766`） | `BASEURL=http://127.0.0.1:8766/ python3 tests/people_chk.py tests/out/people desk` |
| `evo_chk.py` | 解決方案導覽與進化後的介面（v99）：頁面不比螢幕寬；頁首有導覽鈕、搜尋鈕與進度線，產品選單仍在；封面下有四個入口與搜尋；導覽面板以按鈕、`/`、`Ctrl+K` 開啟，是對話框、焦點留在面板內、`Esc` 關閉並回到原按鈕；四個入口各自列出指南的全部情境、產品（含開啟製造商產品頁的外部產品）、關鍵優勢與章節；情境卡片到正確的指南、章節並選好情境；面板提到的每個章節都在頁面上；搜尋可找、方向鍵選、Enter 前往、找不到時有說明；長表格收合並可展開、再收合；桌面往下閱讀時頁首收起與進度線前進；手機的底部工具列（四鈕、高度 ≥ 44 px）、章節面板與試算鈕；三語、無頁面錯誤。`python3 tests/evo_chk.py <輸出資料夾> <desk|mobile> [zh,en,ja]` |
| `sc3.py` | 開場音樂與標題音樂離線渲染：每秒音量（dBFS）、峰值、WAV | `python3 tests/sc3.py` |

`tests/plans/` 內是 `tk2.py` 用的計畫：`zy_fix.json`（高鐵流程與車站）、`hs8_plan.json`（模擬現場）、`film_plan.json`（開場影片）、`fl6.json`（飛行）、`vc2.json`（飛行中語音）、`hz3.json`（乘車影片的霧）、`hq_plan.json`（手機 HUD）、`op71_plan.json`（開場影片與標題）。其中 `film_plan.json`、`op71_plan.json` 是 v83 之前「載入後先播影片」的流程，留作影片本身（`ISLE_x.op.start()`）的檢查；新的順序由 `open_chk.py` 檢查。

頁面在測試時以 `window.ISLE_TEST = 1` 啟動，會把被攔截的例外重新拋出；`window.FAST3D`、`window.NO_GOV` 降低 3D 負載並略過政府開放資料的讀取。測試用的鉤子都掛在 `window.ISLE_x`。測試模式下飛行不會播放飛越台灣的影片（逐格推進的測試才不會停在途中），需要時加上 `window.ISLE_TOUR = 1`（依每階段一次的規則）或 `'always'`；`window.ISLE_NOTOUR = 1` 則一律不播。
