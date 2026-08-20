import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import { ArrowRight, Check, Clock3, Database, History, LogOut, MousePointer2, RotateCcw, ShieldCheck, Sparkles, Trash2, UserRound, X } from "lucide-react";
import "./styles.css";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const APPS = [
  "Gmail","Google Chrome","Google","Google Meet","Google Play Books","Google Drive",
  "Google Docs","Google Sheets","Google Slides","Google One","Google Keep","Google Calendar",
  "Google Tasks","Google Play Console","Google Gemini","Google TV","Google Assistant","Google Earth",
  "Google News","Google Photos","Google NotebookLM","Google Messages","Google Fit","Google Authenticator",
  "Google Analytics","Google Cloud","Google Translate","Google Family Link","Google Classroom",
  "YouTube Music","Google Maps","Google Fitbit","Google Ads","Google Home"
];

const APP_ICONS = {
  "Gmail":"✉️","Google Chrome":"🌐","Google":"G","Google Meet":"📹","Google Play Books":"📚",
  "Google Drive":"▶️","Google Docs":"📄","Google Sheets":"📊","Google Slides":"▤","Google One":"1",
  "Google Keep":"📝","Google Calendar":"📅","Google Tasks":"✓","Google Play Console":"🎮",
  "Google Gemini":"✦","Google TV":"▣","Google Assistant":"◉","Google Earth":"🌍","Google News":"📰",
  "Google Photos":"🌈","Google NotebookLM":"📓","Google Messages":"💬","Google Fit":"♥","Google Authenticator":"🔐",
  "Google Analytics":"📈","Google Cloud":"☁️","Google Translate":"文","Google Family Link":"👨‍👩‍👧",
  "Google Classroom":"🏫","YouTube Music":"▶","Google Maps":"📍","Google Fitbit":"⌁","Google Ads":"A","Google Home":"⌂"
};

function initials(email="") { return email.slice(0,2).toUpperCase(); }

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(!!supabase);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [appIndex, setAppIndex] = useState(0);
  const [clicks, setClicks] = useState(0);
  const [toast, setToast] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [successCount, setSuccessCount] = useState(0);
  const [wastedCount, setWastedCount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({data}) => {
      setSession(data.session);
      setLoading(false);
    });
    const {data: listener} = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadHistory();
  }, [session]);

  async function loadHistory() {
    if (!supabase) return;
    const {data} = await supabase.from("click_history").select("*").order("created_at", {ascending:false}).limit(200);
    if (data) {
      setHistory(data);
      setSuccessCount(data.filter(x => x.event_type === "click" || x.event_type === "app-completed").length);
      setWastedCount(data.filter(x => x.event_type === "wasted").length);
    }
  }

  async function login(e) {
    e.preventDefault();
    setAuthError("");
    if (!supabase) {
      setAuthError("Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
      return;
    }
    setBusy(true);
    const {error} = await supabase.auth.signInWithPassword({email, password});
    if (error) setAuthError(error.message);
    setBusy(false);
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    setAppIndex(0); setClicks(0); setHistory([]); setSuccessCount(0); setWastedCount(0);
  }

  async function recordEvent({clickNumber, eventType, appName=current}) {
    if (!supabase || !session) return null;
    const row = {
      user_id: session.user.id,
      user_email: session.user.email,
      app_name: appName,
      click_number: clickNumber,
      event_type: eventType
    };
    const {data} = await supabase.from("click_history").insert(row).select().single();
    if (data) setHistory(h => [data, ...h].slice(0,200));
    return data;
  }

  async function handleClick() {
    if (busy) return;
    setBusy(true);
    const next = clicks + 1;
    await recordEvent({clickNumber: next, eventType: next === 2 ? "app-completed" : "click"});
    setSuccessCount(c => c + 1);
    setClicks(next);
    setToast({message: "Turn the Vpn off and install the next App", detail: `${current} • success click ${next}/2`});
    setTimeout(() => setToast(null), 1500);

    if (next === 2) {
      setTimeout(() => {
        setAppIndex(i => (i + 1) % APPS.length);
        setClicks(0);
      }, 700);
    }
    setBusy(false);
  }

  async function handleWasted() {
    if (busy) return;
    setBusy(true);
    await recordEvent({clickNumber: clicks, eventType: "wasted"});
    setWastedCount(c => c + 1);
    setToast({message: "Wasted click 😅", detail: `${current} • counted separately`});
    setTimeout(() => setToast(null), 1500);
    setBusy(false);
  }

  function resetJourney() {
    setAppIndex(0);
    setClicks(0);
    setToast({message: "Journey reset 🔄", detail: "Back to app 1 • history kept"});
    setTimeout(() => setToast(null), 1600);
  }

  async function clearHistory() {
    if (!supabase || !session) return;
    if (!confirm("Clear all history for your account?")) return;
    const {error} = await supabase.from("click_history").delete().eq("user_id", session.user.id);
    if (!error) { setHistory([]); setSuccessCount(0); setWastedCount(0); }
  }

  const current = APPS[appIndex];
  const progress = ((appIndex + clicks / 2) / APPS.length) * 100;

  if (loading) return <div className="center"><div className="loader"></div></div>;

  if (!session) return (
    <main className="login-shell">
      <div className="orb orb-a"></div><div className="orb orb-b"></div>
      <section className="login-card">
        <div className="brand"><div className="brand-mark">G</div><div><b>Google 33</b><span>Click Journey</span></div></div>
        <div className="hero-icon"><Sparkles size={28}/></div>
        <h1>Two clicks.<br/><span>One fun journey.</span></h1>
        <p className="muted">A private 33-app click experience for exactly two authorized people.</p>
        <form onSubmit={login}>
          <label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="your@email.com" required />
          <label>Password</label>
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="••••••••" required />
          {authError && <div className="error">{authError}</div>}
          <button className="primary" disabled={busy}>{busy ? "Signing in…" : "Enter the journey"} <ArrowRight size={18}/></button>
        </form>
        <div className="secure-note"><ShieldCheck size={16}/> Private access • Supabase Auth + Row Level Security</div>
      </section>
    </main>
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">G</div><div><b>Google 33</b><span>Click Journey</span></div></div>
        <div className="top-actions">
          <button className="ghost" onClick={()=>setShowHistory(true)}><History size={17}/> History <span className="badge">{history.length}</span></button>
          <div className="user"><div className="avatar">{initials(session.user.email)}</div><span>{session.user.email}</span></div>
          <button className="icon-btn" title="Log out" onClick={logout}><LogOut size={18}/></button>
        </div>
      </header>

      <section className="dashboard">
        <div className="welcome">
          <div>
            <p className="eyebrow">YOUR JOURNEY</p>
            <h1>Make every click count.</h1>
            <p>Click each Google app exactly twice. After the second click, the journey automatically moves to the next app.</p>
          </div>
          <div className="stats">
            <div><span>APP</span><strong>{appIndex+1}<small>/{APPS.length}</small></strong></div>
            <div className="success-stat"><span>SUCCESS</span><strong>{successCount}</strong></div>
            <div className="wasted-stat"><span>WASTED</span><strong>{wastedCount}</strong></div>
            <div><span>APP CLICKS</span><strong>{clicks}<small>/2</small></strong></div>
          </div>
        </div>

        <div className="progress"><div style={{width:`${progress}%`}}></div></div>

        <section className="focus-card">
          <div className="app-number">APP {String(appIndex+1).padStart(2,"0")}</div>
          <div className="app-icon">{APP_ICONS[current] || "G"}</div>
          <h2>{current}</h2>
          <p>Click the button <b>2 times</b> to complete this app.</p>
          <div className="dots"><i className={clicks>=1?"on":""}></i><i className={clicks>=2?"on":""}></i></div>
          <div className="button-row">
            <button className="click-button" onClick={handleClick} disabled={busy}>
              <MousePointer2 size={22}/>
              {clicks === 0 ? "Click me" : clicks === 1 ? "One more!" : "Completed ✓"}
            </button>
            <button className="wasted-button" onClick={handleWasted} disabled={busy}>
              <X size={20}/> Wasted
            </button>
          </div>
          <button className="reset-button" onClick={resetJourney} disabled={busy}>
            <RotateCcw size={15}/> Reset journey to beginning
          </button>
          <div className="tiny"><Clock3 size={14}/> Success advances after click 2 • Wasted never advances the app</div>
        </section>

        <section className="app-grid">
          {APPS.map((name,i)=>(
            <button key={name} className={`app-tile ${i===appIndex?"active":i<appIndex?"done":""}`} onClick={()=>{setAppIndex(i);setClicks(0)}}>
              <span>{APP_ICONS[name] || "G"}</span><div><b>{name}</b><small>{i<appIndex?"Completed":i===appIndex?"Current":"Upcoming"}</small></div>
              {i<appIndex && <Check size={15}/>}
            </button>
          ))}
        </section>
      </section>

      {toast && <div className="toast"><div className="toast-check">{toast.message.startsWith("Wasted") ? "!" : toast.message.startsWith("Journey") ? "↻" : "✓"}</div><div><b>{toast.message}</b><span>{toast.detail}</span></div><button onClick={()=>setToast(null)}><X size={15}/></button></div>}

      {showHistory && <div className="modal-backdrop" onClick={()=>setShowHistory(false)}>
        <aside className="history-modal" onClick={e=>e.stopPropagation()}>
          <div className="modal-head"><div><p className="eyebrow">ACTIVITY</p><h2>Click history</h2></div><button className="icon-btn" onClick={()=>setShowHistory(false)}><X/></button></div>
          <div className="history-list">
            {history.length===0 ? <div className="empty"><Database size={30}/><p>No history yet.</p></div> :
              history.map(h=><div className="history-row" key={h.id}>
              <div className={`timeline-dot ${h.event_type === "wasted" ? "wasted-dot" : "success-dot"}`}></div>
              <span className="mini-icon">{APP_ICONS[h.app_name] || "G"}</span>
              <div><b>{h.app_name} <em className={h.event_type === "wasted" ? "event-wasted" : "event-success"}>{h.event_type === "wasted" ? "WASTED" : h.event_type === "app-completed" ? "SUCCESS • APP DONE" : "SUCCESS"}</em></b>
              <small>{new Date(h.created_at).toLocaleString()} • {h.event_type === "wasted" ? "Wasted click" : `Click ${h.click_number}/2`}</small></div>
              {h.event_type === "wasted" ? <X size={16}/> : <Check size={16}/>}
            </div>)}
          </div>
          <button className="danger" onClick={clearHistory}><Trash2 size={17}/> Clear all history</button>
        </aside>
      </div>}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
