import { useState, useEffect, useRef, useCallback } from "react";

// ─── Utility: clamp ───────────────────────────────────────────────────────────
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ─── Star field data ──────────────────────────────────────────────────────────
const STARS = Array.from({ length: 220 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  r: Math.random() * 2.2 + 0.3,
  opacity: Math.random() * 0.8 + 0.2,
  dur: Math.random() * 4 + 2,
  delay: Math.random() * 5,
}));

const SHOOTING_STARS = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  top: Math.random() * 60,
  dur: Math.random() * 3 + 2,
  delay: Math.random() * 12,
  width: Math.random() * 120 + 80,
}));

// ─── Global Styles injected once ─────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:ital,wght@0,300;0,400;0,600;1,300&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: #00010d; font-family: 'Exo 2', sans-serif; color: #e0f0ff; overflow-x: hidden; cursor: none; }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #00010d; }
  ::-webkit-scrollbar-thumb { background: #0ff6; border-radius: 3px; }

  .orbitron { font-family: 'Orbitron', sans-serif; }

  /* Cursor */
  .cursor { position: fixed; pointer-events: none; z-index: 9999; mix-blend-mode: screen; transition: transform .1s; }
  .cursor-dot { width: 10px; height: 10px; background: #0ff; border-radius: 50%; box-shadow: 0 0 12px #0ff, 0 0 24px #0ff8; }
  .cursor-ring { width: 40px; height: 40px; border: 1.5px solid #0ff6; border-radius: 50%; margin: -15px 0 0 -15px; transition: all .15s ease; box-shadow: 0 0 10px #0ff4; }

  /* Star twinkle */
  @keyframes twinkle { 0%,100%{opacity:.2;transform:scale(1)} 50%{opacity:1;transform:scale(1.4)} }
  .star { animation: twinkle var(--dur) ease-in-out var(--delay) infinite; }

  /* Shooting star */
  @keyframes shoot {
    0%   { transform: translateX(-160px) translateY(0) rotate(-20deg); opacity: 0; }
    10%  { opacity: 1; }
    80%  { opacity: .6; }
    100% { transform: translateX(110vw) translateY(40px) rotate(-20deg); opacity: 0; }
  }
  .shooting { animation: shoot var(--dur) linear var(--delay) infinite; }

  /* Float */
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
  .float { animation: float 6s ease-in-out infinite; }
  .float2 { animation: float 8s ease-in-out 1s infinite; }
  .float3 { animation: float 7s ease-in-out 2s infinite; }

  /* Orbit */
  @keyframes orbit { from{transform:rotate(0deg) translateX(var(--r)) rotate(0deg)} to{transform:rotate(360deg) translateX(var(--r)) rotate(-360deg)} }
  .orbit { animation: orbit var(--dur,8s) linear infinite; }

  /* Pulse glow */
  @keyframes pulseGlow { 0%,100%{box-shadow:0 0 12px #0ff4,0 0 28px #0ff2} 50%{box-shadow:0 0 28px #0ff,0 0 60px #0ff6,0 0 100px #0ff2} }
  .pulse-glow { animation: pulseGlow 2.5s ease-in-out infinite; }

  /* Neon text flicker */
  @keyframes neonFlicker { 0%,19%,21%,23%,25%,54%,56%,100%{text-shadow:0 0 8px #0ff,0 0 20px #0ff,0 0 40px #0ff,0 0 80px #0ff} 20%,24%,55%{text-shadow:none} }
  .neon-flicker { animation: neonFlicker 6s ease-in-out infinite; }

  /* Rotate */
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes spinR { from{transform:rotate(0deg)} to{transform:rotate(-360deg)} }
  .spin-slow { animation: spin 30s linear infinite; }
  .spin-slow2 { animation: spin 20s linear infinite; }
  .spin-r { animation: spinR 25s linear infinite; }

  /* Nebula drift */
  @keyframes nebulaDrift { 0%,100%{transform:scale(1) rotate(0deg);opacity:.4} 50%{transform:scale(1.08) rotate(8deg);opacity:.6} }
  .nebula { animation: nebulaDrift 18s ease-in-out infinite; }

  /* Comet */
  @keyframes comet { 0%{transform:translate(-100px,-100px) rotate(45deg);opacity:0} 10%{opacity:1} 90%{opacity:.5} 100%{transform:translate(120vw,80vh) rotate(45deg);opacity:0} }
  .comet { animation: comet var(--dur,14s) linear var(--delay,0s) infinite; }

  /* Button shine sweep */
  @keyframes shineSweep { 0%{left:-80%} 100%{left:120%} }

  /* Glassmorphism base */
  .glass {
    background: rgba(0,20,60,.35);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(0,255,255,.15);
    border-radius: 20px;
  }

  /* Section fade-in */
  @keyframes fadeInUp { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
  .fade-in { animation: fadeInUp .9s ease forwards; }

  /* Card 3D tilt handled inline */
  .service-card { transition: transform .3s ease, box-shadow .3s ease; transform-style: preserve-3d; }
  .service-card:hover { box-shadow: 0 0 40px #0ff5, 0 0 80px #0ff2; }

  /* Nav link underline */
  .nav-link::after { content:''; display:block; height:1px; background:#0ff; transform:scaleX(0); transition:transform .3s; }
  .nav-link:hover::after { transform:scaleX(1); }

  /* Scrollbar inside sections */
  .hide-scroll::-webkit-scrollbar { display:none; }

  /* Meteor shower */
  @keyframes meteor { 0%{transform:translate(0,0) rotate(215deg);opacity:1} 70%{opacity:1} 100%{transform:translate(-500px,500px) rotate(215deg);opacity:0} }
  .meteor { animation: meteor var(--dur,3s) linear var(--delay,0s) infinite; }

  @keyframes ringPulse { 0%,100%{transform:scale(1);opacity:.6} 50%{transform:scale(1.5);opacity:0} }
  .ring-pulse { animation: ringPulse 2s ease-out infinite; }

  @keyframes hologram { 0%,100%{opacity:.8;filter:hue-rotate(0deg)} 50%{opacity:1;filter:hue-rotate(40deg)} }
  .hologram { animation: hologram 4s ease-in-out infinite; }
`;

// ─── Sub-components ───────────────────────────────────────────────────────────

function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  useEffect(() => {
    const move = (e) => {
      if (dotRef.current) { dotRef.current.style.left = e.clientX + "px"; dotRef.current.style.top = e.clientY + "px"; }
      if (ringRef.current) { ringRef.current.style.left = e.clientX + "px"; ringRef.current.style.top = e.clientY + "px"; }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return (
    <>
      <div ref={dotRef} className="cursor" style={{ position: "fixed", zIndex: 9999, pointerEvents: "none" }}>
        <div className="cursor-dot" />
      </div>
      <div ref={ringRef} className="cursor cursor-ring" style={{ position: "fixed", zIndex: 9998, pointerEvents: "none" }} />
    </>
  );
}

function StarField() {
  return (
    <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }} preserveAspectRatio="none">
      {STARS.map(s => (
        <circle key={s.id} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="white"
          className="star"
          style={{ "--dur": `${s.dur}s`, "--delay": `${s.delay}s`, opacity: s.opacity }} />
      ))}
    </svg>
  );
}

function ShootingStars() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1, overflow: "hidden" }}>
      {SHOOTING_STARS.map(s => (
        <div key={s.id} className="shooting"
          style={{
            position: "absolute",
            top: `${s.top}%`,
            left: 0,
            "--dur": `${s.dur}s`,
            "--delay": `${s.delay}s`,
            width: `${s.width}px`,
            height: "2px",
            background: "linear-gradient(90deg,transparent,#0ff,white)",
            borderRadius: "2px",
            boxShadow: "0 0 8px #0ff",
          }} />
      ))}
    </div>
  );
}

function Nebula({ style }) {
  return (
    <div className="nebula" style={{ position: "absolute", borderRadius: "50%", filter: "blur(60px)", pointerEvents: "none", ...style }} />
  );
}

function Planet({ size = 120, color = "#1a6aff", glowColor = "#4af", style, children, className = "" }) {
  return (
    <div className={`float ${className}`} style={{ position: "relative", width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, ${color}cc, ${color}44, #000c)`, boxShadow: `0 0 ${size * .4}px ${glowColor}66, inset 0 0 ${size * .2}px #0008`, flexShrink: 0, ...style }}>
      {children}
    </div>
  );
}

function Satellite({ size = 22, style }) {
  return (
    <div style={{ position: "absolute", width: size, height: size * .4, ...style }}>
      <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#0ff,#08f)", borderRadius: 3, boxShadow: "0 0 8px #0ff" }} />
      <div style={{ position: "absolute", top: "20%", left: -size * .6, width: size * .55, height: "60%", background: "linear-gradient(90deg,#0ff2,#0ff8)", borderRadius: 2, border: "1px solid #0ff4" }} />
      <div style={{ position: "absolute", top: "20%", right: -size * .6, width: size * .55, height: "60%", background: "linear-gradient(90deg,#0ff8,#0ff2)", borderRadius: 2, border: "1px solid #0ff4" }} />
    </div>
  );
}

function GlowButton({ children, onClick, style }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: "relative", overflow: "hidden",
        padding: "16px 44px", borderRadius: 50, border: "1.5px solid #0ff",
        background: hov ? "rgba(0,255,255,.18)" : "rgba(0,255,255,.08)",
        color: "#0ff", fontFamily: "'Orbitron',sans-serif", fontSize: 14, fontWeight: 700,
        letterSpacing: 3, cursor: "none", transition: "all .3s",
        boxShadow: hov ? "0 0 30px #0ff8,0 0 60px #0ff4" : "0 0 10px #0ff4",
        textTransform: "uppercase", ...style,
      }}>
      {hov && <div style={{ position: "absolute", top: 0, left: 0, width: "60%", height: "100%", background: "linear-gradient(90deg,transparent,rgba(0,255,255,.25),transparent)", animation: "shineSweep .7s linear forwards" }} />}
      {children}
    </button>
  );
}

function SectionTitle({ children, sub }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 60 }}>
      <h2 className="orbitron" style={{ fontSize: "clamp(28px,4vw,52px)", fontWeight: 900, background: "linear-gradient(135deg,#0ff,#a0f,#0ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", textShadow: "none", marginBottom: 12, letterSpacing: 4 }}>{children}</h2>
      {sub && <p style={{ color: "#8be", fontSize: 16, letterSpacing: 2, fontStyle: "italic" }}>{sub}</p>}
      <div style={{ margin: "16px auto 0", width: 80, height: 2, background: "linear-gradient(90deg,transparent,#0ff,transparent)" }} />
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
function Nav({ activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const links = ["About", "Services", "Vision", "Portfolio", "Team", "Contact"];
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
      padding: "16px 40px", display: "flex", alignItems: "center", justifyContent: "space-between",
      background: scrolled ? "rgba(0,5,30,.85)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      transition: "all .4s", borderBottom: scrolled ? "1px solid #0ff2" : "none",
    }}>
      <div className="orbitron" style={{ fontSize: 22, fontWeight: 900, color: "#0ff", textShadow: "0 0 20px #0ff", letterSpacing: 3 }}>
        &lt;&gt;CodiX
      </div>
      <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
        {links.map(l => (
          <a key={l} href={`#${l.toLowerCase()}`} className="nav-link"
            style={{ color: activeSection === l.toLowerCase() ? "#0ff" : "#8be", textDecoration: "none", fontSize: 13, letterSpacing: 2, fontFamily: "'Orbitron',sans-serif", fontWeight: 600, cursor: "none", transition: "color .3s" }}>
            {l}
          </a>
        ))}
      </div>
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  const handleMouse = useCallback((e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setMouse({ x: (e.clientX - rect.left - rect.width / 2) / rect.width, y: (e.clientY - rect.top - rect.height / 2) / rect.height });
  }, []);

  return (
    <section ref={ref} id="hero" onMouseMove={handleMouse}
      style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", zIndex: 2 }}>

      {/* Nebulae */}
      <Nebula style={{ top: "10%", left: "-10%", width: 600, height: 600, background: "radial-gradient(circle,#0a2aff44,transparent 70%)" }} />
      <Nebula style={{ top: "20%", right: "-5%", width: 500, height: 500, background: "radial-gradient(circle,#8800ff33,transparent 70%)" }} />
      <Nebula style={{ bottom: "5%", left: "20%", width: 700, height: 400, background: "radial-gradient(ellipse,#0066ff22,transparent 70%)" }} />

      {/* Main planet */}
      <div className="float2 spin-r" style={{
        position: "absolute", width: 420, height: 420, borderRadius: "50%",
        background: "radial-gradient(circle at 40% 35%,#1a4fff,#0a1a88,#000518)",
        boxShadow: "0 0 80px #1a4fff88,0 0 160px #1a4fff44,inset 0 0 60px #0008",
        top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        zIndex: 1, opacity: .55,
      }}>
        <div style={{ position: "absolute", inset: 10, borderRadius: "50%", border: "1px solid #4af2", opacity: .5 }} />
        <div style={{ position: "absolute", inset: 30, borderRadius: "50%", border: "1px solid #0ff1" }} />
      </div>

      {/* Ring around planet */}
      <div className="spin-slow" style={{
        position: "absolute", width: 540, height: 160, top: "50%", left: "50%",
        transform: "translate(-50%,-50%) rotateX(75deg)",
        borderRadius: "50%", border: "2px solid #0ff3",
        boxShadow: "0 0 20px #0ff3", zIndex: 1, opacity: .6,
      }} />

      {/* Parallax satellites */}
      <div style={{ position: "absolute", top: "20%", left: "15%", transform: `translate(${mouse.x * -30}px,${mouse.y * -20}px)`, transition: "transform .2s ease", zIndex: 3 }}>
        <Satellite size={30} style={{ position: "relative" }} />
        <div className="ring-pulse" style={{ position: "absolute", inset: -20, borderRadius: "50%", border: "1px solid #0ff4" }} />
      </div>
      <div style={{ position: "absolute", bottom: "25%", right: "12%", transform: `translate(${mouse.x * 25}px,${mouse.y * 30}px)`, transition: "transform .2s ease", zIndex: 3 }}>
        <Satellite size={20} style={{ position: "relative" }} />
      </div>
      <div style={{ position: "absolute", top: "30%", right: "20%", transform: `translate(${mouse.x * -40}px,${mouse.y * 20}px)`, transition: "transform .2s ease", zIndex: 3 }}>
        <Planet size={55} color="#ff4400" glowColor="#f84" />
      </div>
      <div style={{ position: "absolute", bottom: "30%", left: "18%", transform: `translate(${mouse.x * 35}px,${mouse.y * -25}px)`, transition: "transform .2s ease", zIndex: 3 }}>
        <Planet size={38} color="#aa00ff" glowColor="#a0f" />
      </div>

      {/* Hero text */}
      <div style={{ position: "relative", zIndex: 5, textAlign: "center", padding: "0 20px" }}>
        <div className="orbitron fade-in" style={{ fontSize: "clamp(60px,12vw,130px)", fontWeight: 900, lineHeight: 1, letterSpacing: 8, background: "linear-gradient(180deg,#fff 0%,#0ff 50%,#0af 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: "drop-shadow(0 0 30px #0ff8)" }}>
          CodiX
        </div>
        <div className="orbitron fade-in" style={{ fontSize: "clamp(14px,2.5vw,22px)", color: "#8cf", letterSpacing: 8, marginTop: 12, fontWeight: 400, textShadow: "0 0 20px #0ff8", animationDelay: ".2s" }}>
          CODING OUT OF THE WORLD
        </div>
        <div className="fade-in" style={{ marginTop: 16, fontSize: 15, color: "#689", letterSpacing: 2, fontStyle: "italic", animationDelay: ".4s" }}>
          Where innovation transcends the atmosphere
        </div>
        <div className="fade-in" style={{ marginTop: 40, display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap", animationDelay: ".6s" }}>
          <GlowButton onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}>
            🚀 Enter the Space
          </GlowButton>
          <GlowButton style={{ borderColor: "#a0f", color: "#a0f", boxShadow: "0 0 10px #a0f4" }}
            onClick={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}>
            Explore Services
          </GlowButton>
        </div>
      </div>

      {/* Scroll hint */}
      <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", zIndex: 5, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: .6 }}>
        <div style={{ color: "#8be", fontSize: 11, letterSpacing: 3, fontFamily: "Orbitron" }}>SCROLL</div>
        <div style={{ width: 1, height: 40, background: "linear-gradient(#0ff,transparent)", animation: "float 1.5s ease-in-out infinite" }} />
      </div>
    </section>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────
const ABOUT_ITEMS = [
  { icon: "🌐", label: "Web Solutions", desc: "Hyper-modern web platforms built for the next decade" },
  { icon: "📱", label: "Mobile Apps", desc: "Native & cross-platform apps that feel native to the future" },
  { icon: "🤖", label: "AI Systems", desc: "Neural architectures and intelligent automation pipelines" },
  { icon: "☁️", label: "SaaS Products", desc: "Scalable cloud-native software serving millions" },
  { icon: "⚡", label: "Automation", desc: "End-to-end workflow automation that never sleeps" },
];

function AboutCard({ item, i }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      className={`glass float${i % 3 === 0 ? "" : i % 3 === 1 ? "2" : "3"}`}
      style={{
        padding: "28px 24px", textAlign: "center", flex: "1 1 160px", transition: "all .3s",
        border: hov ? "1px solid #0ff8" : "1px solid #0ff2",
        boxShadow: hov ? "0 0 30px #0ff4,0 0 60px #0ff1" : "0 4px 24px #0002",
        transform: hov ? "scale(1.07)" : "scale(1)",
      }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>{item.icon}</div>
      <div className="orbitron" style={{ color: "#0ff", fontSize: 13, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>{item.label}</div>
      <div style={{ color: "#8be", fontSize: 13, lineHeight: 1.6 }}>{item.desc}</div>
    </div>
  );
}

function About() {
  return (
    <section id="about" style={{ position: "relative", padding: "120px 5% 100px", zIndex: 2 }}>
      <Nebula style={{ top: "-10%", right: "-5%", width: 500, height: 500, background: "radial-gradient(circle,#0044ff33,transparent 70%)" }} />
      <SectionTitle sub="Who are we?">About CodiX</SectionTitle>
      <div style={{ maxWidth: 800, margin: "0 auto 60px", textAlign: "center" }}>
        <p style={{ fontSize: 17, lineHeight: 1.9, color: "#a0c4e8" }}>
          CodiX is a next-generation software powerhouse operating at the edge of what's possible. We architect <span style={{ color: "#0ff" }}>futuristic web experiences</span>, intelligent mobile applications, AI-driven systems, and cloud-scale SaaS platforms — all engineered to propel our clients into the future.
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.9, color: "#a0c4e8", marginTop: 20 }}>
          Founded by explorers, built by engineers, and driven by an obsession with <span style={{ color: "#a0f" }}>innovation beyond Earth's limits</span>, CodiX doesn't just build software — we launch missions.
        </p>
      </div>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center", maxWidth: 1000, margin: "0 auto" }}>
        {ABOUT_ITEMS.map((item, i) => <AboutCard key={i} item={item} i={i} />)}
      </div>
    </section>
  );
}

// ─── Services ─────────────────────────────────────────────────────────────────
const SERVICES = [
  { icon: "🖥️", title: "Web Development", desc: "Blazing-fast, SEO-optimized, beautifully engineered websites and web applications.", color: "#0ff", glow: "#0ff" },
  { icon: "📲", title: "Mobile Apps", desc: "iOS & Android experiences that set new standards for interaction and performance.", color: "#4af", glow: "#4af" },
  { icon: "🧠", title: "AI Systems", desc: "LLM integrations, computer vision, predictive analytics, and custom AI architectures.", color: "#a0f", glow: "#a0f" },
  { icon: "🎨", title: "UI/UX Design", desc: "Human-centred interfaces that are as beautiful as they are intuitive.", color: "#f0a", glow: "#f0a" },
  { icon: "☁️", title: "Cloud Solutions", desc: "Scalable cloud infrastructure, DevOps pipelines, and serverless architectures.", color: "#0af", glow: "#0af" },
];

function ServiceCard({ svc }) {
  const [hov, setHov] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  const onMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width - .5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - .5) * -20;
    setTilt({ x, y });
  };

  return (
    <div ref={ref} className="service-card glass"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => { setHov(false); setTilt({ x: 0, y: 0 }); }}
      onMouseMove={onMove}
      style={{
        flex: "1 1 200px", maxWidth: 240, padding: "40px 24px 32px", textAlign: "center",
        transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) ${hov ? "scale(1.06)" : "scale(1)"}`,
        border: hov ? `1px solid ${svc.glow}88` : "1px solid #0ff2",
        boxShadow: hov ? `0 0 40px ${svc.glow}44,0 0 80px ${svc.glow}11` : "none",
        position: "relative", overflow: "hidden", cursor: "none",
      }}>
      {/* Satellite orbiting the card */}
      {hov && (
        <div style={{ position: "absolute", inset: -30, pointerEvents: "none" }}>
          <div className="orbit" style={{ "--r": "calc(50% + 20px)", "--dur": "3s", position: "absolute", top: "50%", left: "50%", transformOrigin: "0 0" }}>
            <div style={{ width: 8, height: 8, background: svc.color, borderRadius: "50%", boxShadow: `0 0 10px ${svc.color}`, transform: "translate(-4px,-4px)" }} />
          </div>
        </div>
      )}
      <div style={{ fontSize: 48, marginBottom: 16 }}>{svc.icon}</div>
      <div className="orbitron" style={{ color: svc.color, fontSize: 14, fontWeight: 700, letterSpacing: 2, marginBottom: 14, textShadow: `0 0 10px ${svc.glow}` }}>{svc.title}</div>
      <div style={{ color: "#8be", fontSize: 13, lineHeight: 1.7 }}>{svc.desc}</div>
      {hov && <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${svc.color},transparent)` }} />}
    </div>
  );
}

function Services() {
  return (
    <section id="services" style={{ position: "relative", padding: "100px 5%", zIndex: 2 }}>
      <Nebula style={{ bottom: 0, left: "-10%", width: 600, height: 600, background: "radial-gradient(circle,#880055 22,transparent 70%)" }} />
      <SectionTitle sub="What we launch">Our Services</SectionTitle>
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center", maxWidth: 1200, margin: "0 auto" }}>
        {SERVICES.map((s, i) => <ServiceCard key={i} svc={s} />)}
      </div>
    </section>
  );
}

// ─── Vision ───────────────────────────────────────────────────────────────────
function Vision() {
  return (
    <section id="vision" style={{ position: "relative", padding: "100px 5%", zIndex: 2, overflow: "hidden" }}>
      <Nebula style={{ top: "10%", left: "30%", width: 700, height: 500, background: "radial-gradient(ellipse,#0055ff22,transparent 70%)" }} />

      {/* Hologram planet */}
      <div className="hologram" style={{ position: "absolute", right: "5%", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
        <div className="spin-slow" style={{ width: 280, height: 280, borderRadius: "50%", border: "2px solid #0ff4", boxShadow: "0 0 40px #0ff3, inset 0 0 40px #0ff2", background: "radial-gradient(circle at 40% 40%,#0a3a88,#000518)", opacity: .7 }}>
          {[60, 90, 120, 150, 180].map((d, i) => (
            <div key={i} style={{ position: "absolute", top: "50%", left: "50%", transform: `translate(-50%,-50%)`, width: d + "%", height: d + "%", borderRadius: "50%", border: "1px solid #0ff2", marginLeft: "-" + d / 2 + "%" }} />
          ))}
        </div>
        <div className="spin-r" style={{ position: "absolute", top: "50%", left: "50%", width: 340, height: 100, transform: "translate(-50%,-50%) rotateX(75deg)", borderRadius: "50%", border: "1.5px solid #0ff5", boxShadow: "0 0 20px #0ff4" }} />
      </div>

      <SectionTitle sub="Our north star">Future Vision</SectionTitle>
      <div style={{ maxWidth: 620 }}>
        <p style={{ fontSize: 17, lineHeight: 1.9, color: "#a0c4e8", marginBottom: 24 }}>
          CodiX envisions a world where every human on Earth — and beyond — has access to transformative software experiences. We are building the digital infrastructure of tomorrow, powering industries from healthcare to space exploration.
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.9, color: "#a0c4e8", marginBottom: 32 }}>
          By 2030, CodiX aims to have delivered <span style={{ color: "#0ff" }}>1,000+ digital missions</span> across 60+ countries, with AI systems serving 100 million users — establishing CodiX as the defining technology company of the interplanetary age.
        </p>
        <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
          {[["1000+", "Projects Launched"], ["60+", "Countries Reached"], ["99.9%", "Uptime Guarantee"], ["∞", "Innovation"]].map(([num, label]) => (
            <div key={label} className="glass" style={{ padding: "20px 28px", textAlign: "center", flex: "1 1 100px" }}>
              <div className="orbitron" style={{ fontSize: 28, fontWeight: 900, color: "#0ff", textShadow: "0 0 20px #0ff" }}>{num}</div>
              <div style={{ color: "#8be", fontSize: 12, letterSpacing: 2, marginTop: 6 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Portfolio ────────────────────────────────────────────────────────────────
const PROJECTS = [
  { name: "NexusAI", desc: "Enterprise AI decision engine powering Fortune 500 analytics", tag: "AI / ML", color: "#a0f", emoji: "🧠" },
  { name: "OrbitPay", desc: "Decentralised payment gateway for the global gig economy", tag: "FinTech", color: "#0ff", emoji: "💳" },
  { name: "HelixHealth", desc: "Real-time patient monitoring with predictive diagnostics", tag: "HealthTech", color: "#4af", emoji: "🏥" },
  { name: "StarMap CMS", desc: "Headless CMS managing 200M+ content pieces monthly", tag: "SaaS", color: "#0af", emoji: "🗺️" },
  { name: "VoidStream", desc: "Low-latency global video CDN with adaptive quality", tag: "Media", color: "#f0a", emoji: "📡" },
  { name: "ArcadeOS", desc: "Cloud-native gaming platform serving 5M concurrent users", tag: "Gaming", color: "#fa0", emoji: "🎮" },
];

function ProjectCard({ proj }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      className={`glass float${Math.random() > .5 ? "2" : "3"}`}
      style={{
        flex: "1 1 260px", maxWidth: 340, padding: "32px 28px", position: "relative", overflow: "hidden", cursor: "none",
        transition: "all .35s", border: hov ? `1px solid ${proj.color}88` : "1px solid #0ff2",
        boxShadow: hov ? `0 0 40px ${proj.color}44` : "none",
        transform: hov ? "translateY(-8px)" : "translateY(0)",
      }}>
      {hov && (
        <>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 60% 30%,${proj.color}11,transparent 70%)`, pointerEvents: "none" }} />
          {/* Shooting star effect */}
          <div style={{ position: "absolute", top: "20%", left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${proj.color},transparent)`, animation: "shineSweep .8s linear infinite" }} />
        </>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
        <div style={{ fontSize: 32 }}>{proj.emoji}</div>
        <div>
          <div className="orbitron" style={{ color: proj.color, fontSize: 16, fontWeight: 700, textShadow: hov ? `0 0 10px ${proj.color}` : "none" }}>{proj.name}</div>
          <div style={{ fontSize: 11, color: "#8be", letterSpacing: 2, marginTop: 2 }}>{proj.tag}</div>
        </div>
      </div>
      <p style={{ color: "#a0c4e8", fontSize: 14, lineHeight: 1.7 }}>{proj.desc}</p>
      {hov && (
        <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
          <span style={{ fontSize: 11, color: proj.color, border: `1px solid ${proj.color}66`, padding: "4px 12px", borderRadius: 20, letterSpacing: 1 }}>VIEW MISSION</span>
        </div>
      )}
    </div>
  );
}

function Portfolio() {
  return (
    <section id="portfolio" style={{ position: "relative", padding: "100px 5%", zIndex: 2 }}>
      <Nebula style={{ top: "30%", right: "5%", width: 450, height: 450, background: "radial-gradient(circle,#ff440022,transparent 70%)" }} />
      <SectionTitle sub="Missions accomplished">Portfolio</SectionTitle>
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center", maxWidth: 1100, margin: "0 auto" }}>
        {PROJECTS.map((p, i) => <ProjectCard key={i} proj={p} />)}
      </div>
    </section>
  );
}

// ─── Team ─────────────────────────────────────────────────────────────────────
const TEAM = [
  { name: "Marwan Khaled", role: "CEO & Co-Founder", initials: "Eng", color: "#0ff" },
  { name: "Abdelrahman Ahmed", role: "Lead Engineer", initials: "Eng", color: "#f0a" },
  { name: "Mohamed Ahmed", role: "Backend Developer", initials: "Eng", color: "rgba(0, 255, 55, 0.66)" },
  { name: "Hady Ashraf", role: "Frontend Developer", initials: "Eng", color: "rgb(255, 255, 0)" },


];

function TeamCard({ member }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ flex: "1 1 180px", maxWidth: 220, textAlign: "center", cursor: "none" }}>
      <div style={{ position: "relative", width: 130, height: 130, margin: "0 auto 20px", transition: "transform .3s", transform: hov ? "scale(1.08)" : "scale(1)" }}>
        {/* Astronaut helmet */}
        <div style={{
          width: 130, height: 130, borderRadius: "50%",
          background: `radial-gradient(circle at 35% 30%,${member.color}33,${member.color}11,#000c)`,
          border: `2px solid ${member.color}88`, boxShadow: hov ? `0 0 30px ${member.color}88,0 0 60px ${member.color}44` : `0 0 15px ${member.color}44`,
          display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden",
        }}>
          <div className="orbitron" style={{ fontSize: 32, fontWeight: 900, color: member.color, textShadow: `0 0 20px ${member.color}` }}>{member.initials}</div>
          {/* Visor reflection */}
          <div style={{ position: "absolute", top: 12, left: 18, width: 40, height: 22, borderRadius: "50%", background: "rgba(255,255,255,.06)", transform: "rotate(-20deg)" }} />
        </div>
        {/* Orbiting dot */}
        <div className="orbit" style={{ "--r": "70px", "--dur": "4s", position: "absolute", top: "50%", left: "50%", transformOrigin: "0 0" }}>
          <div style={{ width: 10, height: 10, background: member.color, borderRadius: "50%", boxShadow: `0 0 12px ${member.color}`, transform: "translate(-5px,-5px)" }} />
        </div>
      </div>
      <div className="orbitron" style={{ color: member.color, fontSize: 14, fontWeight: 700, letterSpacing: 2 }}>{member.name}</div>
      <div style={{ color: "#8be", fontSize: 12, letterSpacing: 1, marginTop: 6, fontStyle: "italic" }}>{member.role}</div>
    </div>
  );
}

function Team() {
  return (
    <section id="team" style={{ position: "relative", padding: "100px 5%", zIndex: 2 }}>
      <SectionTitle sub="The crew">Meet the Astronauts</SectionTitle>
      <div style={{ display: "flex", gap: 40, flexWrap: "wrap", justifyContent: "center", maxWidth: 900, margin: "0 auto" }}>
        {TEAM.map((m, i) => <TeamCard key={i} member={m} />)}
      </div>
    </section>
  );
}

// ─── Contact ──────────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({ name: "", email: "", msg: "" });
  const [sent, setSent] = useState(false);

  const inputStyle = { width: "100%", padding: "14px 18px", background: "rgba(0,20,60,.5)", border: "1px solid #0ff4", borderRadius: 10, color: "#e0f0ff", fontSize: 14, outline: "none", fontFamily: "'Exo 2',sans-serif", marginBottom: 16, transition: "border .3s" };

  return (
    <section id="contact" style={{ position: "relative", padding: "100px 5% 140px", zIndex: 2 }}>
      <Nebula style={{ bottom: "10%", left: "10%", width: 400, height: 400, background: "radial-gradient(circle,#0055ff22,transparent 70%)" }} />
      <SectionTitle sub="Transmit a signal">Contact CodiX</SectionTitle>

      <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", gap: 40, flexWrap: "wrap", justifyContent: "center" }}>
        {/* Info cards */}
        <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 20 }}>
          {[
            { icon: "☎️", label: "Frequency", val: "+201016784274" },
            { icon: "🌍", label: "Base Station", val: "Earth, Milky Way Galaxy" },
            { icon: "⏰", label: "Mission Hours", val: "24/7 — We never land" },
          ].map(({ icon, label, val }) => (
            <div key={label} className="glass float" style={{ padding: "18px 22px", display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ fontSize: 24 }}>{icon}</div>
              <div>
                <div className="orbitron" style={{ color: "#0ff", fontSize: 11, letterSpacing: 2 }}>{label}</div>
                <div style={{ color: "#a0c4e8", fontSize: 14, marginTop: 4 }}>{val}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="glass" style={{ flex: "1 1 340px", padding: "40px 36px", maxWidth: 480 }}>
          {sent ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 56 }}>🚀</div>
              <div className="orbitron" style={{ color: "#0ff", fontSize: 20, marginTop: 16, textShadow: "0 0 20px #0ff" }}>Message Launched!</div>
              <p style={{ color: "#8be", marginTop: 12 }}>Our crew will respond within 24 Earth hours.</p>
            </div>
          ) : (
            <>
              <div className="orbitron" style={{ color: "#0ff", fontSize: 16, fontWeight: 700, marginBottom: 24, letterSpacing: 2 }}>Send a Transmission</div>
              <input style={inputStyle} placeholder="Your Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} onFocus={e => e.target.style.borderColor = "#0ff"} onBlur={e => e.target.style.borderColor = "#0ff4"} />
              <input style={inputStyle} placeholder="your@email.space" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} onFocus={e => e.target.style.borderColor = "#0ff"} onBlur={e => e.target.style.borderColor = "#0ff4"} />
              <textarea style={{ ...inputStyle, minHeight: 120, resize: "vertical" }} placeholder="Your mission briefing..." value={form.msg} onChange={e => setForm(p => ({ ...p, msg: e.target.value }))} onFocus={e => e.target.style.borderColor = "#0ff"} onBlur={e => e.target.style.borderColor = "#0ff4"} />
              <GlowButton onClick={() => form.name && form.email && setSent(true)} style={{ width: "100%", justifyContent: "center", display: "block" }}>
                🛸 Launch Message
              </GlowButton>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const socials = [
    { 
      name: "Instagram", 
      url: "https://www.instagram.com/codix.tech/?hl=ar", 
      icon: "📸",
      color: "#f0a"
    },
    { 
      name: "Facebook", 
      url: "https://business.facebook.com/latest/home?asset_id=734451599741471", 
      icon: "👥",
      color: "#4af"
    },
    { 
      name: "WhatsApp", 
      url: "https://wa.me/201016784274", 
      icon: "💬",
      color: "#0f8"
    },
    { 
      name: "LinkedIn", 
      url: "https://linkedin.com", 
      icon: "💼",
      color: "#0ff"
    },
  ];

  return (
    <footer style={{ 
      position: "relative", 
      zIndex: 2, 
      textAlign: "center", 
      padding: "60px 20px 40px",
      background: "linear-gradient(0deg, #000518 0%, transparent 100%)",
      borderTop: "1px solid #0ff2" 
    }}>
      {/* Nebula bg */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "radial-gradient(ellipse at 50% 100%, #0a1a8822, transparent 70%)"
      }} />

      {/* Logo */}
      <div className="orbitron neon-flicker" style={{ 
        fontSize: 36, fontWeight: 900, color: "#0ff", 
        textShadow: "0 0 20px #0ff, 0 0 40px #0ff4", 
        marginBottom: 8, letterSpacing: 6
      }}>
        &lt;&gt;CodiX
      </div>

      <div className="orbitron" style={{ 
        color: "#8be", fontSize: 12, letterSpacing: 4, marginBottom: 40,
        fontStyle: "italic"
      }}>
        CODING OUT OF THE WORLD
      </div>

      {/* Divider */}
      <div style={{ 
        width: 200, height: 1, margin: "0 auto 40px",
        background: "linear-gradient(90deg, transparent, #0ff, transparent)" 
      }} />

      {/* Social Links */}
      <div style={{ display: "flex", gap: 24, justifyContent: "center", flexWrap: "wrap", marginBottom: 40 }}>
        {socials.map(s => (
          <a key={s.name} href={s.url} target="_blank" rel="noreferrer"
            style={{ textDecoration: "none" }}>
            <div className="glass" style={{
              padding: "14px 28px",
              display: "flex", alignItems: "center", gap: 10,
              border: `1px solid ${s.color}44`,
              borderRadius: 50,
              transition: "all .3s",
              cursor: "none",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = `0 0 20px ${s.color}88, 0 0 40px ${s.color}44`;
              e.currentTarget.style.border = `1px solid ${s.color}`;
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.border = `1px solid ${s.color}44`;
              e.currentTarget.style.transform = "translateY(0)";
            }}>
              <span style={{ fontSize: 18 }}>{s.icon}</span>
              <span className="orbitron" style={{ 
                color: s.color, fontSize: 12, fontWeight: 700, letterSpacing: 2,
                textShadow: `0 0 10px ${s.color}`
              }}>
                {s.name}
              </span>
            </div>
          </a>
        ))}
      </div>

      {/* Bottom bar */}
      <div style={{ 
        display: "flex", gap: 20, justifyContent: "center", 
        flexWrap: "wrap", alignItems: "center"
      }}>
        <div style={{ color: "#456", fontSize: 12, letterSpacing: 2 }}>
          © 2026 CodiX — All Rights Reserved
        </div>
        <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#0ff4" }} />
        <div style={{ color: "#456", fontSize: 12, letterSpacing: 2 }}>
          Made with 🚀 beyond Earth
        </div>
      </div>
    </footer>
  );
}

// ─── Particle cursor trail ────────────────────────────────────────────────────
function ParticleTrail() {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const mouse = useRef({ x: 0, y: 0 });
  const raf = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const onMove = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY };
      for (let i = 0; i < 3; i++) {
        particles.current.push({
          x: e.clientX + (Math.random() - .5) * 8,
          y: e.clientY + (Math.random() - .5) * 8,
          vx: (Math.random() - .5) * 1.5,
          vy: (Math.random() - .5) * 1.5 - 1,
          life: 1,
          r: Math.random() * 3 + 1,
          hue: Math.random() > .5 ? 185 : 270,
        });
      }
    };
    window.addEventListener("mousemove", onMove);
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.current = particles.current.filter(p => p.life > 0);
      particles.current.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.025;
        ctx.beginPath();
     const radius = Math.max(0.01, p.r * p.life);
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);      
    ctx.fillStyle = `hsla(${p.hue},100%,70%,${p.life * .8})`;
        ctx.shadowBlur = 10; ctx.shadowColor = `hsl(${p.hue},100%,70%)`;
        ctx.fill();
      });
      raf.current = requestAnimationFrame(loop);
    };
    loop();
    return () => { window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf.current); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9990 }} />;
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const sections = ["hero", "about", "services", "vision", "portfolio", "team", "contact"];
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); });
    }, { threshold: .4 });
    sections.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <div style={{ background: "radial-gradient(ellipse at 20% 30%,#02063a 0%,#00010d 60%,#0a002a 100%)", minHeight: "100vh", position: "relative" }}>
      <style>{STYLE}</style>
      <StarField />
      <ShootingStars />
      <ParticleTrail />
      <Cursor />
      <Nav activeSection={activeSection} />
      <Hero />
      <About />
      <Services />
      <Vision />
      <Portfolio />
      <Team />
      <Contact />
      <Footer />
    </div>
  );
}
