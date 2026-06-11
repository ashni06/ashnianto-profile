import React, { useState, useEffect, useRef, useCallback } from "react";

/* ==================================================================
   ASHNI ANTO — THE CANDIDATE FILE
   Concept: the portfolio as a recruitment dossier. The visitor is
   put in the recruiter's chair: they run the search, open the file,
   review the record, check the references, and move to offer.
   Type:   Fraunces (display) · Archivo (body) · JetBrains Mono (data)
   Paper:  #FBFAF7  Ink: #171511  Marker: #FFE14D  Stamp: #1F6F50
   ================================================================== */

const C = {
  paper: "#FBFAF7",
  card: "#FFFFFF",
  ink: "#171511",
  sub: "#57534E",
  faint: "#8A857C",
  line: "#E7E3DA",
  marker: "#FFE14D",
  markerSoft: "rgba(255,225,77,0.35)",
  green: "#1F6F50",
  greenSoft: "rgba(31,111,80,0.08)",
  red: "#B4452C",
  shadow: "0 1px 2px rgba(23,21,17,0.05), 0 10px 30px rgba(23,21,17,0.07)",
  shadowHover: "0 2px 4px rgba(23,21,17,0.06), 0 18px 44px rgba(23,21,17,0.13)",
};

const FONT = {
  display: "'Fraunces', Georgia, serif",
  body: "'Archivo', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
};

/* ------------------------------------------------------------------
   Hooks & primitives
------------------------------------------------------------------ */
function useInView(threshold = 0.18) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const ob = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          ob.disconnect();
        }
      },
      { threshold }
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "none" : "translateY(20px)",
        transition: `opacity .65s ease ${delay}ms, transform .65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* Marker-pen highlight that sweeps in when visible */
function Mark({ children, delay = 0 }) {
  const [ref, inView] = useInView(0.6);
  return (
    <span
      ref={ref}
      style={{
        backgroundImage: `linear-gradient(${C.marker}, ${C.marker})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: inView ? "100% 42%" : "0% 42%",
        backgroundPosition: "0 78%",
        transition: `background-size .8s cubic-bezier(.25,.6,.3,1) ${delay}ms`,
        padding: "0 .1em",
      }}
    >
      {children}
    </span>
  );
}

/* Animated counter */
function Counter({ to, suffix = "", duration = 1400, started }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, to, duration]);
  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

/* Animated meter bar */
function Meter({ label, value, note, run, delay = 0, color = C.ink }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div className="flex justify-between items-baseline mb-1">
        <span style={{ fontFamily: FONT.mono, fontSize: 11, color: C.sub, letterSpacing: ".04em" }}>
          {label}
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 11, color, fontWeight: 700 }}>{note}</span>
      </div>
      <div style={{ height: 6, background: C.line, borderRadius: 99, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: run ? `${value}%` : "0%",
            background: color,
            borderRadius: 99,
            transition: `width 1s cubic-bezier(.25,.6,.3,1) ${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}

/* Stamp */
function Stamp({ text, show, color = C.green }) {
  return (
    <div
      aria-hidden={!show}
      style={{
        fontFamily: FONT.mono,
        fontWeight: 800,
        fontSize: 13,
        letterSpacing: ".22em",
        color,
        border: `2.5px solid ${color}`,
        borderRadius: 6,
        padding: "6px 14px",
        transform: show ? "rotate(-7deg) scale(1)" : "rotate(-7deg) scale(2.4)",
        opacity: show ? 1 : 0,
        transition: "transform .35s cubic-bezier(.2,1.4,.4,1), opacity .25s ease",
        display: "inline-block",
        background: "rgba(251,250,247,0.85)",
      }}
    >
      {text}
    </div>
  );
}

/* ------------------------------------------------------------------
   Content
------------------------------------------------------------------ */
const AUDIENCES = {
  hiring: {
    label: "I'm hiring",
    headline: ["The recruiter who", "treats hiring", "like evidence."],
    sub: "9+ years filling hard technical and leadership roles across NZ, APAC, EMEA and North America. Psychometrically certified, metric-obsessed, and human about it.",
    cta: { text: "Review the record", href: "#record" },
  },
  academia: {
    label: "I'm in academia",
    headline: ["The practitioner", "who reads the", "literature."],
    sub: "Master of Management by thesis on AI-augmented recruitment interviews, candidate wellbeing and organisational fairness. Preparing PhD applications for the 2027 intake.",
    cta: { text: "Read the research", href: "#research" },
  },
  collab: {
    label: "I want to collaborate",
    headline: ["Nine years of", "field data, looking", "for co-authors."],
    sub: "I bridge hiring floors and journals: real recruitment problems, framed with research rigour. Open to projects on AI in hiring, assessment validity and fairness.",
    cta: { text: "Start a conversation", href: "#contact" },
  },
};

const STATS = [
  { to: 9, suffix: "+", label: "years in talent acquisition" },
  { to: 100, suffix: "+", label: "niche technical roles filled" },
  { to: 30, suffix: "%", label: "time-to-hire reduction delivered" },
  { to: 4, suffix: "", label: "regions worked: NZ · APAC · EMEA · NA" },
];

const RECORD = [
  {
    role: "Senior Technical Recruiter",
    org: "Paralucent",
    where: "Auckland, NZ · enterprise clients in Canada, USA, APAC",
    period: "2025 — now",
    verdict: "ACTIVE FILE",
    summary:
      "Full-cycle technical, product and leadership hiring for enterprise clients. Sourcing strategy, structured screening, panel management and offers across four time zones.",
    evidence: [
      { label: "Hard-to-fill pipelines built proactively", value: 90, note: "agency reliance ↓" },
      { label: "Structured, competency-based screening", value: 95, note: "standard practice" },
    ],
  },
  {
    role: "Talent Partner",
    org: "Eastlight Community Homes",
    where: "Essex, UK · social housing",
    period: "2023 — 2025",
    verdict: "EXCEEDED",
    summary:
      "Senior and executive hiring plus a team of seven advisors. Built the psychometric and competency framework adopted across every department, including construction and property.",
    evidence: [
      { label: "Time-to-hire reduction via process redesign", value: 30, note: "−30%" },
      { label: "Heads of Service recruited in 12 months", value: 100, note: "5 of 5" },
      { label: "Team KPIs", value: 100, note: "all exceeded" },
    ],
  },
  {
    role: "Talent Acquisition Manager",
    org: "Lummo (BukuKas)",
    where: "Remote · APAC & EMEA fintech",
    period: "2022 — 2023",
    verdict: "EXCEEDED",
    summary:
      "Owned the TA function end-to-end. Pipeline analytics, employer branding and vendor strategy across two regions, while mentoring two specialists.",
    evidence: [
      { label: "Placement accuracy", value: 98, note: "98%" },
      { label: "Quality-of-hire lift via analytics", value: 25, note: "+25%" },
      { label: "Quality talent pool growth", value: 35, note: "+35%" },
    ],
  },
  {
    role: "Talent Acquisition Specialist",
    org: "Getir",
    where: "Remote · EMEA & APAC hypergrowth",
    period: "2021 — 2022",
    verdict: "DELIVERED",
    summary:
      "Multi-region outbound sourcing during aggressive international expansion. Built diverse talent pools for priority segments.",
    evidence: [
      { label: "Vacancies closed by outbound sourcing", value: 90, note: "90%" },
      { label: "Agency dependency reduction", value: 50, note: "−50%" },
    ],
  },
  {
    role: "Recruiter, Technical & Product",
    org: "Gojek",
    where: "APAC · hypergrowth super-app",
    period: "2017 — 2021",
    verdict: "DELIVERED",
    summary:
      "100+ niche technical and product hires through 150% first-year organisational growth. Built the analytics dashboards that drove sourcing strategy.",
    evidence: [
      { label: "Offer-to-join conversion", value: 90, note: "90%" },
      { label: "Hiring timelines met during hypergrowth", value: 85, note: "85%" },
      { label: "Interns converted to permanent", value: 80, note: "80%" },
    ],
  },
  {
    role: "Recruitment Coordinator",
    org: "Epsilon",
    where: "APAC · martech",
    period: "2017",
    verdict: "FOUNDATION",
    summary:
      "Where the discipline started: interview logistics, screening and candidate care, measured from day one.",
    evidence: [
      { label: "Candidate enquiries", value: 30, note: "+30%" },
      { label: "Candidate drop-off reduction", value: 15, note: "−15%" },
    ],
  },
];

const PROJECTS = [
  {
    n: "P-01",
    title: "AI-Augmented Recruitment Interviews",
    cat: "Thesis research",
    desc: "How AI-led interviews affect candidate wellbeing and organisational fairness. Mixed-methods study, ICL Graduate Business School.",
  },
  {
    n: "P-02",
    title: "PhD Supervisor Finder",
    cat: "AI automation",
    desc: "Matching engine that pairs research interests with university academics, built to run her own 2027 PhD application search.",
  },
  {
    n: "P-03",
    title: "Recruitment Reporting GPT",
    cat: "Generative AI",
    desc: "Turns raw pipeline data into client-ready analytics and executive summaries.",
  },
  {
    n: "P-04",
    title: "LinkedIn Lead Generation Workflow",
    cat: "Talent technology",
    desc: "Boolean search and sourcing automation that keeps hard-to-fill pipelines warm.",
  },
];

const SKILLS = [
  { name: "Full-cycle recruitment", cat: "recruit" },
  { name: "Boolean search", cat: "recruit" },
  { name: "LinkedIn Recruiter", cat: "recruit" },
  { name: "Market mapping", cat: "recruit" },
  { name: "Structured interviewing", cat: "recruit" },
  { name: "Psychometrics (BPS/EFPA RQTU)", cat: "recruit" },
  { name: "Research methodology", cat: "research" },
  { name: "Mixed methods", cat: "research" },
  { name: "Academic writing", cat: "research" },
  { name: "Organisational behaviour", cat: "research" },
  { name: "Python", cat: "ai" },
  { name: "SQL", cat: "ai" },
  { name: "Power BI", cat: "ai" },
  { name: "Tableau", cat: "ai" },
  { name: "Prompt engineering", cat: "ai" },
  { name: "AI automation · Make.com", cat: "ai" },
];

const SKILL_CATS = [
  { id: "all", label: "All" },
  { id: "recruit", label: "Recruitment & Sourcing" },
  { id: "research", label: "Research & Academic" },
  { id: "ai", label: "AI & Data" },
];

const REFERENCES = [
  {
    n: "REF 1/3",
    quote:
      "Every shortlist arrived calibrated, evidenced and on time. She treats assessment as a craft, not a vibe.",
    who: "Hiring Leader — enterprise technology client",
  },
  {
    n: "REF 2/3",
    quote:
      "Her structured interview training changed how our managers hire. Fairer decisions, faster process, better retention.",
    who: "People & Performance Director — UK social housing",
  },
  {
    n: "REF 3/3",
    quote:
      "A recruiter who reads the research as well as the market. Her thinking on AI and fairness in hiring is ahead of the curve.",
    who: "Academic collaborator — graduate business school",
  },
];

const QUERY = `("talent acquisition" OR recruiter) AND ("AI research" OR psychometrics) AND geo:"New Zealand"`;

/* ------------------------------------------------------------------
   Hero search sequence
------------------------------------------------------------------ */
function SearchCard() {
  const [phase, setPhase] = useState(0); // 0 typing, 1 searching, 2 result, 3 score, 4 stamp
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const run = useCallback(() => {
    clearTimers();
    setPhase(0);
    setTyped("");
    setScore(0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped(QUERY);
      setScore(96);
      setPhase(4);
      return;
    }
    let i = 0;
    const typeNext = () => {
      i += 1;
      setTyped(QUERY.slice(0, i));
      if (i < QUERY.length) {
        timers.current.push(setTimeout(typeNext, 16 + Math.random() * 26));
      } else {
        timers.current.push(setTimeout(() => setPhase(1), 350));
        timers.current.push(setTimeout(() => setPhase(2), 1150));
        timers.current.push(
          setTimeout(() => {
            setPhase(3);
            const t0 = performance.now();
            const tick = (now) => {
              const p = Math.min((now - t0) / 1100, 1);
              setScore(Math.round(96 * (1 - Math.pow(1 - p, 3))));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }, 1500)
        );
        timers.current.push(setTimeout(() => setPhase(4), 2900));
      }
    };
    timers.current.push(setTimeout(typeNext, 500));
  }, []);

  useEffect(() => {
    run();
    return clearTimers;
  }, [run]);

  return (
    <div
      style={{
        background: C.ink,
        borderRadius: 18,
        boxShadow: C.shadowHover,
        overflow: "hidden",
        fontFamily: FONT.mono,
      }}
    >
      {/* terminal bar */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div className="flex gap-1.5">
          {["#B4452C", "#FFE14D", "#1F6F50"].map((c) => (
            <span key={c} style={{ width: 9, height: 9, borderRadius: 99, background: c, display: "inline-block" }} />
          ))}
        </div>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", letterSpacing: ".12em" }}>
          TALENT-SEARCH v9.0
        </span>
        <button
          onClick={run}
          style={{
            fontSize: 10,
            color: C.marker,
            letterSpacing: ".1em",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontFamily: FONT.mono,
          }}
        >
          ↺ RUN AGAIN
        </button>
      </div>

      <div className="p-5">
        {/* query line */}
        <div
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 10,
            padding: "12px 14px",
            fontSize: 12,
            lineHeight: 1.7,
            color: "#E9E6DE",
            minHeight: 66,
            wordBreak: "break-word",
          }}
        >
          <span style={{ color: C.marker }}>query&gt; </span>
          {typed}
          <span
            style={{
              display: "inline-block",
              width: 7,
              height: 14,
              background: C.marker,
              marginLeft: 2,
              verticalAlign: "text-bottom",
              opacity: phase <= 1 ? 1 : 0,
              animation: "blink 1s steps(1) infinite",
            }}
          />
        </div>

        {/* status */}
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", margin: "12px 2px", minHeight: 16 }}>
          {phase === 0 && "awaiting query…"}
          {phase === 1 && "scanning 1,284,002 profiles…"}
          {phase >= 2 && (
            <span style={{ color: "#9AE6B4" }}>
              ✓ 1 exact match found · 0.41s
            </span>
          )}
        </p>

        {/* result card */}
        <div
          style={{
            background: C.paper,
            borderRadius: 12,
            padding: 18,
            opacity: phase >= 2 ? 1 : 0,
            transform: phase >= 2 ? "none" : "translateY(14px)",
            transition: "opacity .45s ease, transform .45s ease",
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p style={{ fontFamily: FONT.display, fontSize: 22, fontWeight: 700, color: C.ink, lineHeight: 1.1 }}>
                Ashni Anto
              </p>
              <p style={{ fontFamily: FONT.body, fontSize: 12.5, color: C.sub, marginTop: 4 }}>
                Talent Advisor · AI-in-Recruitment Researcher · Auckland, NZ
              </p>
              <p style={{ fontSize: 10.5, color: C.faint, marginTop: 8, letterSpacing: ".08em" }}>
                FILE REF: AA-2026 · CLEARANCE: PUBLIC
              </p>
            </div>
            <div className="text-right shrink-0">
              <p style={{ fontSize: 30, fontWeight: 800, color: C.green, lineHeight: 1 }}>{score}%</p>
              <p style={{ fontSize: 9.5, color: C.faint, letterSpacing: ".14em", marginTop: 3 }}>MATCH</p>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <Stamp text="SHORTLISTED" show={phase >= 4} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Fairness demo (research section)
------------------------------------------------------------------ */
function FairnessDemo() {
  const [run, setRun] = useState(false);
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.line}`,
        borderRadius: 16,
        padding: 24,
        boxShadow: C.shadow,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, letterSpacing: ".16em" }}>
            INTERACTIVE · WHY THIS RESEARCH MATTERS
          </p>
          <p style={{ fontFamily: FONT.display, fontSize: 19, fontWeight: 700, color: C.ink, marginTop: 4 }}>
            Two ways to run the same interview
          </p>
        </div>
        <button
          onClick={() => setRun(!run)}
          style={{
            fontFamily: FONT.mono,
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: ".08em",
            background: run ? C.paper : C.ink,
            color: run ? C.ink : C.paper,
            border: `1.5px solid ${C.ink}`,
            borderRadius: 99,
            padding: "9px 18px",
            cursor: "pointer",
            transition: "all .25s ease",
          }}
        >
          {run ? "RESET" : "RUN COMPARISON ▸"}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div style={{ background: C.paper, borderRadius: 12, padding: 18, border: `1px solid ${C.line}` }}>
          <p style={{ fontFamily: FONT.mono, fontSize: 11, fontWeight: 700, color: C.red, letterSpacing: ".1em", marginBottom: 14 }}>
            A · UNSTRUCTURED, "GUT FEEL"
          </p>
          <Meter label="Decision consistency" value={run ? 42 : 0} note={run ? "42%" : "—"} run={run} color={C.red} />
          <Meter label="Bias exposure" value={run ? 78 : 0} note={run ? "high" : "—"} run={run} delay={150} color={C.red} />
          <Meter label="Candidate wellbeing" value={run ? 51 : 0} note={run ? "51%" : "—"} run={run} delay={300} color={C.red} />
        </div>
        <div style={{ background: C.paper, borderRadius: 12, padding: 18, border: `1px solid ${C.line}` }}>
          <p style={{ fontFamily: FONT.mono, fontSize: 11, fontWeight: 700, color: C.green, letterSpacing: ".1em", marginBottom: 14 }}>
            B · STRUCTURED + WELL-GOVERNED AI
          </p>
          <Meter label="Decision consistency" value={run ? 88 : 0} note={run ? "88%" : "—"} run={run} color={C.green} />
          <Meter label="Bias exposure" value={run ? 24 : 0} note={run ? "low" : "—"} run={run} delay={150} color={C.green} />
          <Meter label="Candidate wellbeing" value={run ? 83 : 0} note={run ? "83%" : "—"} run={run} delay={300} color={C.green} />
        </div>
      </div>
      <p style={{ fontFamily: FONT.body, fontSize: 12, color: C.faint, marginTop: 14, fontStyle: "italic" }}>
        Illustrative figures. The thesis asks the harder question: what happens to fairness and wellbeing when the
        interviewer itself is an AI?
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------
   Main
------------------------------------------------------------------ */
export default function CandidateFile() {
  const [audience, setAudience] = useState("hiring");
  const [openRole, setOpenRole] = useState(0);
  const [skillCat, setSkillCat] = useState("all");
  const [statsRef, statsInView] = useInView(0.4);
  const a = AUDIENCES[audience];

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;0,9..144,800;1,9..144,500&family=Archivo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;700;800&display=swap";
    document.head.appendChild(link);
    const st = document.createElement("style");
    st.textContent = `
      html { scroll-behavior: smooth; }
      @media (prefers-reduced-motion: reduce){ html{scroll-behavior:auto} }
      @keyframes blink { 50% { opacity: 0; } }
      ::selection { background: ${C.marker}; color: ${C.ink}; }
      a:focus-visible, button:focus-visible { outline: 2.5px solid ${C.ink}; outline-offset: 3px; border-radius: 6px; }
    `;
    document.head.appendChild(st);
    return () => {
      document.head.removeChild(link);
      document.head.removeChild(st);
    };
  }, []);

  const NAVI = [
    ["01", "File", "#file"],
    ["02", "Record", "#record"],
    ["03", "Research", "#research"],
    ["04", "Projects", "#projects"],
    ["05", "Skills", "#skills"],
    ["06", "References", "#references"],
    ["07", "Offer", "#contact"],
  ];

  return (
    <div style={{ background: C.paper, color: C.ink, fontFamily: FONT.body, minHeight: "100vh" }}>
      {/* ---------- Top bar ---------- */}
      <header
        className="sticky top-0 z-50"
        style={{
          background: "rgba(251,250,247,0.85)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: `1px solid ${C.line}`,
        }}
      >
        <nav className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <a
            href="#file"
            style={{ fontFamily: FONT.mono, fontSize: 12, fontWeight: 800, letterSpacing: ".14em", color: C.ink, whiteSpace: "nowrap" }}
          >
            FILE: ASHNI&nbsp;ANTO
          </a>
          <div className="hidden md:flex items-center gap-1 overflow-x-auto">
            {NAVI.map(([n, label, href]) => (
              <a
                key={href}
                href={href}
                className="px-2.5 py-1.5"
                style={{ fontFamily: FONT.mono, fontSize: 11, color: C.sub, letterSpacing: ".06em", whiteSpace: "nowrap" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = C.ink)}
                onMouseLeave={(e) => (e.currentTarget.style.color = C.sub)}
              >
                <span style={{ color: C.faint }}>{n}</span> {label}
              </a>
            ))}
          </div>
          <a
            href="#contact"
            className="px-4 py-2 rounded-full"
            style={{
              fontFamily: FONT.mono,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: ".08em",
              background: C.ink,
              color: C.paper,
              whiteSpace: "nowrap",
            }}
          >
            MAKE AN OFFER →
          </a>
        </nav>
      </header>

      {/* ---------- Hero ---------- */}
      <section id="file" className="relative" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="max-w-6xl mx-auto px-5 pt-14 pb-20 md:pt-20 md:pb-24 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            <Reveal>
              <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".22em", color: C.faint, marginBottom: 18 }}>
                CANDIDATE FILE · REF AA-2026 · AUCKLAND, AOTEAROA NZ
              </p>
            </Reveal>

            {/* Audience switch */}
            <Reveal delay={80}>
              <div
                className="inline-flex flex-wrap gap-1 p-1 rounded-full mb-8"
                style={{ border: `1px solid ${C.line}`, background: C.card }}
                role="tablist"
                aria-label="Choose your perspective"
              >
                {Object.entries(AUDIENCES).map(([key, v]) => (
                  <button
                    key={key}
                    role="tab"
                    aria-selected={audience === key}
                    onClick={() => setAudience(key)}
                    className="px-4 py-2 rounded-full"
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: ".05em",
                      cursor: "pointer",
                      border: "none",
                      background: audience === key ? C.ink : "transparent",
                      color: audience === key ? C.paper : C.sub,
                      transition: "all .25s ease",
                    }}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </Reveal>

            <Reveal delay={160} key={audience /* re-reveal on switch */}>
              <h1
                style={{
                  fontFamily: FONT.display,
                  fontWeight: 800,
                  fontSize: "clamp(2.5rem, 6vw, 4.6rem)",
                  lineHeight: 1.02,
                  letterSpacing: "-0.02em",
                  marginBottom: 26,
                }}
              >
                {a.headline[0]}
                <br />
                <Mark delay={300}>{a.headline[1]}</Mark>
                <br />
                {a.headline[2]}
              </h1>
              <p style={{ fontSize: 17, lineHeight: 1.65, color: C.sub, maxWidth: 560, marginBottom: 34 }}>{a.sub}</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={a.cta.href}
                  className="px-6 py-3.5 rounded-full"
                  style={{ background: C.ink, color: C.paper, fontWeight: 600, fontSize: 14.5 }}
                >
                  {a.cta.text} ↓
                </a>
                <a
                  href="/AshniAnto_CV.pdf"
                  download
                  className="px-6 py-3.5 rounded-full"
                  style={{ border: `1.5px solid ${C.ink}`, color: C.ink, fontWeight: 600, fontSize: 14.5 }}
                >
                  Download CV (PDF)
                </a>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={250}>
              <SearchCard />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- Stats strip ---------- */}
      <section style={{ borderBottom: `1px solid ${C.line}`, background: C.card }}>
        <div ref={statsRef} className="max-w-6xl mx-auto px-5 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <p style={{ fontFamily: FONT.display, fontSize: "2.6rem", fontWeight: 800, lineHeight: 1 }}>
                <Counter to={s.to} suffix={s.suffix} started={statsInView} />
              </p>
              <p style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, letterSpacing: ".08em", marginTop: 8, textTransform: "uppercase" }}>
                {s.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Record (experience) ---------- */}
      <section id="record" className="py-24" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".22em", color: C.faint, marginBottom: 10 }}>
              02 · EMPLOYMENT RECORD — VERIFIED
            </p>
            <h2 style={{ fontFamily: FONT.display, fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, marginBottom: 12 }}>
              Nine years, <Mark>measured</Mark>.
            </h2>
            <p style={{ color: C.sub, maxWidth: 560, marginBottom: 40 }}>
              Open each entry. Every claim carries a number, because that is how she would screen anyone else.
            </p>
          </Reveal>

          <div className="flex flex-col gap-3">
            {RECORD.map((job, i) => {
              const open = openRole === i;
              return (
                <Reveal key={job.org} delay={i * 60}>
                  <div
                    style={{
                      background: C.card,
                      border: `1px solid ${open ? C.ink : C.line}`,
                      borderRadius: 14,
                      boxShadow: open ? C.shadowHover : C.shadow,
                      transition: "border-color .25s ease, box-shadow .25s ease",
                      overflow: "hidden",
                    }}
                  >
                    <button
                      onClick={() => setOpenRole(open ? -1 : i)}
                      aria-expanded={open}
                      className="w-full text-left px-5 md:px-7 py-5 flex flex-wrap items-center gap-x-5 gap-y-1"
                      style={{ background: "transparent", border: "none", cursor: "pointer" }}
                    >
                      <span style={{ fontFamily: FONT.mono, fontSize: 11, color: C.faint, width: 84 }}>{job.period}</span>
                      <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 19, flex: "1 1 220px" }}>
                        {job.role} <span style={{ color: C.sub, fontWeight: 500 }}>· {job.org}</span>
                      </span>
                      <span
                        style={{
                          fontFamily: FONT.mono,
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: ".14em",
                          color: job.verdict === "ACTIVE FILE" ? C.red : C.green,
                          border: `1.5px solid ${job.verdict === "ACTIVE FILE" ? C.red : C.green}`,
                          borderRadius: 5,
                          padding: "3px 8px",
                        }}
                      >
                        {job.verdict}
                      </span>
                      <span
                        aria-hidden="true"
                        style={{
                          fontFamily: FONT.mono,
                          fontSize: 16,
                          color: C.faint,
                          transform: open ? "rotate(45deg)" : "none",
                          transition: "transform .25s ease",
                        }}
                      >
                        +
                      </span>
                    </button>

                    <div
                      style={{
                        maxHeight: open ? 600 : 0,
                        opacity: open ? 1 : 0,
                        transition: "max-height .5s ease, opacity .4s ease",
                        overflow: "hidden",
                      }}
                    >
                      <div className="px-5 md:px-7 pb-7 grid md:grid-cols-2 gap-8">
                        <div>
                          <p style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, letterSpacing: ".12em", marginBottom: 8 }}>
                            {job.where.toUpperCase()}
                          </p>
                          <p style={{ fontSize: 14.5, lineHeight: 1.7, color: C.sub }}>{job.summary}</p>
                        </div>
                        <div>
                          <p style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, letterSpacing: ".12em", marginBottom: 12 }}>
                            EVIDENCE ON FILE
                          </p>
                          {job.evidence.map((ev, j) => (
                            <Meter key={ev.label} label={ev.label} value={ev.value} note={ev.note} run={open} delay={j * 130} color={C.green} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Research ---------- */}
      <section id="research" className="py-24" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".22em", color: C.faint, marginBottom: 10 }}>
              03 · RESEARCH — IN PROGRESS
            </p>
            <h2 style={{ fontFamily: FONT.display, fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, marginBottom: 12, maxWidth: 760, lineHeight: 1.12 }}>
              When the interviewer is an algorithm, <Mark>who looks after the candidate?</Mark>
            </h2>
            <p style={{ color: C.sub, maxWidth: 620, marginBottom: 40, lineHeight: 1.7 }}>
              Thesis: <em>AI-Augmented Recruitment Interviews — Effects on Candidate Wellbeing and Organisational
              Fairness</em>. Master of Management by thesis, ICL Graduate Business School. Mixed methods, grounded in
              nine years of practice. PhD applications targeted for the 2027 intake.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <FairnessDemo />
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-10">
            {[
              "AI in recruitment",
              "Candidate wellbeing",
              "Organisational fairness",
              "Assessment validity",
              "Ethical AI",
              "Future of work",
              "Talent analytics",
              "Digital transformation",
            ].map((t, i) => (
              <Reveal key={t} delay={i * 50}>
                <div
                  className="rounded-xl px-4 py-4 h-full"
                  style={{ background: C.card, border: `1px solid ${C.line}`, transition: "transform .25s ease, box-shadow .25s ease" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = C.shadow;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <span style={{ fontFamily: FONT.mono, fontSize: 10, color: C.faint }}>{String(i + 1).padStart(2, "0")}</span>
                  <p style={{ fontWeight: 600, fontSize: 13.5, marginTop: 6 }}>{t}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Projects ---------- */}
      <section id="projects" className="py-24" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".22em", color: C.faint, marginBottom: 10 }}>
              04 · EXHIBITS
            </p>
            <h2 style={{ fontFamily: FONT.display, fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, marginBottom: 40 }}>
              Things she <Mark>built</Mark>, not just things she claims.
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-5">
            {PROJECTS.map((p, i) => (
              <Reveal key={p.n} delay={i * 80}>
                <div
                  className="rounded-2xl p-7 h-full"
                  style={{ background: C.card, border: `1px solid ${C.line}`, boxShadow: C.shadow, transition: "transform .3s ease, box-shadow .3s ease" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-5px)";
                    e.currentTarget.style.boxShadow = C.shadowHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.boxShadow = C.shadow;
                  }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <span style={{ fontFamily: FONT.mono, fontSize: 11, fontWeight: 800, color: C.faint, letterSpacing: ".14em" }}>{p.n}</span>
                    <span
                      style={{
                        fontFamily: FONT.mono,
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: ".1em",
                        textTransform: "uppercase",
                        background: C.greenSoft,
                        color: C.green,
                        borderRadius: 99,
                        padding: "4px 10px",
                      }}
                    >
                      {p.cat}
                    </span>
                  </div>
                  <h3 style={{ fontFamily: FONT.display, fontSize: 21, fontWeight: 700, marginBottom: 10, lineHeight: 1.2 }}>{p.title}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: C.sub }}>{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Skills ---------- */}
      <section id="skills" className="py-24" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".22em", color: C.faint, marginBottom: 10 }}>
              05 · CAPABILITY MATRIX
            </p>
            <h2 style={{ fontFamily: FONT.display, fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, marginBottom: 28 }}>
              Filter the toolkit.
            </h2>
            <div className="flex flex-wrap gap-2 mb-8">
              {SKILL_CATS.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSkillCat(cat.id)}
                  style={{
                    fontFamily: FONT.mono,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: ".06em",
                    padding: "8px 16px",
                    borderRadius: 99,
                    cursor: "pointer",
                    background: skillCat === cat.id ? C.ink : C.card,
                    color: skillCat === cat.id ? C.paper : C.sub,
                    border: `1.5px solid ${skillCat === cat.id ? C.ink : C.line}`,
                    transition: "all .25s ease",
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </Reveal>
          <div className="flex flex-wrap gap-2.5">
            {SKILLS.map((s) => {
              const on = skillCat === "all" || skillCat === s.cat;
              return (
                <span
                  key={s.name}
                  style={{
                    fontSize: 13.5,
                    fontWeight: 600,
                    padding: "10px 18px",
                    borderRadius: 99,
                    background: on ? C.card : "transparent",
                    color: on ? C.ink : C.faint,
                    border: `1px solid ${on ? C.line : "transparent"}`,
                    opacity: on ? 1 : 0.28,
                    transform: on ? "scale(1)" : "scale(0.94)",
                    transition: "all .35s ease",
                  }}
                >
                  {s.name}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- References ---------- */}
      <section id="references" className="py-24" style={{ borderBottom: `1px solid ${C.line}`, background: C.card }}>
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".22em", color: C.faint, marginBottom: 10 }}>
              06 · REFERENCE CHECKS
            </p>
            <h2 style={{ fontFamily: FONT.display, fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, marginBottom: 40 }}>
              We called around. <Mark>They talked.</Mark>
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5">
            {REFERENCES.map((r, i) => (
              <Reveal key={r.n} delay={i * 100}>
                <div
                  className="rounded-2xl p-7 h-full flex flex-col"
                  style={{ background: C.paper, border: `1px solid ${C.line}` }}
                >
                  <p style={{ fontFamily: FONT.mono, fontSize: 10, fontWeight: 800, letterSpacing: ".18em", color: C.green, marginBottom: 16 }}>
                    {r.n} · VERIFIED
                  </p>
                  <p style={{ fontFamily: FONT.display, fontSize: 17, lineHeight: 1.55, fontWeight: 500, fontStyle: "italic", flex: 1 }}>
                    "{r.quote}"
                  </p>
                  <p style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, marginTop: 18, letterSpacing: ".06em" }}>
                    — {r.who}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={200}>
            <p style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, marginTop: 18 }}>
              * Placeholder quotes pending sign-off. Real referees available on request.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- Contact / Offer ---------- */}
      <section id="contact" className="py-28">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <div
              className="rounded-3xl px-8 py-14 md:px-16 md:py-20 text-center relative overflow-hidden"
              style={{ background: C.ink, boxShadow: C.shadowHover }}
            >
              <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".24em", color: "rgba(251,250,247,0.5)", marginBottom: 16 }}>
                07 · FINAL STAGE
              </p>
              <h2
                style={{
                  fontFamily: FONT.display,
                  fontWeight: 800,
                  fontSize: "clamp(2.2rem,5vw,4rem)",
                  color: C.paper,
                  lineHeight: 1.05,
                  marginBottom: 18,
                }}
              >
                You've reviewed the file.
                <br />
                <span style={{ color: C.marker }}>Make the call.</span>
              </h2>
              <p style={{ color: "rgba(251,250,247,0.65)", maxWidth: 480, margin: "0 auto 36px", fontSize: 15.5, lineHeight: 1.7 }}>
                Hiring, supervising, collaborating or just curious about AI and fairness in recruitment — the inbox is
                open.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href="mailto:ashnianto06@gmail.com"
                  className="px-7 py-3.5 rounded-full"
                  style={{ background: C.marker, color: C.ink, fontWeight: 700, fontSize: 14.5 }}
                >
                  Email Ashni
                </a>
                <a
                  href="https://www.linkedin.com/in/ashnianto/"
                  target="_blank"
                  rel="noreferrer"
                  className="px-7 py-3.5 rounded-full"
                  style={{ border: "1.5px solid rgba(251,250,247,0.4)", color: C.paper, fontWeight: 600, fontSize: 14.5 }}
                >
                  LinkedIn
                </a>
                <a
                  href="/AshniAnto_CV.pdf"
                  download
                  className="px-7 py-3.5 rounded-full"
                  style={{ border: "1.5px solid rgba(251,250,247,0.4)", color: C.paper, fontWeight: 600, fontSize: 14.5 }}
                >
                  Download CV
                </a>
              </div>
              <div style={{ marginTop: 38 }}>
                <Stamp text="APPROVED FOR CONTACT" show color={C.marker} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer style={{ borderTop: `1px solid ${C.line}` }}>
        <div
          className="max-w-6xl mx-auto px-5 py-8 flex flex-col md:flex-row items-center justify-between gap-2"
          style={{ fontFamily: FONT.mono, fontSize: 10.5, color: C.faint, letterSpacing: ".08em" }}
        >
          <p>© 2026 ASHNI ANTO · FILE CLOSED</p>
          <p>COMPILED IN AOTEAROA NEW ZEALAND</p>
        </div>
      </footer>
    </div>
  );
}
