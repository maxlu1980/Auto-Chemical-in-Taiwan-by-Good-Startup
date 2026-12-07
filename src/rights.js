/* ===== [rights.js] ===== */
/* ===== (v91) the copyright and licence notices, shown in full at the foot of every page (and opened from the game's title card):
   whose each part of the site is, and under which terms the third-party parts are used — the same facts as LICENSE and
   THIRD_PARTY_NOTICES.md in the repository, in the reader's language ===== */
var RIGHTS = (function () {
  var GH = 'https://github.com/maxlu1980/Auto-Chemical-in-Taiwan-by-Good-Startup/blob/main/';
  var L = {
    zh: [
      ['Good Startup LTD.（好時新創有限公司）', '本網站的原始碼、版面設計、文字（含翻譯與整理）、插圖與示意圖、3D 場景與模型、第一人稱施工模擬、「AUTO 台灣島」遊戲、合成音效、車站廣播詞與提示音、音樂編曲與錄音：© 2026 Good Startup LTD.，保留一切權利。除下列另有標示者外，未經書面同意，不得重製、散布、改作或作商業利用。授權洽詢：info@good-startup.com'],
      ['AUTO CHEMICAL INDUSTRY CO., LTD.（オート化学工業株式会社）', '公司名稱與標誌、商品名稱、型錄、技術資料、試驗報告與安全資料表的內容，其著作權與商標權屬 AUTO CHEMICAL INDUSTRY CO., LTD.；角色「ルナちゃん（ケミカルナ）」為該公司的原創角色。本站以台灣認定代理店的身分，依製造商資料整理轉載，僅供產品說明與施工參考。'],
      ['軟體元件', 'three.js r147（MIT License，Copyright © 2010–2022 Three.js Authors）；three-mesh-bvh 0.5.23（MIT License，Copyright © 2018 Garrett Johnson）；docx（MIT License，Copyright © 2015 Dolan Miu）；pdfmake 0.3.11（MIT License，Copyright © 2014 Bartek Pampuch）。各元件的著作權聲明與授權條款全文見 THIRD_PARTY_NOTICES。'],
      ['字型', 'Noto Sans CJK TC／JP（SIL Open Font License 1.1，Copyright © 2014–2021 Adobe；內嵌於產生的 PDF）；Barlow、Oswald、Noto Sans TC、Noto Sans JP（SIL Open Font License 1.1；經 Google Fonts 載入）。'],
      ['語音', '角色語音：VOICEVOX:春日部つむぎ。御徒町站日語廣播：VOICEVOX:後鬼、VOICEVOX:玄野武宏。英語廣播：Kokoro-82M（hexgrad，Apache License 2.0）。依各音聲庫的使用規約標示；這些語音音檔不適用本站的著作權授權，亦不得去除標示另行散布。'],
      ['音樂', '鄧雨賢〈望春風〉（1933）、〈雨夜花〉（1934）的旋律屬公共領域（作曲者於 1944 年逝世），未使用歌詞；編曲與錄音 © 2026 Good Startup LTD.。樂器取樣：VS Chamber Orchestra: Community Edition（VSCO 2 CE，Versilian Studios，CC0 1.0）。'],
      ['路口音響信號', '御徒町路口的「カッコー／カカッコー」依一段公開影片的錄音逐音量測參數（音高、長度、間隔、音量差），由本站以 Web Audio 即時合成；該錄音未被使用，也未收錄於本站，其著作權屬原權利人。'],
      ['天氣資料', '台灣各地：Open-Meteo（資料依 CC BY 4.0 授權，Weather data by Open-Meteo.com）。東京御徒町與臺北車站（僅限 claude.ai 版本）：AccuWeather，經觀看者自己的連接器讀取。'],
      ['地名、地標與品牌', '遊戲中的車站、地標與店鋪為本站原創的簡化造型，真實地名僅作為地點標示；所有品牌與商標屬各權利人，不代表合作或背書。'],
      ['人物模型與動作', '訓練場的施工人員與主任講師：本站以業主自有的人物建置流程產生的原創寫實人物（35 歲的日本男性與女性）。人體基底、骨架與蒙皮權重取自 MPFB2，皮膚、頭髮、眉毛、睫毛、眼睛與衣物取自 MakeHuman 素材（皆為 CC0 1.0）；走路與跑步的動作取自 CMU Graphics Lab Motion Capture Database（mocap.cs.cmu.edu，The database was created with funding from NSF EIA-0196217）。模型載入使用 three.js r147 的 GLTFLoader 與 SkeletonUtils（MIT License）。Max 與軟體公司的業務：依業主提供的造型參考製作，身體、衣物（重新上色）與動作同上，頭部、髮型、眼鏡與配件為本站以程式雕塑的原創造型。'],
      ['產生的文件', '以本站文件產生器產出的文件由使用者以其名義發行；文件中引用的產品資料與商品名稱，權利仍屬 AUTO CHEMICAL INDUSTRY CO., LTD.。']
    ],
    en: [
      ['Good Startup LTD. (好時新創有限公司)', 'The source code, layout, texts (translations and compilations included), illustrations and diagrams, 3D scenes and models, first-person jobsite simulations, the game “AUTO ISLAND · TAIWAN”, synthesized sounds, station announcement scripts and chimes, musical arrangements and recordings of this site: © 2026 Good Startup LTD. All rights reserved. Except where stated otherwise below, no part may be reproduced, distributed, adapted or used commercially without written permission. Licensing: info@good-startup.com'],
      ['AUTO CHEMICAL INDUSTRY CO., LTD. (オート化学工業株式会社)', 'The company name and logo, product names, and the content of catalogues, technical data, test reports and safety data sheets are the copyright and trademarks of AUTO CHEMICAL INDUSTRY CO., LTD.; the character “Luna-chan” (ルナちゃん, ケミカルナ) is an original character of the company. This site compiles and reproduces the manufacturer’s material as its authorized agent for Taiwan, for product information and application reference only.'],
      ['Software', 'three.js r147 (MIT License, Copyright © 2010–2022 Three.js Authors); three-mesh-bvh 0.5.23 (MIT License, Copyright © 2018 Garrett Johnson); docx (MIT License, Copyright © 2015 Dolan Miu); pdfmake 0.3.11 (MIT License, Copyright © 2014 Bartek Pampuch). The full copyright notices and licence terms are in THIRD_PARTY_NOTICES.'],
      ['Fonts', 'Noto Sans CJK TC / JP (SIL Open Font License 1.1, Copyright © 2014–2021 Adobe; embedded in the generated PDFs); Barlow, Oswald, Noto Sans TC, Noto Sans JP (SIL Open Font License 1.1; loaded from Google Fonts).'],
      ['Voices', 'Character voice: VOICEVOX:春日部つむぎ. Okachimachi station announcements in Japanese: VOICEVOX:後鬼, VOICEVOX:玄野武宏. English announcements: Kokoro-82M (hexgrad, Apache License 2.0). Credited as each voice library’s terms require; these voice files are not covered by this site’s licence and may not be redistributed without their credits.'],
      ['Music', 'The melodies of Teng Yu-hsien’s “Bāng Chhun-hong” (1933) and “Ú-iā-hue” (1934) are in the public domain (the composer died in 1944); no lyrics are used. Arrangements and recordings © 2026 Good Startup LTD. Instrument samples: VS Chamber Orchestra: Community Edition (VSCO 2 CE, Versilian Studios, CC0 1.0).'],
      ['Crossing signal sound', 'The “kakkō / kakakkō” at the Okachimachi crossing is synthesized live with Web Audio from parameters measured note by note on the audio of a published video (pitch, length, spacing, level difference); the recording itself is neither used nor included in this site, and its copyright remains with its owner.'],
      ['Weather data', 'Across Taiwan: Open-Meteo (data under CC BY 4.0 — Weather data by Open-Meteo.com). Tokyo Okachimachi and Taipei Main Station (claude.ai version only): AccuWeather, read through the viewer’s own connector.'],
      ['Places, landmarks and brands', 'The stations, landmarks and shops in the game are this site’s own simplified designs; real place names serve only as labels. All brands and trademarks belong to their owners; their appearance implies no partnership or endorsement.'],
      ['People and their motion', 'The workers and the lead trainers of the training grounds: original realistic people (Japanese adults of 35, a man and a woman) built with the owner’s own character pipeline. Body, skeleton and skin weights from MPFB2; skin, hair, brows, lashes, eyes and clothes from the MakeHuman assets (all CC0 1.0); walking and running from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu — the database was created with funding from NSF EIA-0196217). The models are loaded with three.js r147’s GLTFLoader and SkeletonUtils (MIT License). Max and the software company’s account manager: made after the owner’s own references, with the same bodies, clothes (recoloured) and motion; their heads, hair, glasses and accessories are original shapes sculpted in this site’s code.'],
      ['Generated documents', 'Documents produced with this site’s document generator are issued by the user in the user’s own name; the product data and product names quoted in them remain the rights of AUTO CHEMICAL INDUSTRY CO., LTD.']
    ],
    ja: [
      ['Good Startup LTD.（好時新創有限公司）', '本サイトのソースコード、レイアウト、文章（翻訳・編集を含む）、イラストと図、3D シーンとモデル、一人称の施工シミュレーション、ゲーム「AUTO アイランド・台湾」、合成音、駅放送の文案とチャイム、音楽の編曲と録音：© 2026 Good Startup LTD. All rights reserved. 下記で別途表示するものを除き、書面による許可なく複製、配布、改変、商用利用することを禁じます。ライセンスのお問い合わせ：info@good-startup.com'],
      ['オート化学工業株式会社（AUTO CHEMICAL INDUSTRY CO., LTD.）', '社名とロゴ、商品名、カタログ・技術資料・試験報告書・安全データシートの内容の著作権と商標権は、オート化学工業株式会社に帰属します。キャラクター「ルナちゃん（ケミカルナ）」は同社のオリジナルキャラクターです。本サイトは台湾の認定代理店として、製造元の資料を整理・転載しており、商品説明と施工の参考のみを目的とします。'],
      ['ソフトウェア', 'three.js r147（MIT License、Copyright © 2010–2022 Three.js Authors）、three-mesh-bvh 0.5.23（MIT License、Copyright © 2018 Garrett Johnson）、docx（MIT License、Copyright © 2015 Dolan Miu）、pdfmake 0.3.11（MIT License、Copyright © 2014 Bartek Pampuch）。各コンポーネントの著作権表示とライセンス全文は THIRD_PARTY_NOTICES をご覧ください。'],
      ['フォント', 'Noto Sans CJK TC／JP（SIL Open Font License 1.1、Copyright © 2014–2021 Adobe、生成する PDF に埋め込み）、Barlow・Oswald・Noto Sans TC・Noto Sans JP（SIL Open Font License 1.1、Google Fonts から読み込み）。'],
      ['音声', 'キャラクター音声：VOICEVOX:春日部つむぎ。御徒町駅の日本語放送：VOICEVOX:後鬼、VOICEVOX:玄野武宏。英語放送：Kokoro-82M（hexgrad、Apache License 2.0）。各音声ライブラリの利用規約に従ってクレジットを表示しています。これらの音声ファイルは本サイトのライセンスの対象外であり、クレジットを外して再配布することはできません。'],
      ['音楽', '鄧雨賢《望春風》（1933）・《雨夜花》（1934）の旋律はパブリックドメイン（作曲者は 1944 年没）で、歌詞は使用していません。編曲と録音 © 2026 Good Startup LTD.。楽器サンプル：VS Chamber Orchestra: Community Edition（VSCO 2 CE、Versilian Studios、CC0 1.0）。'],
      ['交差点の音響信号', '御徒町の交差点の「カッコー／カカッコー」は、公開動画の音声を一音ずつ測定したパラメータ（音高、長さ、間隔、音量差）から Web Audio でリアルタイム合成しています。録音そのものは使用しておらず、本サイトにも収録していません。録音の著作権は権利者に帰属します。'],
      ['気象データ', '台湾各地：Open-Meteo（データは CC BY 4.0、Weather data by Open-Meteo.com）。東京・御徒町と台北駅（claude.ai 版のみ）：AccuWeather、閲覧者ご自身のコネクタ経由で取得。'],
      ['地名・ランドマーク・ブランド', 'ゲーム内の駅、ランドマーク、店舗は本サイト独自の簡略化したデザインで、実在の地名は場所の表示にのみ用いています。すべてのブランドと商標は各権利者に帰属し、提携や推奨を意味するものではありません。'],
      ['人物モデルと動作', '訓練場の作業員と主任講師：オーナー自身の人物制作工程で作った、オリジナルの写実的な人物（35 歳の日本人男性と女性）。人体のベース、骨格、スキンウェイトは MPFB2、肌・髪・眉・まつ毛・目・衣服は MakeHuman の素材（いずれも CC0 1.0）、歩行と走行の動作は CMU Graphics Lab Motion Capture Database（mocap.cs.cmu.edu、The database was created with funding from NSF EIA-0196217）によります。モデルの読み込みには three.js r147 の GLTFLoader と SkeletonUtils（MIT License）を使用しています。Max とソフトウェア会社の営業担当：オーナー提供の参考画像をもとに制作。体・衣服（色を変更）・動作は上記と同じで、頭部・髪型・眼鏡・小物は本サイトのプログラムで造形したオリジナルです。'],
      ['生成される文書', '本サイトの文書作成機能で作成した文書は、利用者が自らの名義で発行するものです。文書に引用された商品データと商品名の権利は、引き続きオート化学工業株式会社に帰属します。']
    ]
  };
  var LINKS = { zh: [['LICENSE（授權條款）', GH + 'LICENSE'], ['THIRD_PARTY_NOTICES（第三方授權）', GH + 'THIRD_PARTY_NOTICES.md'], ['Open-Meteo', 'https://open-meteo.com/']],
    en: [['LICENSE', GH + 'LICENSE'], ['THIRD_PARTY_NOTICES', GH + 'THIRD_PARTY_NOTICES.md'], ['Open-Meteo', 'https://open-meteo.com/']],
    ja: [['LICENSE（ライセンス条項）', GH + 'LICENSE'], ['THIRD_PARTY_NOTICES（第三者ライセンス）', GH + 'THIRD_PARTY_NOTICES.md'], ['Open-Meteo', 'https://open-meteo.com/']] };
  function render(lang, box) { if (!box) return; var S = L[lang] || L.zh, dl = document.createElement('dl'); dl.className = 'rights__list';
    S.forEach(function (r) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; dl.appendChild(dt); dl.appendChild(dd); });
    var ul = document.createElement('ul'); ul.className = 'rights__links'; (LINKS[lang] || LINKS.zh).forEach(function (k) { var li = document.createElement('li'), a = document.createElement('a'); a.href = k[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = k[0]; li.appendChild(a); ul.appendChild(li); });
    box.textContent = ''; box.appendChild(dl); box.appendChild(ul); }
  /* open the notice and bring it into view (from the game's title card, or an address ending in #rights); held there while the page above
     it is still being laid out, until the reader scrolls */
  function open() { var d = document.getElementById('rightsMore'), el = document.getElementById('rights'); if (d) d.open = true; if (!el) return; var moved = false;
    function stop() { moved = true; } ['wheel', 'touchstart', 'keydown'].forEach(function (e) { window.addEventListener(e, stop, { once: true, passive: true }); });
    function go() { if (moved) return; var H = document.getElementById('siteHeader'), mb = H && H.querySelector('.mainbar'); el.style.scrollMarginTop = ((window.innerWidth <= 900 && mb ? mb.offsetHeight : H ? H.offsetHeight : 0) + 12) + 'px';
      var de = document.documentElement, was = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; el.scrollIntoView({ block: 'start' }); de.style.scrollBehavior = was; }
    go(); [300, 900, 2000].forEach(function (t) { setTimeout(go, t); }); }
  return { render: render, open: open, data: L };
})();
window.ACRights = RIGHTS;
