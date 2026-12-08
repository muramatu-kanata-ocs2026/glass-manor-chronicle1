/* =========================================================
   『雨夜の硝子館 〜紅い鐘と四つの密室〜』v3 本格推理エディション
   全4章＋序章・全24証拠（ミスリード6種含む）・尋問・二証拠コンボ・時刻ロジック
   ========================================================= */
window.GameData = (() => {
  "use strict";

  const CHARACTERS = {
    aoi: {
      id: "aoi",
      name: "蒼井 朔",
      role: "私立探偵",
      bio: "冷静な観察眼と緻密な論理で難事件を解決する若手探偵。九条厳一郎からの謎めいた招待状を受け、助手の栞とともに硝子館を訪れた。"
    },
    shiori: {
      id: "shiori",
      name: "白瀬 栞",
      role: "探偵助手",
      bio: "蒼井事務所の助手兼記録係。時刻や微細な違和感を見逃さず手帳に克明に記録する。今夜のすべての捜査資料は彼女の手帳に集約されている。"
    },
    reina: {
      id: "reina",
      name: "九条 玲奈",
      role: "当主の姪",
      bio: "厳一郎の弟・誠一の娘。10年前のアトリエ火災で両親を亡くし九条家に引き取られた。ピアニストとしても高い腕前を持つ。"
    },
    kurosawa: {
      id: "kurosawa",
      name: "黒沢 誠司",
      role: "老執事",
      bio: "九条家に30年仕える筆頭執事。屋敷の鍵と美術品管理を一任されている。礼儀正しいが、どこか底の知れない一面を持つ。"
    },
    mikage: {
      id: "mikage",
      name: "御影 悠真",
      role: "主治医",
      bio: "九条家の主治医。病院経営の負債3000万円を厳一郎に肩代わりしてもらっており、薬学と毒物学に精通している。"
    }
  };

  const LOCATIONS = {
    manor: "硝子館・外観",
    study: "2F・当主の書斎",
    salon: "1F・大サロン",
    conservatory: "1F・ガラス温室",
    vault: "B1F・地下美術収蔵庫"
  };

  /* -------------------------------------------------------
     証拠品マスター（全24種：各章8種・ミスリード6種含む）
     ------------------------------------------------------- */
  const CLUES = {
    // === 第1章：2F 書斎（8種） ===
    ev_desk: {
      id: "ev_desk", chapter: 1,
      title: "机の紅いインクの染み",
      short: "書斎机で倒れた紅い封蝋インク瓶。書類と鍵トレイまで濡れている。",
      detail: "書斎机の上で紅い封蝋用インクの瓶が倒れて割れていた。被害者が崩れ落ちた衝撃でこぼれたと見られ、書類や被害者の右手だけでなく、普段マスターキーを置いている真鍮トレイまで真っ赤に染まっている。"
    },
    ev_door: {
      id: "ev_door", chapter: 1,
      title: "外側鍵穴の紅いインク",
      short: "書斎扉の『外側』鍵穴の縁に付着した微かな紅いインク。",
      detail: "0時の発見時、書斎は内側から施錠されマスターキーは被害者のポケットにあった。しかし扉の『外側』の鍵穴周辺に、机の封蝋インクと同じ鮮やかな紅い染みが擦り付いている。"
    },
    ev_watch: {
      id: "ev_watch", chapter: 1,
      title: "23時25分で止まった懐中時計",
      short: "絨毯の上に落ちてガラスが割れた当主の金製懐中時計。",
      detail: "机の下の絨毯に落ちていた当主の懐中時計。鎖がちぎれ、ガラスが激しく割れている。針は『23時25分』を指したまま完全に停止している。"
    },
    ev_habit: {
      id: "ev_habit", chapter: 1,
      title: "当主の時計修理伝票",
      short: "暖炉上の置き時計の脇にあった時計店の調整伝票。",
      detail: "行きつけの時計店による懐中時計の整備伝票。備考欄に『ご主人様の厳命により、標準時刻より常に【ちょうど10分進めた状態】で調整済み』と記されている。"
    },
    ev_will: {
      id: "ev_will", chapter: 1,
      title: "暖炉の焼け残った遺言書",
      short: "まだ温かい暖炉の灰から回収した、燃やしかけの羊皮紙。",
      detail: "暖炉の灰の奥から見つけた燃えカス。『……長年の美術品横領を確認した。執事・黒沢を即時解雇し、明朝警察へ通報する……』と判読できる。"
    },
    ev_tea: {
      id: "ev_tea", chapter: 1,
      title: "睡眠薬入りの紅茶",
      short: "銀トレイに残された、独特の苦い匂いがする紅茶カップ。",
      detail: "23時10分に書斎へ運ばれた紅茶。半分ほど飲まれており、底から強い即効性睡眠薬の匂いがする。服用後5分ほどで深い昏睡状態に陥るタイプだ。"
    },
    ev_window: {
      id: "ev_window", chapter: 1,
      title: "雨に濡れた窓枠の留め金",
      short: "大窓の内側クレセント錠付近がしっとりと濡れている。",
      detail: "書斎の大きなステンドグラス窓。内側の留め金が濡れているが、窓の外は足場のない断崖絶壁であり、外気に冷やされた結露が垂れた痕跡に見える。"
    },
    ev_debt: {
      id: "ev_debt", chapter: 1,
      title: "御影宛ての借金督促状",
      short: "本棚の書類立てに挟まっていた3000万円の返済催促書。",
      detail: "主治医・御影悠真宛ての厳一郎名義の返済督促状。『今月末までに3000万円を返済できぬ場合、病院の担保権を実行する』と記されている。"
    },

    // === 第2章：1F ガラス温室（8種） ===
    ev_cup2: {
      id: "ev_cup2", chapter: 2,
      title: "割れたカップと処方箋の切れ端",
      short: "大理石テーブルの毒入りカップと、床に落ちた御影の署名紙片。",
      detail: "黒沢が倒れていたテーブルの紅茶カップから、睡眠薬とは異なる強い植物毒の匂いがする。椅子の脚元には御影の署名と医院印が入った処方箋の切れ端が落ちていた。"
    },
    ev_foxglove: {
      id: "ev_foxglove", chapter: 2,
      title: "青狐の手袋（ジギタリス）の切り口",
      short: "温室奥の青い有毒植物に、鋭利な刃物で切られた新鮮な跡。",
      detail: "強心配糖体を含む猛毒植物『青狐の手袋（ジギタリス）』の茎が新しく切り取られている。遅効性で心停止を引き起こす毒を抽出できる。"
    },
    ev_wire: {
      id: "ev_wire", chapter: 2,
      title: "天窓とピアノ線の擦過痕",
      short: "螺旋階段上・自動換気天窓の金属枠に残った極細の擦れ傷。",
      detail: "温室出入り口の真上にある2階回廊の天窓枠に、極細の金属ワイヤーを強く引いた新しい擦過痕が刻まれている。"
    },
    ev_trowel: {
      id: "ev_trowel", chapter: 2,
      title: "金属繊維が絡まった移植ゴテ",
      short: "硝子扉の内側取っ手に突っ張り棒として噛ませてあったコテ。",
      detail: "温室の扉を内側から塞いでいた鉄製の園芸用移植ゴテ。柄の溝に、ピアノ線と思しき極細の金属繊維がわずかに挟まっていた。"
    },
    ev_medallion: {
      id: "ev_medallion", chapter: 2,
      title: "黒沢が握っていた真鍮メダル",
      short: "石畳に落ちていた『紅い鐘』の紋章入り真鍮メダル。",
      detail: "黒沢が倒れる直前に握りしめていたメダル。裏面に『書斎の梯子・三段目の背表紙』と細く刻印されている。"
    },
    ev_ice_note: {
      id: "ev_ice_note", chapter: 2,
      title: "配電盤の水たまりと融解計測メモ",
      short: "停電を起こした配電盤下の水跡と、栞の実験記録。",
      detail: "01時15分に停電を起こした配電盤のレバー下が不自然に濡れている。栞が厨房の標準氷塊で検証したところ、室温15℃の館内で重りを支える氷塊が完全に溶け落ちる所要時間はちょうど【45分】だった。"
    },
    ev_shears: {
      id: "ev_shears", chapter: 2,
      title: "泥のついた剪定バサミ",
      short: "温室入り口の鉢植え脇に置かれた古い園芸バサミ。",
      detail: "乾いた赤土が付着した剪定バサミ。刃先に新しい植物の樹液や青い花粉はなく、昼間の庭手入れに使われたまま放置されていたようだ。"
    },
    ev_memo_reina: {
      id: "ev_memo_reina", chapter: 2,
      title: "サロンのピアノ演奏プログラム",
      short: "温室の窓辺に置かれていた今夜の演奏曲目メモ。",
      detail: "九条玲奈が今夜サロンで演奏した3曲の組曲メモ。栞の記録と照合すると『23:00 第1楽章開始 → 23:15 曲間の静寂（30秒） → 23:30 演奏完全終了』と正確な時刻が記されている。"
    },

    // === 第3章：B1F 地下美術収蔵庫（8種） ===
    ev_painting: {
      id: "ev_painting", chapter: 3,
      title: "名画『紅の鐘』の裏書と火災記録",
      short: "中央の絵画の裏に隠されていた真筆署名と10年前の火災調査書。",
      detail: "名画『紅の鐘』のキャンバス裏には、厳一郎の弟・九条誠一（玲奈の父）の真筆署名があった。挟まれていた極秘メモには、10年前に厳一郎がこの絵を奪うためアトリエへ放火し、黒沢と御影が隠蔽に加担した事実が記されている。"
    },
    ev_bell: {
      id: "ev_bell", chapter: 3,
      title: "真鍮の鐘と氷タイマー装置",
      short: "氷が溶けると自動で重りが落ち、拡声ダクトへ鐘を鳴らす仕掛け。",
      detail: "館内ダクトへ直結した真鍮の鐘。歯車の下に氷が溶けた水たまりがあり、犯人が別の部屋にいても指定時刻（00:00や停電時）に自動で鐘を鳴らせる時限装置だった。"
    },
    ev_passage: {
      id: "ev_passage", chapter: 3,
      title: "暖炉裏へ繋がる隠し通路と靴跡",
      short: "収蔵庫から2F書斎の暖炉裏と1F温室へ直結する秘密階段。",
      detail: "石造りの点検用隠し階段。階段の煤（すす）の上に、今夜ついた真新しい女性用パンプスの足跡がくっきりと残っている。"
    },
    ev_locket: {
      id: "ev_locket", chapter: 3,
      title: "焼け焦げた銀のロケット",
      short: "10年前の火災で端が焦げた、家族写真入りのロケットペンダント。",
      detail: "ランタンの木箱脇に落ちていた銀のロケット。中には幼い玲奈と両親が名画『紅の鐘』の前で微笑む写真が入っている。最近まで大切に磨かれていた跡がある。"
    },
    ev_glove: {
      id: "ev_glove", chapter: 3,
      title: "花粉と紅いインクの黒レース手袋",
      short: "木箱の隅に丸めて隠されていた黒レースの片手袋。",
      detail: "女性用の黒レース手袋。指先に温室の『ジギタリスの青い花粉』と、2F書斎の『紅い封蝋インク』の両方が付着している。"
    },
    ev_poison_note: {
      id: "ev_poison_note", chapter: 3,
      title: "ジギタリス濃縮液の抽出ノート",
      short: "収蔵庫の棚から見つかった植物毒の調合記録。",
      detail: "古い薬学書の余白に新しい筆跡で書き込まれたメモ。『精製ジギタリス濃縮液は、経口摂取から心停止に至るまで正確に【20分】を要する』と記されている。"
    },
    ev_ledger: {
      id: "ev_ledger", chapter: 3,
      title: "黒沢の美術品売却台帳",
      short: "棚に隠されていた黒沢の横領・換金リスト。",
      detail: "過去5年間に黒沢が無断で換金した骨董品の売却記録。第1章で黒沢が遺言書を燃やそうとした動機を裏付ける資料だが、今夜の殺人トリックとは直接関係しない。"
    },
    ev_key_spare: {
      id: "ev_key_spare", chapter: 3,
      title: "地下の錆びた予備鍵束",
      short: "収蔵庫の壁に掛かっていた古い鉄製の鍵束。",
      detail: "赤錆の浮いた旧式の鍵が5本束ねられている。いずれも10年前に焼失した旧アトリエのもので、現在の硝子館の扉や書斎の鍵穴とは形状が一致しない。"
    }
  };

  /* -------------------------------------------------------
     事件年表（進行に応じて自動アンロック）
     ------------------------------------------------------- */
  const TIMELINE = [
    { chapter: 0, time: "10年前", text: "旧・九条アトリエで謎の火災が発生。厳一郎の弟夫妻（玲奈の両親）が命を落とす。" },
    { chapter: 0, time: "本日 19:00", text: "蒼井朔と白瀬栞、厳一郎からの奇妙な招待状を受けて嵐の『硝子館』へ到着。" },
    { chapter: 0, time: "23:00", text: "九条玲奈、1Fサロンでピアノ演奏（3曲の組曲）を開始。" },
    { chapter: 1, time: "23:10", text: "執事・黒沢が2F書斎へ紅茶を運ぶ。" },
    { chapter: 1, time: "23:15", text: "1Fサロンで演奏中の玲奈が、曲間の静寂に『2F書斎から硬い物が落ちて割れる音』を聞く。" },
    { chapter: 1, time: "23:20", text: "主治医・御影が借金相談で2F書斎前を訪れるが、すでに施錠されており無音だったため引き返す。" },
    { chapter: 2, time: "23:30", text: "九条玲奈、サロンでのピアノ演奏を終了。以降00:00直前までの行動は誰も目撃していない。" },
    { chapter: 0, time: "00:00", text: "第一の『紅い鐘』が館内に鳴り響く。2F書斎が開かれ、厳一郎の遺体を発見。" },
    { chapter: 2, time: "00:30", text: "2F書斎の現場検証中、九条玲奈が『温かい紅茶を淹れ直す』と言って約10分間1Fへ単独で離席。御影と黒沢は2F廊下に待機していた。" },
    { chapter: 2, time: "01:15", text: "突然の停電と同時に第二の『紅い鐘』が鳴り響く。1Fガラス温室で黒沢が毒を盛られ意識不明で発見される。" },
    { chapter: 3, time: "02:30", text: "2F書斎の本棚裏から『B1F 地下美術収蔵庫』を発見。御影の再検分により厳一郎の心停止時刻は【23:55】と判明。" }
  ];

  /* -------------------------------------------------------
     チャプター定義（序章〜第3章＋終章・全14推理ステップ）
     ------------------------------------------------------- */
  const CHAPTERS = [
    {
      id: 0,
      en: "PROLOGUE",
      num: "序章",
      title: "雨夜の招待状と紅い鐘",
      lead: "嵐に閉ざされた山荘『硝子館』。午前零時の鐘とともに、完全な密室殺人が幕を開ける。",
      bgm: "mystery",
      script: [
        { bg: "manor", weather: 1.0, speaker: null, text: "激しい雨が、断崖にそびえる洋館『硝子館』を打ちつけていた。\n雷鳴が轟くたび、巨大なステンドグラスが青白く浮かび上がる。" },
        { bg: "salon", weather: 0.35, chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "蒼井さん、本当にすごい嵐ですね……。電話線まで切れてしまったみたいです。" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "ああ。それにしても、九条厳一郎氏から届いたあの手紙が引っかかる。" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "『紅い鐘が三度鳴り終わる前に、私はこの館の誰かに殺される』……でしたよね。まるで予告状みたいです。" },
        { chars: [{ id: "reina", slot: "center", expr: "normal" }], speaker: "reina", text: "あら、探偵さんたちもまだ起きていらしたの？　叔父様なら『今夜は書斎から出ない』と言って2階へ上がられましたわ。" },
        { chars: [{ id: "kurosawa", slot: "left", expr: "normal" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "旦那様は少々お疲れのご様子でしたので、23時10分頃に温かい紅茶をお運びする予定でございます。" },
        { chars: [{ id: "kurosawa", slot: "left", expr: "normal" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "……私は少し頭が痛い。自室で休ませてもらうよ。厳一郎さんには後ほど折り入って相談があるんだが……。" },
        { bg: "salon", weather: 0.6, speaker: null, effect: "bell", text: "――ゴォォォォン……！！\n時計の針が午前零時を差した瞬間、館の奥から不気味な鐘の音が鳴り響いた。" },
        { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "いまの音……鐘！？　しかも2階から悲鳴が聞こえませんでしたか！？" },
        { bg: "study", weather: 0.45, chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "kurosawa", text: "だ、旦那様！！　なんということだ……スペアキーで開けましたが、すでに息をされておりません！" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "書斎の扉は内側から施錠されていて、マスターキーは叔父様のポケットの中……窓の外は断崖絶壁。つまり、完全な密室ですわ。" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "……いいえ、完全な密室など存在しない。夜明けまでに必ず真相を暴いてみせます。\n栞、些細な違和感もすべて手帳に記録してくれ。ミスリードに惑わされず、書斎とサロンを調べ上げよう。" }
      ]
    },

    /* =======================================================
       第1章：紅の密室と止まった懐中時計（証拠8種・推理4ステップ）
       ======================================================= */
    {
      id: 1,
      en: "CHAPTER I",
      num: "第1章",
      title: "紅の密室と止まった懐中時計",
      lead: "内側から施錠された書斎と、23時25分で止まった懐中時計。錯綜する時刻と偽証の罠を打ち破れ。",
      bgm: "explore",
      defaultLocation: "study",
      requiredClues: ["ev_desk", "ev_door", "ev_watch", "ev_habit", "ev_will", "ev_tea", "ev_window", "ev_debt"],
      requiredTestimonies: ["t1_reina", "t1_kurosawa", "t1_mikage"],
      exploreLocations: [
        { id: "study", label: "2F・書斎（現場検証）" },
        { id: "salon", label: "1F・サロン（聞き込み）" }
      ],
      hotspots: {
        study: [
          {
            id: "h1_desk", clueId: "ev_desk", label: "書斎机と紅いインク", x: 54, y: 71,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "マホガニーの机の上で紅い封蝋インクの瓶が倒れている。当主が机へ崩れ落ちた拍子にぶつかったんだな。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "書類だけでなく、普段マスターキーを置いている真鍮の鍵トレイのあたりまで真っ赤に濡れています。記録しておきますね。" },
              { speaker: null, text: "【証拠品：机の紅いインクの染み】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_door", clueId: "ev_door", label: "書斎の扉と鍵穴", x: 91, y: 57,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "頑丈なオーク材の扉だ。0時に開けた時は内側から鍵がかかっていて、マスターキーは当主のポケットにあった。" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "蒼井さん、扉の『外側』の鍵穴を見てください！　真鍮の縁に、鮮やかな紅いインクが微かに擦り付いていますよ！" },
              { speaker: null, text: "【証拠品：外側鍵穴の紅いインク】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_watch", clueId: "ev_watch", label: "割れた懐中時計", x: 47, y: 89,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "机の下の絨毯に、金色の懐中時計が落ちています。鎖がちぎれて、ガラスが激しく割れていますね。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "針は『23時25分』で止まっているな……。床へ落ちた衝撃で停止したのだろう。念のためこのまま正確にメモしておこう。" },
              { speaker: null, text: "【証拠品：23時25分で止まった懐中時計】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_habit", clueId: "ev_habit", label: "暖炉上の時計修理伝票", x: 17, y: 44,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "暖炉の上の置き時計の横に、時計店の整備伝票が置いてありますよ。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "『ご主人様の厳命により、懐中時計は標準時刻より常に【ちょうど10分進めた状態】で調整済み』……なるほど、遅刻を嫌う厳一郎氏らしい癖だな。" },
              { speaker: null, text: "【証拠品：当主の時計修理伝票】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_fireplace", clueId: "ev_will", label: "暖炉の燃えカス", x: 15, y: 74,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "暖炉の火はまだ熾火が残っている。ついさっき厚手の羊皮紙を燃やした跡があるな……。" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "隅に焼け残りが！　『長年の美術品横領を確認した。執事・黒沢を即時解雇し、明朝警察へ通報する』……と読めます！" },
              { speaker: null, text: "【証拠品：暖炉の焼け残った遺言書】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_tea", clueId: "ev_tea", label: "銀トレイの紅茶", x: 74, y: 74,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "銀のトレイに紅茶のカップが乗っています。半分ほど飲まれた跡がありますね。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "aoi", text: "……っ、カップの底から独特の苦い匂いがする。即効性の睡眠薬だ。飲めば5分ほどで意識を奪われるはずだ。" },
              { speaker: null, text: "【証拠品：睡眠薬入りの紅茶】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_window", clueId: "ev_window", label: "濡れた窓枠の留め金", x: 64, y: 36,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "ステンドグラスの大窓です。内側のクレセント錠のあたりが少し濡れていますね……誰かが外から開けたんでしょうか？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "いや、外は垂直の断崖絶壁で足場すらない。冷えたガラスの結露が垂れた可能性も高いが、一応記録しておこう。" },
              { speaker: null, text: "【証拠品：雨に濡れた窓枠の留め金】を手帳に記録した。" }
            ]
          },
          {
            id: "h1_debt", clueId: "ev_debt", label: "本棚の借金督促状", x: 34, y: 50,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "本棚の書類立てに、主治医の御影先生宛ての督促状が挟まっています！　金額は3000万円……今月末までに返せなければ病院の担保権を実行する、と。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "御影先生にも強い動機があるように見えるな……。先入観を持たず、全ての証言と突き合わせる必要がある。" },
              { speaker: null, text: "【証拠品：御影宛ての借金督促状】を手帳に記録した。" }
            ]
          }
        ]
      },
      interrogations: {
        salon: [
          {
            id: "t1_reina", charId: "reina",
            title: "九条玲奈の証言（第1章）",
            summary: "23:00〜23:30まで1Fサロンでピアノ演奏。サロンの大時計で23:15の曲間に2F書斎から硬い物が落ちて割れる音を聞いた。0時の発見時、黒沢が真っ先に遺体へ駆け寄った。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "私にアリバイをお尋ねになるのね。23時ちょうどから23時30分まで、ずっとこのサロンでピアノを弾いていましたわ。栞さんもロビーから聴いていらしたでしょう？" },
              { chars: [{ id: "shiori", slot: "left", expr: "normal" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "shiori", text: "はい、23時半まで綺麗な演奏が途切れず響いていたのは確かです。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "それで――サロンの大時計が23時15分を指した曲の合間に、真上の書斎から『硬いものが床に落ちて割れる音』が一度だけ響きましたの。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "あと、0時に鐘が鳴って書斎へ駆けつけた時、スペアキーで開けた黒沢さんが真っ先に叔父様の胸元へ駆け寄って脈を確かめていましたわ。" }
            ]
          },
          {
            id: "t1_kurosawa", charId: "kurosawa",
            title: "黒沢誠司の証言（第1章）",
            summary: "23:10に紅茶を運んだ際は健在。23:20頃に『御影先生が書斎から出るのを見た』と主張。0時は内側から施錠された完全な密室だったと言う。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "蒼井様、私は23時10分に書斎へ紅茶をお運びしました。旦那様は机で筆を執られており、お元気でしたよ。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "……申し上げにくいのですが、23時20分頃に2階廊下を通った際、御影先生が書斎から慌てて出てくるのを見かけたのです。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "もっとも、0時には内側から施錠され鍵は旦那様のポケットにございました。完全な密室ですから、私に細工など不可能です。" }
            ]
          },
          {
            id: "t1_mikage", charId: "mikage",
            title: "御影悠真の証言（第1章）",
            summary: "23:20頃に借金相談で書斎前へ行ったが、すでに施錠されており無音で入室できず。夕方に黒沢へ預けたコートから睡眠薬が消えていた。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "黒沢さんがそんなことを！？　デタラメだ！　確かに23時20分に借金返済の相談で書斎の前へ行ったが、扉はすでに鍵がかかっていたんだ！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "mikage", text: "ノックしても返事がなく、中は静まり返っていた。だから私は一歩も書斎に入っていない！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "っ！　そういえばさっき確認したら、携帯していた睡眠薬の瓶が空になっていたんだ！　玄関で濡れたコートを黒沢さんに預けたきりなのに……！" }
            ]
          }
        ]
      },
      showdown: {
        title: "第1章・推理対決",
        bgm: "showdown",
        maxInsight: 3,
        steps: [
          // STEP 1: 尋問（Cross-Examination）
          {
            type: "cross_exam",
            witnessId: "kurosawa",
            prompt: "【尋問】黒沢の証言を「ゆさぶる」で追及し、密室に関する致命的な矛盾へ証拠をつきつけろ！",
            hint: "まずは証言③や④を「ゆさぶる」で追及して鍵の所在に関する発言を引き出し、扉の外側に残された証拠をつきつけよう。",
            intro: [
              { bg: "salon", weather: 0.45, chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "aoi", text: "全員お揃いですね。まずは第一の事件『書斎の密室』について、黒沢さんに改めて証言していただきましょう。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "構いませんとも。私の記憶に一点の曇りもございませんから。" }
            ],
            statements: [
              {
                id: "ce1_1",
                text: "「23時10分に書斎へ紅茶を運びましたが、その時旦那様は机で書類を書かれており健在でした。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "aoi", text: "その時、書斎の鍵はどこに置かれていましたか？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "いつものように机の上の真鍮トレイに置かれていましたよ。別に変わった点はありません。" }
                ]
              },
              {
                id: "ce1_2",
                text: "「23時20分頃、2階廊下を通りかかった際、御影先生が書斎から慌てて出てくるのを目撃しました。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "嘘をつくな！　23時20分に扉はすでに施錠されていたんだ！" },
                  { chars: [{ id: "kurosawa", slot: "right", expr: "normal" }, { id: "aoi", slot: "left", expr: "serious" }], speaker: "kurosawa", text: "おやおや、私は見たままを申し上げたまでですよ。" }
                ]
              },
              {
                id: "ce1_3",
                text: "「0時にスペアキーで開けた時、書斎は内側から施錠されており、マスターキーは旦那様のポケットにありました。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "aoi", text: "つまり、鍵は一度も書斎の外へ持ち出されていないと断言できますか？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "もちろんです！　鍵が外へ出た形跡など一切ありません。誰も外から施錠などできないのです！" }
                ],
                unlocks: "ce1_5"
              },
              {
                id: "ce1_4",
                text: "「窓の外は切り立った断崖絶壁。つまり書斎は、誰も出入りできない完全な密室なのです。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "aoi", text: "窓から出入りできないのは確かですが……扉の『鍵』については本当に確かですか？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "先ほど申し上げた通りです。鍵は旦那様のポケットにあったのですから、外から施錠できるはずがありませんよ。" }
                ],
                unlocks: "ce1_5"
              },
              {
                id: "ce1_5",
                hidden: true,
                text: "「マスターキーは一度も書斎の外へ持ち出されておらず、扉の外側から施錠された形跡など一切ありません！」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "kurosawa", text: "……な、何度お聞きになっても同じです！　扉の外側に何があると言うのですか！" }
                ]
              }
            ],
            validTargets: ["ce1_3", "ce1_5"],
            answer: "ev_door",
            normalPool: ["ev_desk", "ev_door", "ev_watch", "ev_habit", "ev_will", "ev_tea", "ev_window", "ev_debt"],
            wrongStatementReply: [
              { chars: [{ id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "ふふ……その証言と、その証拠のどこに矛盾があると言うのですか？　狙うべき発言を見極めていただきたいものですな。" }
            ],
            wrongEvidenceReply: [
              { chars: [{ id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "おやおや、それでは私の証言を崩せませんよ。もう少し現場の痕跡を丁寧に思い出されては？" }
            ],
            rightReply: [
              { cutin: ["CONTRADICTION", "そこだ！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "aoi", text: "いいえ、外から施錠された明確な痕跡があります――書斎の扉の『外側』の鍵穴に付着していた紅いインクです！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "kurosawa", text: "……っ！　ですが蒼井様、紅いインクが外側に付いていたからといって、それが『事件後に別の人物が外から閉めた』証拠になるとは限りませんぞ！　事件より前に旦那様ご自身が付けたのでは？" }
            ]
          },

          // STEP 2: 二証拠コンボ（Two-Evidence Combo）
          {
            type: "combo_clue",
            prompt: "【二証拠立証】『当主が昏倒した【後】に、別の誰かが鍵を持ち出して外から施錠した』ことを証明する2つの証拠を組み合わせろ！",
            hint: "インクがこぼれたタイミング（机の状況）と、それが扉のどこへ移動したかを示す2つの証拠を掛け合わせよう。",
            intro: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "いいえ、この2つの証拠を組み合わせれば、鍵が持ち出されたのが『当主の昏倒後』であることは論理的に確定します！" }
            ],
            answers: ["ev_desk", "ev_door"],
            normalPool: ["ev_desk", "ev_door", "ev_watch", "ev_habit", "ev_will", "ev_tea", "ev_window", "ev_debt"],
            wrongReply: [
              { chars: [{ id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "その組み合わせでは『昏倒後に外から施錠した』論理が繋がりませんぞ。二つの現場の『赤い染み』を結びつけてみてください。" }
            ],
            rightReply: [
              { cutin: ["LOGIC COMBO", "密室解体！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "『机の紅いインクの染み』と『外側鍵穴の紅いインク』――この2つです！　インク瓶が倒れて鍵トレイまで濡れたのは、当主が机へ崩れ落ちた瞬間だ！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "shiori", text: "つまり、当主が倒れる前に鍵へインクが付くはずがない！　誰かが昏倒後に紅いインクの付いた鍵を外へ持ち出して施錠し、0時の発見時に遺体へ駆け寄ったふりをしてポケットへ戻したんです！" }
            ]
          },

          // STEP 3: 時刻ロジック入力（Logic Time Calculation）
          {
            type: "logic_input",
            initialValue: "23:25",
            label: "懐中時計のトリックを暴き、当主が書斎で昏倒した【真の標準時刻】を入力せよ（HH:MM）",
            prompt: "【時刻ロジック推論】『懐中時計は23時25分で止まっている！だから23時20分の御影が犯人だ』という黒沢の反撃を、真の時刻計算で打ち砕け！",
            hint: "探偵手帳の『23時25分で止まった懐中時計』と『当主の時計修理伝票（常に何分進めていたか）』を照らし合わせて引き算しよう。",
            intro: [
              { chars: [{ id: "kurosawa", slot: "right", expr: "nervous" }, { id: "mikage", slot: "left", expr: "surprised" }], speaker: "kurosawa", text: "ま、お待ちください！　仮に外から施錠されたとしても――床に落ちていた懐中時計は『23時25分』で止まっていたではありませんか！" },
              { chars: [{ id: "kurosawa", slot: "right", expr: "nervous" }, { id: "mikage", slot: "left", expr: "surprised" }], speaker: "kurosawa", text: "私が紅茶を運んだのは23時10分。23時20分頃に書斎へ入った御影先生が、23時25分に旦那様を襲ったに決まっている！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "aoi", text: "……危うく騙されるところだった。だが手帳の記録を照合すれば、その『23時25分』は真っ赤な罠だとわかる。本当の昏倒時刻は別にある！" }
            ],
            validAnswers: ["23:15", "2315"],
            wrongReply: [
              { chars: [{ id: "kurosawa", slot: "right", expr: "normal" }], speaker: "kurosawa", text: "ふふ……計算が合っていませんぞ、探偵さん。時計の針が示した時刻と、当主の『ある習慣』をもう一度手帳で確認されては？" }
            ],
            rightReply: [
              { cutin: ["DEDUCTION", "真の時刻は23:15！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "真の時刻は『23時15分』です！　暖炉の時計修理伝票にある通り、当主は懐中時計を常に【ちょうど10分進めて】いた！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "shiori", text: "23時25分から10分を引けば23時15分！　玲奈さんがピアノの曲間に『書斎で硬い物が割れる音』を聞いた時刻と1分も違わず一致します！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "aoi", text: "23時10分に睡眠薬入りの紅茶を運んだ直後の23時15分――そして23時20分に御影先生が来た時はすでに外から施錠済みだった。黒沢さん、あなたの目撃証言は完全な嘘だ！" }
            ]
          },

          // STEP 4: 証拠つきつけ（動機）
          {
            type: "clue",
            prompt: "【動機暴露】『30年仕えた私に動機などない！』と叫ぶ黒沢へ、書斎で見つけた決定的な動機の証拠をつきつけろ！",
            hint: "御影の借金督促状などのミスリードに惑わされず、黒沢の名が書かれた燃え残りの証拠を選ぼう。",
            intro: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "breakdown" }], speaker: "kurosawa", text: "ば、馬鹿な！！　30年も九条家に仕えた私が、旦那様に睡眠薬を盛る動機などどこにあると言うのですか！！" }
            ],
            answer: "ev_will",
            normalPool: ["ev_desk", "ev_door", "ev_watch", "ev_habit", "ev_will", "ev_tea", "ev_window", "ev_debt"],
            wrongReply: [
              { chars: [{ id: "kurosawa", slot: "right", expr: "nervous" }], speaker: "kurosawa", text: "それが私の動機になるとでも！？　言いがかりはやめていただきたい！" }
            ],
            rightReply: [
              { cutin: ["TRUTH", "これが動機だ！"], effect: "crimson", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "暖炉の灰から見つけた、焼け残った遺言書です！　『長年の美術品横領を確認した。執事・黒沢を即時解雇し、明朝警察へ通報する』――はっきり書かれていますよ！" },
              { chars: [{ id: "kurosawa", slot: "center", expr: "breakdown" }], speaker: "kurosawa", text: "ぐっ……あ、ああああ……！　燃やし尽くしたはずだったのに……！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "kurosawa", slot: "right", expr: "breakdown" }], speaker: "kurosawa", text: "……認めます！　紅茶に睡眠薬を入れ、23時15分に旦那様が机に伏せて時計とインクを落とした隙に遺言書を焼き、外から鍵を閉めました！" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "kurosawa", slot: "right", expr: "breakdown" }], speaker: "kurosawa", text: "ですが――信じてください！！　私は殺していない！！　23時18分に書斎を出た時、旦那様は確かに息をして眠っていただけなのです！！" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "えっ……！？　それじゃあ、本当に当主を殺したのは黒沢さんじゃない……別の真犯人がいるってことですか！？" },
              { chars: [{ id: "kurosawa", slot: "center", expr: "nervous" }], speaker: "kurosawa", text: "そうだ……あの『紅い鐘』だ……10年前のあの夜を知る者が、この館に……っ！" },
              { bg: "salon", tint: "blackout", effect: "bell", speaker: null, text: "――バチンッ！！\n時計が01時15分を指した瞬間、館内の照明が一斉に落ち、二度目の『紅い鐘』が闇を切り裂いた！" },
              { bg: "salon", tint: "blackout", chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "aoi", text: "停電だ！？　――まずい、黒沢さんがいない！　温室の方からガラスの割れる音がしたぞ、急げ！" }
            ]
          }
        ]
      }
    },

    /* =======================================================
       第2章：硝子温室の青い毒（証拠8種・推理4ステップ）
       ======================================================= */
    {
      id: 2,
      en: "CHAPTER II",
      num: "第2章",
      title: "硝子温室の青い毒",
      lead: "01時15分の停電と二度目の鐘。ガラス温室の密室トリックと、時限停電の仕掛け時刻を暴き出せ。",
      bgm: "explore",
      defaultLocation: "conservatory",
      introScript: [
        { bg: "conservatory", weather: 0.55, chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "蒼井さん、大変です！　温室の硝子扉が内側から移植ゴテで塞がれていて……中で黒沢さんが倒れています！" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "mikage", text: "どけ、私が診る！　……脈が微弱だが、まだ息はある！　この症状は――遅効性の強心毒だ。応急処置をして客室へ運ぶ！" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "内側から扉を塞いで毒を飲んだ……罪を悔いての自殺未遂かしら？" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "いいや、口封じの殺人未遂だ。黒沢さんが『10年前の夜』を語ろうとした直後に狙われたんだからな。\n栞、この温室とサロンを隅々まで調べよう！" }
      ],
      requiredClues: ["ev_cup2", "ev_foxglove", "ev_wire", "ev_trowel", "ev_medallion", "ev_ice_note", "ev_shears", "ev_memo_reina"],
      requiredTestimonies: ["t2_mikage", "t2_reina", "t2_shiori"],
      exploreLocations: [
        { id: "conservatory", label: "1F・ガラス温室（現場検証）" },
        { id: "salon", label: "1F・サロン（聞き込み）" }
      ],
      hotspots: {
        conservatory: [
          {
            id: "h2_cup", clueId: "ev_cup2", label: "倒れたカップと処方箋", x: 22, y: 83,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "大理石テーブルの上でティーカップが倒れている。睡眠薬とは違う、鋭い草木のような毒の匂いだ。" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "椅子の脚元に紙切れが落ちています！　これ……御影先生の署名が入った処方箋の切れ端ですよ！" },
              { speaker: null, text: "【証拠品：割れたカップと処方箋の切れ端】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_foxglove", clueId: "ev_foxglove", label: "青狐の手袋の群生", x: 79, y: 78,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "青い釣鐘型の花が群生していますね……これは猛毒植物の『ジギタリス（青狐の手袋）』ですよね？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "aoi", text: "ああ。見ろ、茎が鋭利な刃物で新しく切り取られている。遅効性の心毒を抽出できる植物だ。" },
              { speaker: null, text: "【証拠品：青狐の手袋（ジギタリス）の切り口】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_wire", clueId: "ev_wire", label: "螺旋階段上の天窓枠", x: 20, y: 44,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "2階回廊へ登る螺旋階段の上だ。ちょうど出入り口の真上に、自動換気の天窓があるな。" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "aoi", text: "天窓の金属枠に、極細のワイヤーを強く擦った新しい傷がついているぞ！" },
              { speaker: null, text: "【証拠品：天窓とピアノ線の擦過痕】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_trowel", clueId: "ev_trowel", label: "扉を塞いでいた移植ゴテ", x: 35, y: 58,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "私たちが無理やり押し開けた硝子扉です。内側の取っ手に、この鉄製の移植ゴテが突っ張り棒みたいに噛ませてありました。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "aoi", text: "柄の溝をよく見ろ――極細の金属繊維がわずかに挟まっているな。" },
              { speaker: null, text: "【証拠品：金属繊維が絡まった移植ゴテ】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_medallion", clueId: "ev_medallion", label: "黒沢が落としたメダル", x: 51, y: 83,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "濡れた石畳の隙間に、小さな真鍮のメダルが落ちています！　黒沢さんが倒れる直前に握っていたものでしょうか？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "表には『紅い鐘』の紋章……裏に小さく『書斎の梯子・三段目の背表紙』と彫ってあるぞ。" },
              { speaker: null, text: "【証拠品：黒沢が握っていた真鍮メダル】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_ice_note", clueId: "ev_ice_note", label: "配電盤脇の水たまり", x: 58, y: 56,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "01時15分に停電を起こした配電盤のレバーの下が、氷が溶けたようにびっしょり濡れています！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "さっき厨房の製氷皿と同じ氷塊で計ってみたんですが、室温15℃の館内で重りを支える氷が完全に溶け落ちる所要時間はちょうど【45分】でしたよ！" },
              { speaker: null, text: "【証拠品：配電盤の水たまりと融解計測メモ】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_shears", clueId: "ev_shears", label: "泥のついた剪定バサミ", x: 8, y: 74,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "鉢植えの脇に泥のついた剪定バサミが落ちています。これでジギタリスを切ったんでしょうか？" },
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "いや、土はすっかり乾いていて新しい樹液も花粉も付いていないな。昼間の手入れのまま放置されていただけかもしれない。" },
              { speaker: null, text: "【証拠品：泥のついた剪定バサミ】を手帳に記録した。" }
            ]
          },
          {
            id: "h2_memo_reina", clueId: "ev_memo_reina", label: "窓辺の演奏プログラム", x: 88, y: 52,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "窓辺の棚に玲奈さんの今夜のピアノ演奏プログラムが置かれています。私がロビーでメモした時間と照合しておきますね。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "『23:00 第1楽章開始 → 23:15 曲間の静寂（30秒） → 23:30 演奏完全終了』……綺麗にまとまりました！" },
              { speaker: null, text: "【証拠品：サロンのピアノ演奏プログラム】を手帳に記録した。" }
            ]
          }
        ]
      },
      interrogations: {
        salon: [
          {
            id: "t2_mikage", charId: "mikage",
            title: "御影悠真の証言（第2章）",
            summary: "停電時はサロンにいたと主張。黒沢と厳一郎の双方からジギタリス毒の兆候を確認。薬品庫の鍵を今夜紛失しており、温室には一切近づいていないと断言。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "mikage", text: "黒沢さんの容体は安定させた。だが、検出されたのは極めて精製度の高いジギタリス毒だ……厳一郎さんの遺体からも同じ微かな兆候があった。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "疑うな！　私は過去に研究用で抽出したサンプルを薬品庫に厳重保管していたんだが、鍵ごと消えていたんだ！　私は温室に近づいてすらいない！" }
            ]
          },
          {
            id: "t2_reina", charId: "reina",
            title: "九条玲奈の証言（第2章）",
            summary: "00:30に温かい紅茶を淹れ直すため10分間1Fへ単独で離席していた。停電時（01:15）はサロンのピアノ付近にいたと主張。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "01時15分の停電の間、私はずっとこのサロンのピアノのそばにおりましたわ。暗闇の中で歩き回るほど度胸はありませんもの。" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "shiori", text: "そういえば00時30分頃に、書斎の現場検証を抜けて1階へ降りられましたよね？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "ええ、皆さん冷えていらしたから温かい紅茶を淹れ直そうと思って。10分ほどで2階へ戻りましたわ。それが何か？" }
            ]
          },
          {
            id: "t2_shiori", charId: "shiori",
            title: "白瀬栞の現場分析（第2章）",
            summary: "サロンのグランドピアノ調律ケースから予備のピアノ線が1本丸ごと消えていた。00:30の離席時、黒沢と御影はずっと2F廊下にいたことも確認済み。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "蒼井さん、さっきグランドピアノの調律ケースを確認したら、予備の『ピアノ線』が1本丸ごと消えていました！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "それと、00時30分に玲奈さんが1階へ降りた時、黒沢さんと御影先生はずっと2階の廊下で私と一緒に待機していましたよ。年表にも記録しておきました！" }
            ]
          }
        ]
      },
      showdown: {
        title: "第2章・推理対決",
        bgm: "showdown",
        maxInsight: 3,
        steps: [
          // STEP 5: 二証拠コンボ（温室の密室解体）
          {
            type: "combo_clue",
            prompt: "【二証拠立証】温室の扉が自殺未遂ではなく『外側から遠隔で塞がれた偽装密室』であることを証明する2つの証拠を組み合わせろ！",
            hint: "扉を内側から塞いでいた道具と、その真上（2階回廊）に残された痕跡の2つを組み合わせよう。",
            intro: [
              { bg: "salon", weather: 0.45, chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "温室の硝子扉は内側から移植ゴテで塞がれていましたわ。黒沢さんが自ら毒を飲んだと考えるのが自然ではなくて？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "aoi", text: "いいえ、温室もまた巧妙な偽装密室です。この2つの証拠が、外から扉を塞いだカラクリを完全に証明しています！" }
            ],
            answers: ["ev_wire", "ev_trowel"],
            normalPool: ["ev_cup2", "ev_foxglove", "ev_wire", "ev_trowel", "ev_medallion", "ev_ice_note", "ev_shears", "ev_memo_reina"],
            wrongReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "その2つでは、どうやって外側から扉を塞いだのか説明がつきませんわ。" }
            ],
            rightReply: [
              { cutin: ["LOGIC COMBO", "第二の密室解体！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "『天窓とピアノ線の擦過痕』と『金属繊維が絡まった移植ゴテ』です！　2階回廊の天窓からピアノ線でコテを吊り下げ、扉の取っ手に落として糸を引き抜いたんだ！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "shiori", text: "サロンのピアノ調律ケースから予備のピアノ線が1本消えていたこととも一致します！" }
            ]
          },

          // STEP 6: 時刻ロジック入力（時限停電の仕掛け時刻）
          {
            type: "logic_input",
            initialValue: "01:15",
            label: "01時15分の停電を起こした氷タイマーが『仕掛けられた時刻』を逆算せよ（HH:MM）",
            prompt: "【時刻ロジック推論】『停電の瞬間は全員サロンや廊下にいた』という主張を覆せ！氷タイマーが配電盤へ仕掛けられた時刻は何時何分だ？",
            hint: "停電発生時刻（01:15）から、証拠『配電盤の水たまりと融解計測メモ』にある氷の融解所要時間を逆算しよう。",
            intro: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }, { id: "aoi", slot: "left", expr: "serious" }], speaker: "reina", text: "でも探偵さん、01時15分に停電が起きた瞬間、私はサロンにおりましたわ。どうやってブレーカーを落とせたとおっしゃるの？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "01時15分に配電盤の前にいる必要はなかった。氷を使った時限仕掛けなら、もっと前の時刻にセットできる――計算すれば、その正確な時刻が浮かび上がる！" }
            ],
            validAnswers: ["00:30", "0:30", "0030"],
            wrongReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "計算が合っていないようですわね。停電時刻と氷の融解時間を確認なさっては？" }
            ],
            rightReply: [
              { cutin: ["TIME DEDUCTION", "仕掛け時刻は00:30！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "01時15分から氷塊の融解時間45分を遡れば――ちょうど『00時30分』だ！" },
              { chars: [{ id: "shiori", slot: "left", expr: "surprised" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "shiori", text: "00時30分……！　それって玲奈さんが『温かい紅茶を淹れ直す』と言って、たった一人で1階へ降りた時刻じゃないですか！？" },
              { chars: [{ id: "reina", slot: "right", expr: "normal" }, { id: "mikage", slot: "left", expr: "surprised" }], speaker: "reina", text: "……っ、偶然ですわ！　それに毒物を作れるのは主治医である御影先生だけですもの。私にそんな真似はできませんわ！" }
            ]
          },

          // STEP 7: 尋問（御影悠真の証言を崩す）
          {
            type: "cross_exam",
            witnessId: "mikage",
            prompt: "【尋問】毒物の関与を全面否定する御影悠真の証言を揺さぶり、矛盾する発言に証拠をつきつけろ！",
            hint: "御影が『温室に近づいていない・自分の持ち物があるはずがない』と断言している証言に対し、温室のテーブル周辺で見つけた証拠をつきつけよう。",
            intro: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "aoi", text: "では御影先生にも詳しく伺いましょう。毒の知識を持つあなたが、今夜何を隠しているのか――はっきりさせてもらいます。" }
            ],
            statements: [
              {
                id: "ce2_1",
                text: "「00時30分も2階廊下にいたし、01時15分の停電時もサロンにいた。私にアリバイの穴はない！」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "aoi", text: "では、それより前の時間帯……館へ着いてから23時までの間はどうですか？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "自室で休んでいたに決まっているだろう！　変な言いがかりをつけるな！" }
                ]
              },
              {
                id: "ce2_2",
                text: "「黒沢さんに盛られたのは精製ジギタリス毒だ。厳一郎氏の遺体からも同じ微かな兆候が確認できた。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "aoi", text: "なぜ最初の検分の時にその事実を隠していたんですか？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "か、隠したんじゃない！　睡眠薬の影響が強いと思ったから、確証が持てなかっただけだ！" }
                ]
              },
              {
                id: "ce2_3",
                text: "「薬品庫の鍵を今夜紛失したのは事実だが、処方箋や医療器具はすべて私の鞄の中に厳重にしまってある。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "aoi", text: "本当に鞄から一枚も減っていませんか？　温室へ立ち寄ったことは一度も？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "断言する！　今夜私は温室へ一歩も入っていないし、私の署名入り処方箋が温室に落ちているはずなど絶対にない！" }
                ],
                unlocks: "ce2_4"
              },
              {
                id: "ce2_4",
                hidden: true,
                text: "「今夜私は温室へ一歩も入っていない！　私の署名入り処方箋が温室の現場にあるはずなど絶対にない！」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "なんだその目は……本当にないと言っているだろう！" }
                ]
              }
            ],
            validTargets: ["ce2_3", "ce2_4"],
            answer: "ev_cup2",
            normalPool: ["ev_cup2", "ev_foxglove", "ev_wire", "ev_trowel", "ev_medallion", "ev_ice_note", "ev_shears", "ev_memo_reina"],
            wrongStatementReply: [
              { chars: [{ id: "mikage", slot: "right", expr: "normal" }], speaker: "mikage", text: "その発言に矛盾などないはずだ！　よく聞いてから反論してくれ！" }
            ],
            wrongEvidenceReply: [
              { chars: [{ id: "mikage", slot: "right", expr: "normal" }], speaker: "mikage", text: "それと私の証言がどう矛盾するんだ？　見当違いだぞ！" }
            ],
            rightReply: [
              { cutin: ["PRESS", "言い逃れはできない！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "温室のテーブルの下から見つかった、あなたの署名入り処方箋の切れ端です！" },
              { chars: [{ id: "mikage", slot: "center", expr: "breakdown" }], speaker: "mikage", text: "なっ……！　なぜそれが温室に！？　――くそっ、誰かに鞄から抜き取られて現場へ置かれたんだ！！" }
            ]
          },

          // STEP 8: 証拠つきつけ（毒の採取源→10年前の自白）
          {
            type: "clue",
            prompt: "【毒物の出処】薬品庫のサンプル以外に、この館の中で『新鮮なジギタリス毒を新たに採取した痕跡』を示す証拠をつきつけろ！",
            hint: "剪定バサミではなく、植物そのものに残された新しい痕跡を選ぼう。",
            intro: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "先生、あなたの薬品庫のサンプルだけじゃない。今夜この館で、新たに毒を採取した痕跡も残っているんです！" }
            ],
            answer: "ev_foxglove",
            normalPool: ["ev_cup2", "ev_foxglove", "ev_wire", "ev_trowel", "ev_medallion", "ev_ice_note", "ev_shears", "ev_memo_reina"],
            wrongReply: [
              { chars: [{ id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "それは毒を採取した直接の痕跡じゃないだろう！" }
            ],
            rightReply: [
              { cutin: ["BREAK", "新たな採取痕！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "温室の『青狐の手袋（ジギタリス）の切り口』です！　先生、あなたは何か大きな秘密を隠して怯えていますね。10年前の夜、一体何があったんですか！" },
              { chars: [{ id: "mikage", slot: "center", expr: "breakdown" }], speaker: "mikage", text: "……くっ……わかった、全部話す！　だが今夜の殺人だけは本当に私じゃないんだ！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "breakdown" }], speaker: "mikage", text: "10年前の旧アトリエ火災……厳一郎氏の弟夫妻が亡くなった夜、私は当主から莫大な資金と引き換えに『検案書』の改ざんを頼まれたんだ……。" },
              { chars: [{ id: "shiori", slot: "left", expr: "surprised" }, { id: "mikage", slot: "right", expr: "breakdown" }], speaker: "shiori", text: "検案書の改ざん！？　じゃあ10年前の火事は事故じゃなかったんですか！？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "ああ……全ての証拠と、厳一郎氏が弟から奪った名画は、この館の『地下美術収蔵庫』に隠されているはずだ！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "地下収蔵庫……黒沢さんが握っていた真鍮メダルの刻印『書斎の梯子・三段目の背表紙』は、その入口の鍵だったのか！\n栞、急いで2階の書斎へ戻るぞ！" }
            ]
          }
        ]
      }
    },

    /* =======================================================
       第3章：地下収蔵庫と『紅の鐘』の記憶（証拠8種・最終推理6ステップ）
       ======================================================= */
    {
      id: 3,
      en: "CHAPTER III",
      num: "第3章",
      title: "地下収蔵庫と『紅の鐘』の記憶",
      lead: "地下に眠る10年前の放火の真実。全24種の証拠を総動員し、四つの謎を貫く最終推理対決へ挑め。",
      bgm: "mystery",
      defaultLocation: "vault",
      introScript: [
        { bg: "study", weather: 0.3, chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "書斎の梯子の三段目……あった！　この分厚い画集の背表紙に、真鍮メダルの窪みがある。" },
        { bg: "study", weather: 0.3, effect: "impact", speaker: null, text: "――ゴゴゴゴゴ……！！\nメダルを押し込むと重い石の音が響き、本棚の裏から地下へと続く秘密の階段が姿を現した。" },
        { bg: "vault", weather: 0.1, chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "うわぁ……こんな広大な収蔵庫が地下に！？　そして中央のイーゼルに飾られているあの絵は……『紅い鐘』！" },
        { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "空気の匂いが違う……ついさっき誰かがここを出入りしたばかりだ。全ての謎の答えがここにある。隅々まで調べよう！" }
      ],
      requiredClues: ["ev_painting", "ev_bell", "ev_passage", "ev_locket", "ev_glove", "ev_poison_note", "ev_ledger", "ev_key_spare"],
      requiredTestimonies: ["t3_reina", "t3_mikage", "t3_shiori"],
      exploreLocations: [
        { id: "vault", label: "B1F・地下収蔵庫（探索）" },
        { id: "salon", label: "1F・サロン（最終聴取）" }
      ],
      hotspots: {
        vault: [
          {
            id: "h3_painting", clueId: "ev_painting", label: "名画『紅の鐘』の裏書", x: 46, y: 48,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "圧倒的な存在感を放つ名画『紅の鐘』。……裏側のキャンバスに何か挟まっているな。" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "厳一郎氏の名前じゃない……弟の『九条 誠一』さんの真筆署名と、10年前の放火・隠蔽メモです！　厳一郎氏は弟さんからこの絵を奪って火を放ったんですね……！" },
              { speaker: null, text: "【証拠品：名画『紅の鐘』の裏書と火災記録】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_bell", clueId: "ev_bell", label: "真鍮の鐘と氷タイマー", x: 58, y: 59,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "絵の隣に置かれた真鍮の鐘……これが今夜二度も館中に響いた鐘の正体ですか！？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "歯車の下に氷が溶けた水たまりがある。氷塊で重りを支え、離れた部屋にいながら指定時刻に鐘を鳴らせる時限装置だ。" },
              { speaker: null, text: "【証拠品：真鍮の鐘と氷タイマー装置】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_passage", clueId: "ev_passage", label: "奥の石階段（隠し通路）", x: 75, y: 48,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "奥にもう一つ、細い石段が上へ伸びている。これは2F書斎の暖炉裏と1F温室の点検口へ直結する隠し通路だ！" },
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "階段の煤の上に、真新しい女性用パンプスの足跡がくっきりと残っています！" },
              { speaker: null, text: "【証拠品：暖炉裏へ繋がる隠し通路と靴跡】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_locket", clueId: "ev_locket", label: "ランタン机の銀ロケット", x: 27, y: 69,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "ランタンの木箱脇に、端が黒く焦げた銀のロケットが落ちています。中は……幼い女の子とご両親が『紅の鐘』の前で笑っている写真です。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "……この少女の瞳は、九条玲奈さんだ。10年前の焼け跡から拾い、ずっと大切に磨いていたんだな。" },
              { speaker: null, text: "【証拠品：焼け焦げた銀のロケット】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_glove", clueId: "ev_glove", label: "隅に落ちた黒レース手袋", x: 80, y: 79,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "surprised" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "aoi", text: "木箱の陰に、黒レースの片手袋が丸めて隠されているぞ……！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "指先に『青いジギタリスの花粉』と、2F書斎の『紅い封蝋インク』の両方がついています！！" },
              { speaker: null, text: "【証拠品：花粉と紅いインクの黒レース手袋】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_poison_note", clueId: "ev_poison_note", label: "床の薬学書と抽出ノート", x: 16, y: 82,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "木箱の下に古い薬学書が開きっぱなしになっています。余白に新しい書き込みがありますよ！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "『精製ジギタリス濃縮液は、経口摂取から心停止に至るまで正確に【20分】を要する』……重要なデータだ、忘れないよう手帳に控えておけ。" },
              { speaker: null, text: "【証拠品：ジギタリス濃縮液の抽出ノート】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_ledger", clueId: "ev_ledger", label: "棚の美術品売却台帳", x: 13, y: 54,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "棚の奥に『美術品売却台帳』が隠されています。黒沢さんが過去5年間でこっそり換金した骨董品のリストみたいです。" },
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "第1章の横領の証拠だな。今夜の殺人トリック自体とは別件だが、一応記録しておこう。" },
              { speaker: null, text: "【証拠品：黒沢の美術品売却台帳】を手帳に記録した。" }
            ]
          },
          {
            id: "h3_key_spare", clueId: "ev_key_spare", label: "棚の錆びた予備鍵束", x: 91, y: 56,
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "古い鉄の鍵束が掛かっています。これで書斎や温室を開けたんでしょうか？" },
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "いや、赤錆だらけで型も古い。10年前に焼けた旧アトリエの鍵だな。今の館の鍵穴には合わない。" },
              { speaker: null, text: "【証拠品：地下の錆びた予備鍵束】を手帳に記録した。" }
            ]
          }
        ]
      },
      interrogations: {
        salon: [
          {
            id: "t3_reina", charId: "reina",
            title: "九条玲奈の最終証言",
            summary: "『23:00〜23:30はピアノを弾いていた。23:15の犯行時刻には完璧なアリバイがあり、23:18以降は書斎が施錠されていたのだから誰にも殺せない』と主張。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "ずいぶん真剣なお顔ですわね、探偵さん。何か見つかりましたの？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "何度でも申し上げますけれど、事件の起きた23時15分、私はこのサロンでピアノを弾いていました。しかも23時18分以降は黒沢さんが書斎を外から施錠していたのでしょう？　私に叔父様を殺すことなど不可能ですわ。" }
            ]
          },
          {
            id: "t3_mikage", charId: "mikage",
            title: "御影悠真の最終証言（再検分）",
            summary: "厳一郎の遺体の体温低下と死斑を精密に再検分したところ、本当の心停止（死亡）時刻は23:15ではなく【23:55】前後と判明した。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "normal" }], speaker: "mikage", text: "蒼井探偵、罪滅ぼしというわけじゃないが、厳一郎氏の遺体の直腸温と死斑をもう一度精密に測り直した。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "……驚くべき結果だ。当主がジギタリス毒で心停止を起こした本当の死亡時刻は、23時15分じゃない――正確に【23時55分】前後だ！" }
            ]
          },
          {
            id: "t3_shiori", charId: "shiori",
            title: "白瀬栞の最終整理",
            summary: "すべての証拠（全24種）と時刻データが揃った。探偵手帳の証拠・証言・事件年表を照合すれば、最終推理対決のすべての謎を論破できる。",
            script: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "shiori", text: "蒼井さん……これで全ての証拠と時刻データが手帳に揃いました！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "ああ。偽の証拠に惑わされず、一点の綻びもなく全てのトリックを論破しよう。\nさあ――硝子館の長い夜を終わらせる、最終推理対決だ！" }
            ]
          }
        ]
      },
      showdown: {
        title: "終章・最終推理対決",
        bgm: "showdown",
        maxInsight: 4,
        isFinal: true,
        steps: [
          // STEP 9: 尋問（九条玲奈の密室主張を崩す）
          {
            type: "cross_exam",
            witnessId: "reina",
            prompt: "【最終尋問 1/6】九条玲奈の完璧なアリバイ・密室主張を「ゆさぶる」で崩し、書斎侵入の矛盾へ証拠をつきつけろ！",
            hint: "証言③『23時18分に外から施錠された書斎には誰も入れない』をゆさぶって隠し証言を引き出し、地下で見つけたルートを突きつけよう。",
            intro: [
              { bg: "salon", weather: 0.3, chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "aoi", text: "間もなく夜明けです。警察が到着する前に、この硝子館で起きた四つの謎――その全てを解き明かします。" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "お手並み拝見ですわね、名探偵さん。私のアリバイを崩せるかしら？" }
            ],
            statements: [
              {
                id: "ce3_1",
                text: "「23時00分から23時30分まで、私はずっと1Fサロンでピアノ組曲を演奏していました。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "aoi", text: "確かに23時30分までは栞も聴いていました。……ですが、23時30分『以降』のことは？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "自室で少し休んでおりましたわ。そもそも23時18分には書斎が閉まっていたのですから関係ないでしょう？" }
                ]
              },
              {
                id: "ce3_2",
                text: "「当主が倒れたのは23時15分。その瞬間、私はサロンにいたのですから完全なアリバイがあります。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "aoi", text: "23時15分に起きたのは『睡眠薬による昏倒』であって、殺害そのものではありません！" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "あら、そうだとしても23時18分以降に誰が書斎へ入れたとおっしゃるの？" }
                ]
              },
              {
                id: "ce3_3",
                text: "「黒沢さんが23時18分に書斎の扉を外から施錠したのですから、その後は誰も中へ入れません。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "aoi", text: "本当に『扉』以外に書斎へ出入りする方法はないと断言できますか？" },
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "もちろんですわ！　窓の外は断崖絶壁。あの重いオーク材の扉以外に、書斎へ通じる道など一つも存在しません！" }
                ],
                unlocks: "ce3_5"
              },
              {
                id: "ce3_4",
                text: "「つまり、23時18分以降に叔父様を殺害することなど、誰にも不可能なのです。」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "さあ、論理的に反論していただけるかしら？" }
                ]
              },
              {
                id: "ce3_5",
                hidden: true,
                text: "「あの重いオーク材の扉以外に、2Fの書斎へ出入りできる道などこの館に一つも存在しませんわ！」",
                pressScript: [
                  { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "reina", text: "……っ、何をご存知だと言うの！？" }
                ]
              }
            ],
            validTargets: ["ce3_3", "ce3_5"],
            answer: "ev_passage",
            normalPool: ["ev_painting", "ev_bell", "ev_passage", "ev_locket", "ev_glove", "ev_poison_note", "ev_ledger", "ev_key_spare"],
            wrongStatementReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "あら、その発言には何の矛盾もありませんわよ？" }
            ],
            wrongEvidenceReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "それでは施錠された書斎へ入った証明にはなりませんわね。" }
            ],
            rightReply: [
              { cutin: ["TRUTH", "隠し通路だ！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "地下収蔵庫から2F書斎の暖炉裏へと直結する『隠し通路』です！　階段の煤の上には、真新しい女性用パンプスの足跡が残っていました！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "mikage", slot: "right", expr: "surprised" }], speaker: "mikage", text: "なっ……！　黒沢さんが去った後、眠っていた厳一郎氏に隠し通路から近づいてジギタリス毒を飲ませたというのか！？" }
            ]
          },

          // STEP 10: 時刻ロジック入力（真の毒投与時刻を逆算！）
          {
            type: "logic_input",
            initialValue: "23:55",
            label: "真犯人が書斎へ侵入し、当主へジギタリス毒を飲ませた【真の犯行時刻】を算出せよ（HH:MM）",
            prompt: "【最終ロジック 2/6】手帳の『ジギタリス抽出ノート』と『御影の最終証言（再検分）』を照合し、真犯人が毒を投与した時刻を導き出せ！",
            hint: "御影の最終証言（推定心停止時刻 23:55）から、抽出ノートの作用時間（摂取から心停止まで 20分）を逆算しよう！",
            intro: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }, { id: "aoi", slot: "left", expr: "serious" }], speaker: "reina", text: "……たとえ隠し通路があったとしても、私は23時00分から23時30分までピアノを弾いていたのよ！　本当にその空白時間に犯行が起きたという証拠があるの？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "御影先生の再検分と、地下にあった抽出ノートの数値を照合すれば――毒が投与された『正確な時刻』が導き出せます！" }
            ],
            validAnswers: ["23:35", "2335"],
            wrongReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "ふふ……計算がずれていますわよ。探偵手帳の『証言』と『証拠品』をもう一度お確かめになっては？" }
            ],
            rightReply: [
              { cutin: ["EXACT TIME", "真の犯行時刻 23:35！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "推定心停止時刻【23時55分】から、ジギタリス濃縮液の作用時間【20分】を逆算すると――毒が投与された時刻は【23時35分】だ！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "shiori", text: "23時30分にピアノ演奏を終えた直後の5分間……誰も玲奈さんを見ていなかった空白時間に、ぴったり一致します！！" }
            ]
          },

          // STEP 11: 章またぎ二証拠コンボ（アリバイの空白＋遠隔鐘トリック）
          {
            type: "combo_clue",
            prompt: "【章横断コンボ 3/6】『23時30分にピアノを終えた直後に動き、0時ちょうどに廊下にいたまま紅い鐘を鳴らせた』ことを同時に示す2つの証拠（第2章＋第3章）を組み合わせろ！",
            hint: "第2章の『サロンのピアノ演奏プログラム』と、第3章の『時限装置付きの鐘』を組み合わせてみよう。",
            intro: [
              { chars: [{ id: "reina", slot: "right", expr: "surprised" }, { id: "aoi", slot: "left", expr: "serious" }], speaker: "reina", text: "……っ！　で、でも0時ちょうどに『紅い鐘』が鳴った瞬間、私は廊下にいたわ！　地下の鐘を鳴らすことなどできないはずよ！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "第2章と第3章の証拠を繋げば、あなたの行動スケジュールと鐘のトリックが完全に噛み合います！" }
            ],
            answers: ["ev_memo_reina", "ev_bell"],
            normalPool: ["ev_memo_reina", "ev_bell", "ev_painting", "ev_passage", "ev_locket", "ev_glove", "ev_poison_note", "ev_ice_note"],
            wrongReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "その2つでは『23時30分以降の行動』と『0時の鐘のトリック』の両方は立証できませんわよ。" }
            ],
            rightReply: [
              { cutin: ["CROSS CHAPTER", "時限トリック解明！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "『サロンのピアノ演奏プログラム』と『真鍮の鐘と氷タイマー装置』です！　23時30分に演奏を終えて地下から書斎へ侵入、23時35分に毒を飲ませた後、地下の鐘に氷タイマーをセットして廊下へ戻ったんだ！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "shiori", text: "しかも黒沢さんが落とした懐中時計が、結果的に『23時15分の犯行』と錯覚させてあなたの完璧な隠れ蓑になっていたんですね……！" }
            ]
          },

          // STEP 12: 全24証拠から決定的物証をつきつける！
          {
            type: "clue",
            prompt: "【決定的物証 4/6】全24証拠の中から、2F書斎と1F温室『二つの犯行現場』を真犯人に直結させる唯一の物証をつきつけろ！",
            hint: "2F書斎の赤い染みと、1F温室の花粉――両方が付着している証拠品を探そう。",
            intro: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }, { id: "aoi", slot: "left", expr: "serious" }], speaker: "reina", text: "……見事な推理ね、蒼井探偵。でも、それらはすべて状況証拠にすぎませんわ。私が書斎と温室の両方に入ったという『逃れられない直接の物証』を出していただける？" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "normal" }], speaker: "aoi", text: "もちろん用意しています。二つの現場の痕跡が同時に刻まれた、決定的な物証を！" }
            ],
            answer: "ev_glove",
            normalPool: ["ev_painting", "ev_bell", "ev_passage", "ev_locket", "ev_glove", "ev_poison_note", "ev_ledger", "ev_key_spare"],
            wrongReply: [
              { chars: [{ id: "reina", slot: "right", expr: "normal" }], speaker: "reina", text: "ふふ……それが二つの現場を繋ぐ直接の物証だとは笑わせますわね。" }
            ],
            rightReply: [
              { cutin: ["DECISIVE", "これが決定的物証だ！"], effect: "crimson", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "aoi", text: "地下収蔵庫の隅に隠されていた『花粉と紅いインクの黒レース手袋』です！　指先には温室の青いジギタリスの花粉と、書斎の紅い封蝋インクの両方が付着している！" },
              { chars: [{ id: "shiori", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "surprised" }], speaker: "shiori", text: "レースの編み模様……今あなたが着ているドレスの襟元の黒レースと、全く同じデザインです！" }
            ]
          },

          // STEP 13: 真犯人指名
          {
            type: "suspect",
            suspectPool: ["reina", "kurosawa", "mikage"],
            prompt: "【真犯人指名 5/6】『雨夜の硝子館』連続事件――四つの密室と紅い鐘を操った真犯人を指名せよ！",
            hint: "全ての証拠（00:30の離席、23:30終了のピアノ、パンプスの足跡、黒レース手袋）が指し示す人物はただ一人だ。",
            intro: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "shiori", slot: "right", expr: "serious" }], speaker: "aoi", text: "すべてのパズルは完成した。10年前の復讐のため、この館の闇を操った真犯人の名を呼ぼう！" }
            ],
            answer: "reina",
            wrongReply: [
              { chars: [{ id: "shiori", slot: "right", expr: "surprised" }], speaker: "shiori", text: "蒼井さん、落ち着いてください！　00時30分の離席も黒レースの手袋も、一致する人物はただ一人です！" }
            ],
            rightReply: [
              { cutin: ["ACCUSATION", "真犯人はあなただ！"], effect: "impact", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "真犯人はあなたです――九条 玲奈さん！！" },
              { chars: [{ id: "reina", slot: "center", expr: "breakdown" }], speaker: "reina", text: "……っ……くす、ふふふ……お見事ね、蒼井探偵。完敗だわ……。" }
            ]
          },

          // STEP 14: 最終二証拠コンボ（真の動機と10年前の家族の記憶）
          {
            type: "combo_clue",
            prompt: "【最終立証 6/6】玲奈が10年間胸に秘め、命を懸けてまで暴きたかった『真の動機（放火の真実）』と『家族への想い』を示す2つの証拠を組み合わせろ！",
            hint: "地下収蔵庫の中央にあった名画の裏書と、ランタンの机に落ちていた家族の思い出の品を選ぼう。",
            intro: [
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "最後にもう一つだけ。あなたが10年間ずっと胸に抱き続け、今夜どうしても白日の下に晒したかったもの――それを示す2つの証拠をここに置きます。" }
            ],
            answers: ["ev_painting", "ev_locket"],
            normalPool: ["ev_painting", "ev_bell", "ev_passage", "ev_locket", "ev_glove", "ev_poison_note", "ev_ledger", "ev_key_spare"],
            wrongReply: [
              { chars: [{ id: "reina", slot: "right", expr: "breakdown" }], speaker: "reina", text: "……いいえ、探偵さん。あなたが本当に見るべきだったのは、10年前の罪と、私が手放せなかった記憶よ。" }
            ],
            rightReply: [
              { cutin: ["FINALE", "10年前の真実！"], effect: "crimson", chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "『名画「紅の鐘」の裏書と火災記録』、そして『焼け焦げた銀のロケット』です！　10年前、厳一郎氏はあなたの父・誠一氏の傑作を奪うためアトリエへ火を放ち、黒沢さんと御影先生がそれを隠蔽した……！" },
              { chars: [{ id: "mikage", slot: "left", expr: "breakdown" }, { id: "reina", slot: "right", expr: "breakdown" }], speaker: "reina", text: "……そうよ！！　父は命を削って『紅の鐘』を描き上げた。それを奪った叔父も、証拠を隠した黒沢も、検案書を偽造した御影も――全員、10年間ずっと何食わぬ顔で生きてきたの！！" },
              { chars: [{ id: "aoi", slot: "left", expr: "serious" }, { id: "reina", slot: "right", expr: "breakdown" }], speaker: "reina", text: "だから紅い鐘を鳴らしたのよ……父の絵の題名と同じ鐘を鳴らして、罪を裁くために！　……それなのに、どうしてあなたは私を止めたの……？" },
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "reina", slot: "right", expr: "breakdown" }], speaker: "aoi", text: "……あなたの痛みは、誰にも否定できない。だが復讐で命を奪えば、お父様が命を懸けて描いた『紅の鐘』まで血で汚れてしまう。" },
              { chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "玲奈さん……裏書の証拠は私たちが確実に警察と世間へ届けます。お父様の絵の名誉は、きっと取り戻されますから……！" },
              { bg: "salon", tint: "dawn", weather: 0.05, chars: [{ id: "reina", slot: "center", expr: "normal" }], speaker: "reina", text: "…………ありがとう、探偵さん。……雨が、止んだわね。" }
            ]
          }
        ]
      }
    }
  ];

  const TRUE_EPILOGUE = [
    { bg: "manor", tint: "dawn", weather: 0.0, chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "嵐が嘘みたいに晴れましたね、蒼井さん。パトカーのサイレンが山道を登ってきます。" },
    { bg: "manor", tint: "dawn", weather: 0.0, chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "ああ。黒沢さんも一命を取り留めたし、10年前の放火の真相も、九条誠一氏の名画『紅の鐘』の本当の作者も、これでようやく日の目を見る。" },
    { bg: "manor", tint: "dawn", weather: 0.0, chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "shiori", text: "……それにしても、懐中時計の10分のズレも、00時30分の氷タイマーも、23時35分の毒投与も……全部が緻密に繋がっていたんですね！" },
    { bg: "manor", tint: "dawn", weather: 0.0, chars: [{ id: "aoi", slot: "left", expr: "normal" }, { id: "shiori", slot: "right", expr: "normal" }], speaker: "aoi", text: "お前の手帳のおかげだ、栞。さあ、事務所へ帰って熱いコーヒーでも淹れようか。" }
  ];

  return { CHARACTERS, LOCATIONS, CLUES, TIMELINE, CHAPTERS, TRUE_EPILOGUE };
})();
