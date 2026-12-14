 "use client";

import { useEffect, useMemo, useRef, useState } from "react";

type WordSet = { noun: string; adj: string; verb: string };
type RecordItem = { id: string; words: WordSet; image: string; earned: number; secondsUsed: number; createdAt: number };
type SavedActive = { words: WordSet; startedAt: number; deadline: number; extended: boolean; image?: string };

const WORDS = {
  noun: [
    "貓咪","狗狗","兔子","倉鼠","恐龍","鯨魚","章魚","金魚","企鵝","長頸鹿",
    "大象","獅子","狐狸","熊貓","蝸牛","蝴蝶","螞蟻","蜘蛛","幽靈","外星人",
    "機器人","海盜","魔法師","騎士","忍者","太空人","巨人","吸血鬼","殭屍","天使",
    "火箭","飛碟","飛機","直升機","潛水艇","帆船","火車","腳踏車","汽車","熱氣球",
    "城堡","摩天輪","燈塔","摩天大樓","便利商店","遊樂園","學校","圖書館","醫院","博物館",
    "冰箱","洗衣機","電風扇","電視機","電腦","手機","相機","鬧鐘","雨傘","行李箱",
    "蛋糕","布丁","冰淇淋","漢堡","披薩","飯糰","拉麵","壽司","香蕉","西瓜",
    "蘑菇","仙人掌","向日葵","玫瑰","盆栽","大樹","水母","月亮","太陽","地球",
    "星星","彩虹","雲朵","龍捲風","雪人","沙發","馬桶","牙刷","吉他","鋼琴",
    "寶箱","皇冠","魔法棒","水晶球","時光機","野獸先輩","章魚燒","珍珠奶茶","機器恐龍","巨型布偶"
  ],
  adj: [
    "巨大的","迷你的","透明的","害羞的","黏糊糊的","會飛的","生氣的","閃亮的","潮濕的","古老的",
    "池沼","柔軟的","冰冷的","神祕的","歪七扭八的","毛茸茸的","硬邦邦的","黏答答的","熱呼呼的","冷冰冰的",
    "五彩繽紛的","黑漆漆的","亮晶晶的","臭烘烘的","香噴噴的","超級吵的","安靜的","孤單的","快樂的","悲傷的",
    "緊張的","睏倦的","飢餓的","口渴的","笨重的","輕飄飄的","圓滾滾的","尖尖的","扁扁的","皺巴巴的",
    "破破爛爛的","閃電般的","慢吞吞的","急匆匆的","古怪的","可怕的","可愛的","帥氣的","優雅的","狼狽的"
  ],
  verb: [
    "跳舞","睡覺","奔跑","唱歌","爆炸","游泳","打噴嚏","昏睡","爬行","飛翔",
    "煮飯","大笑","跌倒","變身","打電動","遁地","揮手","旋轉","打鼓","釣魚",
    "跳躍","倒立","滑冰","溜滑板","騎車","開車","搭火箭","吹泡泡","放風箏","堆雪人",
    "種花","澆水","拔河","拔蘿蔔","追逐","躲藏","偷看","拍照","自拍","畫畫",
    "寫字","閱讀","打哈欠","打嗝","哭泣","尖叫","鼓掌","鞠躬","敬禮","揮拳",
    "踢球","投籃","射箭","丟飛盤","跳水","衝浪","划船","爬山","露營","野餐",
    "烤肉","切菜","洗碗","掃地","拖地","整理房間","拆禮物","開箱","變魔術","瞬間移動",
    "召喚","施法","打怪獸","拯救世界","逃跑","追公車","迷路","打電話","傳訊息","充電",
    "融化","結冰","生長","膨脹","縮小","分裂","融合","旋轉跳躍","翻跟斗","倒著走",
    "裝睡","發呆","打坐","冥想","跳探戈","煎蛋","吃拉麵","喝珍奶","打電動比賽","放聲大哭"
  ]
};

const COLORS = [
  { name: "黑色", value: "#171717" }, { name: "紅色", value: "#e53935" },
  { name: "橘色", value: "#fb8c00" }, { name: "黃色", value: "#fdd835" },
  { name: "綠色", value: "#43a047" }, { name: "青色", value: "#00acc1" },
  { name: "藍色", value: "#1e88e5" }, { name: "紫色", value: "#8e24aa" },
  { name: "粉紅", value: "#ec407a" }, { name: "棕色", value: "#795548" },
  { name: "灰色", value: "#757575" }, { name: "薄荷", value: "#80cbc4" }
];

const STORE_KEY = "draw3words_v1";
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const newWords = (): WordSet => {
  const noun = pick(WORDS.noun);
  const adj = pick(WORDS.adj);
  const verb = pick(WORDS.verb);
  return { noun, adj, verb };
};

function PixelButton({ children, onClick, disabled = false, secondary = false }: {
  children: React.ReactNode; onClick: () => void; disabled?: boolean; secondary?: boolean;
}) {
  return <button onClick={onClick} disabled={disabled} className={`pixel-button ${secondary ? "secondary" : ""}`}>{children}</button>;
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);
  const last = useRef<{x:number;y:number}|null>(null);
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const [screen, setScreen] = useState<"home"|"game"|"shop"|"gallery"|"result">("home");
  const [coins, setCoins] = useState(0);
  const [unlocked, setUnlocked] = useState<string[]>(["#171717"]);
  const [eraser, setEraser] = useState(false);
  const [brush, setBrush] = useState(5);
  const [color, setColor] = useState("#171717");
  const [words, setWords] = useState<WordSet>({ noun: "", adj: "", verb: "" });
  const [deadline, setDeadline] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [extended, setExtended] = useState(false);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [result, setResult] = useState<RecordItem|null>(null);
  const [toast, setToast] = useState("");
  const [playerName, setPlayerName] = useState("匿名畫家");
  const [hydrated, setHydrated] = useState(false);
  const [restoreImage, setRestoreImage] = useState("");
  const [eraseMode, setEraseMode] = useState(false);
  const finishing = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setCoins(data.coins ?? 0); setUnlocked(data.unlocked ?? ["#171717"]);
        setEraser(data.eraser ?? false); setRecords(data.records ?? []);
        setPlayerName(data.playerName ?? "匿名畫家");
        if (data.active && data.active.deadline > Date.now()) {
          setWords(data.active.words); setDeadline(data.active.deadline); setStartedAt(data.active.startedAt);
          setExtended(data.active.extended ?? false); setRestoreImage(data.active.image ?? ""); setScreen("game");
        }
      }
    } catch { /* ignore damaged local prototype data */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!restoreImage || screen !== "game") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const image = new Image();
    image.onload = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height); };
    image.src = restoreImage;
    setRestoreImage("");
  }, [restoreImage, screen]);

  useEffect(() => {
    if (!hydrated) return;
    const saved: { coins:number; unlocked:string[]; eraser:boolean; records:RecordItem[]; playerName:string; active?:SavedActive } = { coins, unlocked, eraser, records, playerName };
    if (screen === "game" && startedAt && deadline) {
      saved.active = { words, startedAt, deadline, extended, image: canvasRef.current?.toDataURL("image/png") };
    }
    localStorage.setItem(STORE_KEY, JSON.stringify(saved));
  }, [coins, unlocked, eraser, records, playerName, screen, words, startedAt, deadline, extended, hydrated]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  // Persist the live canvas snapshot periodically so a refresh does not erase drawing progress.
  useEffect(() => {
    if (screen !== "game" || !startedAt || !deadline || !hydrated) return;
    const id = window.setInterval(() => {
      const canvas = canvasRef.current;
      const raw = localStorage.getItem(STORE_KEY);
      let data: Record<string, unknown> = {};
      try { data = raw ? JSON.parse(raw) : {}; } catch { /* recover with a fresh object */ }
      data.active = { words, startedAt, deadline, extended, image: canvas?.toDataURL("image/png") ?? "" };
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    }, 2000);
    return () => window.clearInterval(id);
  }, [screen, startedAt, deadline, words, extended, hydrated]);

  useEffect(() => {
    if (screen === "game" && deadline && now >= deadline) finishRound(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, screen, deadline]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  const elapsed = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
  const revealed = [elapsed >= 60, elapsed >= 120, elapsed >= 180];
  const formatTime = (s: number) => `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;

  const saveCanvasState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    undoStack.current.push(canvas.toDataURL());
    if (undoStack.current.length > 30) undoStack.current.shift();
    redoStack.current = [];
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    saveCanvasState(); ctx.fillStyle = "#ffffff"; ctx.fillRect(0,0,canvas.width,canvas.height);
  };

  const startRound = () => {
    finishing.current = false;
    const canvas = canvasRef.current;
    const w = newWords();
    const start = Date.now();
    setWords(w); setStartedAt(start); setDeadline(start + 240000); setExtended(false);
    undoStack.current = []; redoStack.current = [];
    setScreen("game");
    requestAnimationFrame(() => {
      const c = canvasRef.current; const ctx = c?.getContext("2d");
      if (c && ctx) { ctx.fillStyle = "#fff"; ctx.fillRect(0,0,c.width,c.height); }
    });
    localStorage.setItem(STORE_KEY, JSON.stringify({ coins, unlocked, eraser, records, playerName, active: { words:w, startedAt:start, deadline:start+240000, extended:false } }));
  };

  const finishRound = (completed: boolean) => {
    if (screen !== "game" || finishing.current) return;
    finishing.current = true;
    const canvas = canvasRef.current;
    const image = canvas?.toDataURL("image/png") ?? "";
    const timeLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const earned = completed
      ? (timeLeft >= 30 ? 20 : timeLeft >= 10 ? 15 : 10)
      : 10;
    const item: RecordItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
      words, image, earned, secondsUsed: Math.max(0, Math.floor((Date.now()-startedAt)/1000)),
      createdAt: Date.now()
    };
    setCoins(v => v + earned); setRecords(v => [item, ...v]); setResult(item); setScreen("result");
    localStorage.setItem(STORE_KEY, JSON.stringify({ coins: coins + earned, unlocked, eraser, records: [item, ...records], playerName }));
  };

  const buyTime = () => {
    if (screen !== "game") { setToast("請先開始挑戰，再購買延長時間。"); return; }
    if (coins < 20) { setToast("Coins 不足！完成作品可以獲得 Coins。"); return; }
    if (extended) { setToast("本回合已購買過延長時間。"); return; }
    const nextDeadline = deadline + 60000;
    setCoins(v => v - 20); setDeadline(nextDeadline); setExtended(true);
    localStorage.setItem(STORE_KEY, JSON.stringify({ coins: coins - 20, unlocked, eraser, records, playerName, active: { words, startedAt, deadline: nextDeadline, extended: true } }));
    setToast("已延長 60 秒！");
  };

  const buyColor = (value: string) => {
    if (unlocked.includes(value)) { setColor(value); return; }
    if (coins < 5) { setToast("Coins 不足！"); return; }
    setCoins(v => v - 5); setUnlocked(v => [...v, value]); setColor(value); setToast("顏料解鎖成功！");
  };
  const buyEraser = () => {
    if (eraser) return;
    if (coins < 10) { setToast("Coins 不足！"); return; }
    setCoins(v => v - 10); setEraser(true); setToast("橡皮擦已永久解鎖！");
  };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * e.currentTarget.width / rect.width, y: (e.clientY - rect.top) * e.currentTarget.height / rect.height };
  };
  const pointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (screen !== "game") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    saveCanvasState(); drawing.current = true; last.current = point(e);
  };
  const pointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !last.current) return;
    const canvas = canvasRef.current; const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const p = point(e);
    ctx.beginPath(); ctx.moveTo(last.current.x,last.current.y); ctx.lineTo(p.x,p.y);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = brush;
    ctx.strokeStyle = eraseMode && eraser ? "#ffffff" : color;
    ctx.stroke(); last.current = p;
  };
  const pointerUp = () => { drawing.current = false; last.current = null; };

  const undo = () => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !undoStack.current.length) return;
    redoStack.current.push(canvas.toDataURL());
    const img = new Image(); img.onload = () => { ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0); };
    img.src = undoStack.current.pop()!;
  };
  const redo = () => {
    const canvas = canvasRef.current; const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !redoStack.current.length) return;
    undoStack.current.push(canvas.toDataURL());
    const img = new Image(); img.onload = () => { ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0); };
    img.src = redoStack.current.pop()!;
  };
  const download = (item: RecordItem|null) => {
    if (!item?.image) return;
    const a = document.createElement("a"); a.href = item.image; a.download = "draw-3-words.png"; a.click();
  };

  return (
    <main className="page-shell">
      <div className="scanlines" />
      <header className="topbar">
        <button className="brand" onClick={() => setScreen("home")} aria-label="回首頁"><span className="brand-icon">D3</span><span>DRAW 3 WORDS</span></button>
        <div className="top-actions"><span className="coin-pill">◆ {coins} COINS</span><button onClick={() => setScreen("shop")}>商店</button><button onClick={() => setScreen("gallery")}>作品集</button></div>
      </header>

      {screen === "home" && <section className="hero panel">
        <div className="pixel-star">✦</div><p className="eyebrow">A TINY DRAWING CHALLENGE</p>
        <h1>三詞繪畫<br/><span>挑戰！</span></h1>
        <p className="hero-copy">抽出三個意想不到的詞，<br/>用你的想像力把它們畫在一起。</p>
        <div className="rule-strip"><span>01 名詞</span><b>＋</b><span>02 形容詞</span><b>＋</b><span>03 動詞</span></div>
        <PixelButton onClick={startRound}>▶ 開始挑戰</PixelButton>
        <div className="home-links"><button onClick={() => setScreen("shop")}>[ 商店 ]</button><button onClick={() => setScreen("gallery")}>[ 我的作品 ]</button></div>
        <p className="tiny-note">每回合 4 分鐘・完成即可獲得 Coins</p>
      </section>}

      {screen === "game" && <section className="game-layout">
        <div className="game-heading"><div><p className="eyebrow">ROUND IN PROGRESS</p><h2>把三個詞畫出來！</h2></div><div className={`timer ${remaining <= 30 ? "urgent" : ""}`}>{formatTime(remaining)}</div></div>
        <div className="word-row">
          <div className={`word-card ${revealed[0] ? "revealed" : ""}`}><small>01 / 名詞</small><strong>{revealed[0] ? words.noun : "？？？"}</strong></div>
          <div className={`word-card ${revealed[1] ? "revealed" : ""}`}><small>02 / 形容詞</small><strong>{revealed[1] ? words.adj : "？？？"}</strong></div>
          <div className={`word-card ${revealed[2] ? "revealed" : ""}`}><small>03 / 動詞</small><strong>{revealed[2] ? words.verb : "？？？"}</strong></div>
        </div>
        <div className="canvas-panel">
          <div className="canvas-toolbar"><div className="tool-group"><label>筆刷 <input type="range" min="1" max="28" value={brush} onChange={e=>setBrush(Number(e.target.value))}/><b>{brush}px</b></label><button onClick={undo}>↶ 復原</button><button onClick={redo}>↷ 重做</button><button onClick={()=>{if(confirm("確定要清空畫布嗎？")) clearCanvas();}}>清空</button>{eraser && <button className={eraseMode ? "active-tool" : ""} onClick={()=>setEraseMode(v=>!v)}>{eraseMode ? "✓ 橡皮擦中" : "橡皮擦"}</button>}</div><div className="tool-group"><button onClick={()=>download({image:canvasRef.current?.toDataURL("image/png") ?? ""} as RecordItem)}>下載 PNG</button></div></div>
          <div className="canvas-wrap" ref={wrapRef}><canvas ref={canvasRef} width={960} height={720} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onContextMenu={e=>e.preventDefault()} /></div>
          <div className="canvas-bottom"><div className="swatches">{COLORS.filter(c=>unlocked.includes(c.value)).map(c=><button key={c.value} aria-label={c.name} title={c.name} className={`swatch ${color===c.value?"selected":""}`} style={{background:c.value}} onClick={()=>setColor(c.value)}/>)}</div><button className="text-button" onClick={()=>setScreen("shop")}>＋ 解鎖更多顏色</button></div>
        </div>
        <div className="game-footer"><button className="extend-button" onClick={buyTime} disabled={extended}>＋60 秒　20 Coins {extended ? "（已使用）" : ""}</button><PixelButton onClick={()=>finishRound(true)} disabled={!revealed[2]}>完成作品 →</PixelButton></div>
        <p className="tiny-note centered">三個詞全部公布後才能完成作品。時間到會自動結算。</p>
      </section>}

      {screen === "shop" && <section className="content-panel panel"><p className="eyebrow">ITEM SHOP</p><h2>像素商店</h2><p className="subcopy">目前持有 ◆ {coins} Coins</p>
        <div className="shop-item"><div><b>⏱ 延長時間 +60 秒</b><small>遊戲中購買，每回合限購一次</small></div><button onClick={buyTime}>20 Coins</button></div>
        <div className="shop-item"><div><b>▱ 橡皮擦</b><small>永久解鎖，遊戲中切換橡皮擦工具</small></div><button onClick={buyEraser} disabled={eraser}>{eraser?"已解鎖":"10 Coins"}</button></div>
        <h3>顏料收藏　<small>每色 5 Coins</small></h3><div className="shop-colors">{COLORS.map(c=><button key={c.value} className={`shop-color ${unlocked.includes(c.value)?"owned":""}`} onClick={()=>buyColor(c.value)}><i style={{background:c.value}}/><span>{c.name}</span><small>{unlocked.includes(c.value)?"已解鎖":"5 Coins"}</small></button>)}</div>
        <PixelButton secondary onClick={()=>setScreen("home")}>返回首頁</PixelButton>
      </section>}

      {screen === "gallery" && <section className="content-panel panel"><p className="eyebrow">YOUR PIXEL GALLERY</p><h2>我的作品集</h2>{records.length===0?<p className="empty-state">還沒有作品。開始第一場挑戰吧！</p>:<div className="gallery-grid">{records.map(r=><button className="gallery-card" key={r.id} onClick={()=>{setResult(r);setScreen("result");}}><img src={r.image} alt="玩家繪畫作品"/><b>{r.words.noun}・{r.words.adj}・{r.words.verb}</b><small>獲得 {r.earned} Coins</small></button>)}</div>}<PixelButton secondary onClick={()=>setScreen("home")}>返回首頁</PixelButton></section>}

      {screen === "result" && result && <section className="content-panel panel result-panel"><p className="eyebrow">ROUND COMPLETE</p><h2>作品完成！</h2><img className="result-image" src={result.image} alt="本回合作品"/><div className="result-words"><span>{result.words.noun}</span><b>＋</b><span>{result.words.adj}</span><b>＋</b><span>{result.words.verb}</span></div><div className="reward">＋{result.earned} <small>COINS</small></div><p className="subcopy">本回合繪畫時間：{formatTime(result.secondsUsed)}</p><div className="result-actions"><PixelButton onClick={()=>download(result)}>下載 PNG</PixelButton><PixelButton secondary onClick={()=>setScreen("gallery")}>作品集</PixelButton><PixelButton secondary onClick={startRound}>再玩一次</PixelButton></div><button className="text-button" onClick={()=>setScreen("home")}>回到首頁</button></section>}

      {toast && <div className="toast">{toast}</div>}
      <footer className="footer">DRAW 3 WORDS <span>✦</span> DRAW YOUR IMPOSSIBLE IDEA</footer>
    </main>
  );
}
