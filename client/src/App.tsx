import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapViewer } from "@hatch/space-sdk/map";
import { NcertPdfPage, findHighlightPage, type PdfHighlight } from "./ncert-pdf";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { BUCKETS, CHAPTER_INDEX, FREQUENCY, LECTURES, LIVE_TESTS, NCERT_BOOKS, OFFICIAL_LINKS, PYQ_BANK, STR, SYLLABUS, chapterFileIndex, chapterIndexFor, ncertPdfUrl, pdfPageForPrinted, printedForPdfPage, topicCount, type ChapterSection, type Lang, type Pyq, type Subject } from "./data";
import heroImg from "./assets/hero-peak.webp";
import mapFallback from "./assets/india-colleges-map.png";
import {
  FIREBASE_CONFIG, FIREBASE_NAMESPACE, firebaseCounts, firebasePing, firebasePush,
  firebaseSyncCatalog, type FirebaseStatus,
} from "./firebase";

const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Resource = State["resources"][number];
type Question = State["questions"][number];
type College = State["colleges"][number];
type Page = "home" | "features" | "reader" | "syllabus" | "resources" | "lectures" | "mocks" | "live" | "colleges" | "college" | "community" | "about" | "team" | "contact" | "terms" | "privacy" | "login" | "signup" | "dashboard" | "admin";
type Theme = "light" | "dark" | "midnight";

interface Ctx {
  data: State; go: (p: Page, param?: string) => void; lang: Lang;
  toast: (msg: string) => void; signedIn: boolean;
  toggleSaved: (id: number) => void; toggleShortlist: (id: number) => void;
  preview: (r: Resource) => void;
  firebase: { status: FirebaseStatus; detail: string; refresh: () => void };
}

/* ---------- small building blocks ---------- */

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Shikhar Prep logo">
      <circle cx="34" cy="13" r="6" fill="#F5A623" className="sun-rise" />
      <path d="M4 40 L19 14 L27 27 L32 19 L44 40 Z" fill="#1E2A5E" />
      <path d="M19 14 L23.5 21.5 L19 24 L14.5 21.5 Z" fill="#FAF8F3" />
      <path className="peak-draw" d="M8 40 C16 34, 20 30, 24 24 C27 19, 30 16, 34 13" fill="none" stroke="#F5A623" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 5" />
    </svg>
  );
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add("in"); obs.disconnect(); } }), { threshold: 0.12 });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <Reveal className="mx-auto mb-8 max-w-2xl text-center">
      <p className="mb-2 text-sm font-bold tracking-wide text-[#C77F0A] uppercase">{kicker}</p>
      <h2 className="text-3xl font-bold text-balance md:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-[var(--dim)]">{sub}</p>}
    </Reveal>
  );
}

const Icon = ({ d, label }: { d: string; label?: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={!label}>
    <path d={d} />
  </svg>
);
const ICONS = {
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5l-2 5-5 2 2-5z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  chart: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8",
  atom: "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M12 21c5 0 9-2 9-4.5S17 12 12 12 3 14 3 16.5 7 21 12 21z M12 3c-2.5 4.3-2.5 13.7 0 18 M5 6c4.5 2.6 9.5 9.4 14 12 M19 6C14.5 8.6 9.5 15.4 5 18",
  flask: "M9 3h6 M10 3v6L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3 M7.5 15h9",
  leaf: "M5 19C5 10 12 4 20 4c0 8-6 15-15 15z M5 19c3-6 7-9 11-11",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",
  pin: "M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8 M10.3 21a2 2 0 0 0 3.4 0",
  heart: "M12 20.5C7 16.5 3.5 13.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 3.7-3.5 6.9-8.5 10.9z",
  play: "M6 4l14 8-14 8z",
  check: "M4 12.5l5 5L20 6.5",
  flag: "M5 21V4 M5 4h13l-2.5 4L18 12H5",
  mail: "M3 6h18v12H3z M3 7l9 6 9-6",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
  sigma: "M18 4H7l6 8-6 8h11",
};

function SubjectIcon({ subject }: { subject: string }) {
  const d = subject === "Physics" ? ICONS.atom : subject === "Chemistry" ? ICONS.flask : subject === "Maths" ? ICONS.sigma : ICONS.leaf;
  return <Icon d={d} />;
}

const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ---------- resources ---------- */

function ResourceCard({ r, ctx }: { r: Resource; ctx: Ctx }) {
  return (
    <article className="card flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)]"><SubjectIcon subject={r.subject} /></span>
        <button type="button" aria-label={r.saved ? `Unsave ${r.title}` : `Save ${r.title}`} aria-pressed={r.saved}
          onClick={() => ctx.toggleSaved(r.id)}
          className={`flex h-9 w-9 items-center justify-center rounded-full border ${r.saved ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)] text-[var(--dim)]"}`}>
          <Icon d={ICONS.heart} />
        </button>
      </div>
      <h3 className="text-lg leading-snug font-semibold">{r.title}</h3>
      <p className="text-sm text-[var(--dim)]">{r.description}</p>
      <div className="mt-auto flex flex-wrap gap-1.5">
        <span className="chip">{r.subject}</span><span className="chip">{r.type}</span>
        <span className="chip">{r.year}</span><span className="chip">{r.difficulty}</span>
        {r.pages > 0 && <span className="chip">{r.pages} pages</span>}{r.subject === "Maths" && <span className="chip">JEE Main / Advanced</span>}
      </div>
      <p className="text-xs font-semibold tracking-wide text-[#C77F0A] uppercase">{r.preview.includes("ncert.nic.in") ? STR[ctx.lang].sourceLabel : r.preview.includes("mcc.nic.in") ? "Official MCC source" : r.preview.includes("jeeadv.ac.in") ? "Official JEE Advanced source" : r.preview.includes("nta.nic.in") ? "Official NTA source" : "Official source"}</p>
      <button type="button" className="btn-ghost w-full" onClick={() => ctx.preview(r)} aria-label={`Preview ${r.title}`}>Preview</button>
    </article>
  );
}

function ResourceLibrary({ ctx, compact = false }: { ctx: Ctx; compact?: boolean }) {
  const [q, setQ] = useState(""); const [type, setType] = useState("All");
  const [subject, setSubject] = useState("All"); const [year, setYear] = useState("All");
  const [diff, setDiff] = useState("All");
  const types = useMemo(() => ["All", ...new Set(ctx.data.resources.map((r) => r.type))], [ctx.data]);
  const years = useMemo(() => ["All", ...new Set(ctx.data.resources.map((r) => r.year))].sort().reverse(), [ctx.data]);
  const filtered = ctx.data.resources.filter((r) =>
    (type === "All" || r.type === type) && (subject === "All" || r.subject === subject) &&
    (year === "All" || r.year === year) && (diff === "All" || r.difficulty === diff) &&
    (r.title + r.chapter + r.subject).toLowerCase().includes(q.toLowerCase()));
  const shown = compact ? filtered.slice(0, 6) : filtered;
  const sel = "input !w-auto flex-1 min-w-[7.5rem]";
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2" role="search">
        <label className="sr-only" htmlFor={compact ? "res-q-home" : "res-q"}>Search resources</label>
        <input id={compact ? "res-q-home" : "res-q"} className="input min-w-[12rem] flex-[2]" placeholder="Search title, chapter, subject…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr-only" htmlFor={compact ? "res-type-home" : "res-type"}>Filter by type</label>
        <select id={compact ? "res-type-home" : "res-type"} className={sel} value={type} onChange={(e) => setType(e.target.value)}>{types.map((t) => <option key={t}>{t}</option>)}</select>
        <label className="sr-only" htmlFor={compact ? "res-sub-home" : "res-sub"}>Filter by subject</label>
        <select id={compact ? "res-sub-home" : "res-sub"} className={sel} value={subject} onChange={(e) => setSubject(e.target.value)}>{["All", "Physics", "Chemistry", "Biology", "Maths"].map((t) => <option key={t}>{t}</option>)}</select>
        <label className="sr-only" htmlFor={compact ? "res-year-home" : "res-year"}>Filter by year</label>
        <select id={compact ? "res-year-home" : "res-year"} className={sel} value={year} onChange={(e) => setYear(e.target.value)}>{years.map((t) => <option key={t}>{t}</option>)}</select>
        <label className="sr-only" htmlFor={compact ? "res-diff-home" : "res-diff"}>Filter by difficulty</label>
        <select id={compact ? "res-diff-home" : "res-diff"} className={sel} value={diff} onChange={(e) => setDiff(e.target.value)}>{["All", "Easy", "Medium", "Hard"].map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      {shown.length === 0
        ? <p className="card p-8 text-center text-[var(--dim)]">No resources match those filters yet. Try widening them.</p>
        : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((r) => <ResourceCard key={r.id} r={r} ctx={ctx} />)}</div>}
    </div>
  );
}

/* ---------- mock engine ---------- */

function MockEngine({ ctx, title, questions }: { ctx: Ctx; title: string; questions: Question[] }) {
  const totalSecs = questions.length * 60;
  const [started, setStarted] = useState(false);
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [left, setLeft] = useState(totalSecs);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<null | { score: number; correct: number; wrong: number; skipped: number; accuracy: number; used: number; weak: string }>(null);
  const savedRef = useRef(false);
  const saveAttempt = useMutation({ mutationFn: (a: Parameters<typeof api.saveAttempt>[0]) => api.saveAttempt(a), onError: () => {} });

  useEffect(() => {
    if (!started || result) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [started, result]);
  useEffect(() => { if (started && left === 0 && !result) finish(); });

  const q = questions[cur];
  function finish() {
    let correct = 0, wrong = 0; const weakSet = new Set<string>();
    questions.forEach((qq, i) => {
      const a = answers[i];
      if (a === undefined) weakSet.add(`${qq.subject} · ${qq.topic || qq.chapter}`);
      else if (a === qq.answerIndex) correct++;
      else { wrong++; weakSet.add(`${qq.subject} · ${qq.topic || qq.chapter}`); }
    });
    const skipped = questions.length - correct - wrong;
    const attempted = correct + wrong;
    const res = {
      score: correct * 4 - wrong, correct, wrong, skipped,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
      used: totalSecs - left, weak: [...weakSet].slice(0, 4).join("; ") || "None — clean sweep!",
    };
    setResult(res); setConfirming(false);
    if (!savedRef.current) {
      savedRef.current = true;
      saveAttempt.mutate({ title, score: res.score, maxScore: questions.length * 4, correct, wrong, skipped, accuracy: res.accuracy, secondsUsed: res.used, weakAreas: res.weak });
      // Anonymous score summary mirrored to Firebase (no name or email).
      void firebasePush("mockAttempts", {
        title, score: res.score, maxScore: questions.length * 4, correct, wrong, skipped,
        accuracy: res.accuracy, secondsUsed: res.used, weakAreas: res.weak,
        createdAt: new Date().toISOString(),
      });
    }
  }
  function restart() {
    setStarted(false); setCur(0); setAnswers({}); setMarked(new Set()); setLeft(totalSecs); setResult(null); savedRef.current = false;
  }

  if (!started && !result) {
    return (
      <div className="card mx-auto max-w-xl p-6 text-center md:p-8">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)]"><Icon d={ICONS.clock} /></span>
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="mt-2 text-[var(--dim)]">{questions.length} previous-year questions, transcribed from published papers · {Math.round(totalSecs / 60)} minutes · +4 for correct, −1 for wrong.</p>
        <button type="button" className="btn-primary mt-5" onClick={() => setStarted(true)}>Start timed mock</button>
      </div>
    );
  }
  if (result) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="card p-6 md:p-8" role="status" aria-label="Mock result">
          <p className="text-sm font-bold tracking-wide text-[#C77F0A] uppercase">Result card</p>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[["Score", `${result.score} / ${questions.length * 4}`], ["Accuracy", `${result.accuracy}%`], ["Time used", fmtTime(result.used)], ["Correct · Wrong · Skipped", `${result.correct} · ${result.wrong} · ${result.skipped}`]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-[var(--surface2)] p-4 text-center">
                <p className="font-display text-2xl font-bold">{v}</p><p className="mt-1 text-xs text-[var(--dim)]">{k}</p>
              </div>
            ))}
          </div>
          <p className="mt-5"><span className="font-semibold">Weak areas to revise:</span> <span className="text-[var(--dim)]">{result.weak}</span></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={restart}>Retake mock</button>
            <button type="button" className="btn-ghost" onClick={() => ctx.go("dashboard")}>View dashboard</button>
            <button type="button" className="btn-ghost" onClick={() => ctx.go("resources")}>Revise weak areas</button>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <h3 className="text-xl font-bold">Review with explanations</h3>
          {questions.map((qq, i) => {
            const a = answers[i]; const ok = a === qq.answerIndex;
            return (
              <article key={qq.id} className="card p-5">
                <p className="text-sm font-semibold text-[var(--dim)]">Q{i + 1} · {qq.subject} · {qq.chapter}</p>
                <p className="mt-1 font-medium">{qq.prompt}</p>
                <p className="mt-2 text-sm" style={{ color: a === undefined ? "var(--dim)" : ok ? "var(--good)" : "var(--bad)" }}>
                  {a === undefined ? "Skipped." : ok ? "Correct." : `You chose “${qq.options[a] ?? ""}”.`} Correct answer: “{qq.options[qq.answerIndex] ?? ""}”.
                </p>
                <p className="mt-1 text-sm text-[var(--dim)]">{qq.explanation}</p>
              </article>
            );
          })}
        </div>
      </div>
    );
  }
  if (!q) return null;
  const answeredCount = Object.keys(answers).length;
  return (
    <div className="card mx-auto max-w-4xl p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display font-semibold">{title}</p>
        <p className={`flex items-center gap-2 rounded-full px-4 py-1.5 font-mono font-bold ${left < 60 ? "bg-red-100 text-red-700" : "bg-[var(--indigo-soft)] text-[var(--indigo)]"}`} role="timer" aria-label={`Time remaining ${fmtTime(left)}`}>
          <Icon d={ICONS.clock} /> {fmtTime(left)}
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" aria-hidden="true">
        <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
      </div>
      <p className="mt-5 text-sm font-semibold text-[var(--dim)]">Question {cur + 1} of {questions.length} · {q.subject} · {q.chapter} · {q.difficulty}</p>
      <h3 className="mt-2 text-xl leading-relaxed font-semibold">{q.prompt}</h3>
      <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Answer options">
        {q.options.map((opt, i) => {
          const sel = answers[cur] === i;
          return (
            <button key={i} type="button" role="radio" aria-checked={sel}
              onClick={() => setAnswers((a) => ({ ...a, [cur]: i }))}
              className={`rounded-2xl border-2 p-4 text-left font-medium transition ${sel ? "border-[var(--accent)] bg-[var(--indigo-soft)]" : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
              <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface2)] font-display text-sm font-bold">{"ABCD"[i]}</span>{opt}
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" disabled={cur === 0} onClick={() => setCur(cur - 1)}>Previous</button>
        <button type="button" className="btn-ghost" aria-pressed={marked.has(cur)}
          onClick={() => setMarked((m) => { const n = new Set(m); if (n.has(cur)) n.delete(cur); else n.add(cur); return n; })}>
          <Icon d={ICONS.flag} /> {marked.has(cur) ? "Marked for review" : "Mark for review"}
        </button>
        {answers[cur] !== undefined && (
          <button type="button" className="btn-ghost" onClick={() => setAnswers((a) => { const n = { ...a }; delete n[cur]; return n; })}>Clear answer</button>
        )}
        <span className="flex-1" />
        {cur < questions.length - 1
          ? <button type="button" className="btn-primary" onClick={() => setCur(cur + 1)}>Save &amp; next</button>
          : <button type="button" className="btn-primary" onClick={() => setConfirming(true)}>Submit mock</button>}
      </div>
      <div className="mt-7 border-t border-[var(--border)] pt-5">
        <p className="mb-3 text-sm font-semibold">Question palette <span className="font-normal text-[var(--dim)]">— answered {answeredCount}, marked {marked.size}, left {questions.length - answeredCount}</span></p>
        <div className="flex flex-wrap gap-2">
          {questions.map((_, i) => (
            <button key={i} type="button" aria-label={`Go to question ${i + 1}${answers[i] !== undefined ? ", answered" : ""}${marked.has(i) ? ", marked for review" : ""}`}
              onClick={() => setCur(i)}
              className={`h-10 w-10 rounded-xl font-display text-sm font-bold ${i === cur ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface)]" : ""} ${marked.has(i) ? "bg-purple-500 text-white" : answers[i] !== undefined ? "bg-[var(--good)] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
              {i + 1}
            </button>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-5" onClick={() => setConfirming(true)}>Submit now</button>
      </div>
      {confirming && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="submit-title">
          <div className="card w-full max-w-md p-6">
            <h3 id="submit-title" className="text-xl font-bold">Submit this mock?</h3>
            <p className="mt-2 text-[var(--dim)]">Answered {answeredCount} of {questions.length}. Marked for review: {marked.size}. Unanswered questions score zero, wrong answers −1.</p>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-ghost flex-1" onClick={() => setConfirming(false)}>Keep solving</button>
              <button type="button" className="btn-primary flex-1" onClick={finish}>Yes, submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- college tracker ---------- */

function CollegeTracker({ ctx }: { ctx: Ctx }) {
  const colleges = ctx.data.colleges;
  const [sel, setSel] = useState(0);
  const [compare, setCompare] = useState<number[]>([]);
  const [mapDown, setMapDown] = useState(false);
  const current: College | undefined = colleges[sel] ?? colleges[0];
  const shortlisted = colleges.filter((c) => c.shortlisted);
  const compared = colleges.filter((c) => compare.includes(c.id));
  const places = useMemo(() => colleges.map((c) => ({ label: c.city, lat: c.lat, lng: c.lng })), [colleges]);
  if (!current) return <p className="card p-8 text-center text-[var(--dim)]">College data is loading…</p>;
  const total = current.govtSeats + current.managementSeats + current.nriSeats;
  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="card overflow-hidden">
          {mapDown ? (
            <figure>
              <img src={mapFallback} alt="Map of India with markers at New Delhi, Mumbai, Chennai, Kolkata, Bengaluru and Lucknow" className="h-[340px] w-full object-cover md:h-[420px]" />
              <figcaption className="p-3 text-xs text-[var(--dim)]">
                <a href="https://www.facebook.com/maps/attribution_terms" target="_blank" rel="noopener noreferrer" className="underline">© OpenStreetMap contributors, Map Data Legal Notices</a>
              </figcaption>
            </figure>
          ) : (
            <MapViewer places={places} center={{ lat: 21.5, lng: 79.5 }} zoom={4}
              selectedIndex={sel}
              onSelectPlace={(i) => { if (i !== null) setSel(i); }}
              onUnavailable={() => setMapDown(true)}
              style={{ height: 420, width: "100%" }} />
          )}
          <div className="flex flex-wrap gap-2 p-4">
            {colleges.map((c, i) => (
              <button key={c.id} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${i === sel ? "bg-[var(--indigo)] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                {colleges.filter((x) => x.city === c.city).length > 1 ? c.name : c.city}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="card p-6">
            <label className="text-sm font-semibold" htmlFor="city-picker">Pick a city</label>
            <select id="city-picker" className="input mt-2" value={sel} onChange={(e) => setSel(Number(e.target.value))}>
              {colleges.map((c, i) => <option key={c.id} value={i}>{c.city}, {c.state}</option>)}
            </select>
            <h3 className="mt-4 text-xl font-bold">{current.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--dim)]"><Icon d={ICONS.pin} /> {current.city}, {current.state} · {current.kind}</p>
            <p className="mt-2 text-sm text-[var(--dim)]">{current.note}</p>
            <div className="mt-5 rounded-2xl bg-[var(--surface2)] p-4" aria-label="MBBS seat intake">
              <p className="font-display text-3xl font-bold">{total} <span className="text-base font-semibold text-[var(--dim)]">approx. MBBS seats — verify on MCC</span></p>
              <p className="mt-1 text-sm text-[var(--dim)]">Seat matrices change every counselling year — verify on <a className="font-semibold underline" href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a> before choice filling.</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className={current.shortlisted ? "btn-primary" : "btn-ghost"} aria-pressed={current.shortlisted}
                onClick={() => ctx.toggleShortlist(current.id)}>
                <Icon d={ICONS.heart} /> {current.shortlisted ? "Shortlisted" : "Add to shortlist"}
              </button>
              <button type="button" className="btn-ghost" onClick={() => ctx.go("college", String(current.id))}>View details</button>
              <label className="btn-ghost cursor-pointer">
                <input type="checkbox" className="h-4 w-4 accent-[#F5A623]" checked={compare.includes(current.id)}
                  onChange={(e) => setCompare((c) => e.target.checked ? [...c.slice(-2), current.id] : c.filter((x) => x !== current.id))} />
                Compare
              </label>
            </div>
          </div>
          <div className="card p-6">
            <h3 className="font-display font-bold">Your shortlist ({shortlisted.length})</h3>
            {shortlisted.length === 0
              ? <p className="mt-2 text-sm text-[var(--dim)]">Nothing shortlisted yet — tap “Add to shortlist” on a college you are aiming for.</p>
              : <ul className="mt-3 space-y-2">{shortlisted.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm">
                    <span className="font-medium">{c.name} · {c.city}</span>
                    <button type="button" className="font-semibold text-[var(--bad)]" aria-label={`Remove ${c.name} from shortlist`} onClick={() => ctx.toggleShortlist(c.id)}>Remove</button>
                  </li>))}</ul>}
          </div>
        </div>
      </div>
      {compared.length >= 2 && (
        <div className="card mt-5 overflow-x-auto p-6">
          <h3 className="mb-4 font-display text-lg font-bold">Compare colleges</h3>
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead><tr className="border-b border-[var(--border)]"><th className="py-2 pr-3">College</th><th className="py-2 pr-3">City</th><th className="py-2 pr-3">Type</th><th className="py-2">MBBS seats (approx.)</th></tr></thead>
            <tbody>{compared.map((c) => (
              <tr key={c.id} className="border-b border-[var(--border)] last:border-0">
                <td className="py-2.5 pr-3 font-medium">{c.name}</td><td className="py-2.5 pr-3">{c.city}</td><td className="py-2.5 pr-3">{c.kind}</td>
                <td className="py-2.5">{c.govtSeats + c.managementSeats + c.nriSeats}</td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      {compared.length === 1 && <p className="mt-4 text-center text-sm text-[var(--dim)]">Pick one more college with “Compare” to see them side by side.</p>}
    </div>
  );
}

/* ---------- team carousel ---------- */

function TeamCarousel({ ctx }: { ctx: Ctx }) {
  const team = ctx.data.team;
  const [idx, setIdx] = useState(0);
  const member = team[idx % Math.max(team.length, 1)];
  if (!member) return <p className="card mx-auto max-w-2xl p-8 text-center text-[var(--dim)]">Mentor profiles will appear here as the team introduces itself. Until then, every resource, PYQ and college on this site links to its official source.</p>;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="card p-8 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#1E2A5E] to-[#3E5BDB] font-display text-3xl font-bold text-white ring-4 ring-[var(--accent)]" aria-hidden="true">{member.initials}</div>
        <h3 className="mt-2 text-2xl font-bold">{member.name}</h3>
        <p className="font-semibold text-[#C77F0A]">{member.role}</p>
        <p className="mx-auto mt-3 max-w-md text-[var(--dim)]">{member.bio}</p>
        <a className="mt-4 inline-flex items-center gap-2 font-semibold text-[var(--indigo)] underline" href={`mailto:${member.email}`}>
          <Icon d={ICONS.mail} /> {member.email}
        </a>
      </div>
      <div className="mt-5 flex items-center justify-center gap-3">
        <button type="button" className="btn-ghost" aria-label="Previous team member" onClick={() => setIdx((i) => (i - 1 + team.length) % team.length)}>← Prev</button>
        <div className="flex gap-2">
          {team.map((t, i) => (
            <button key={t.id} type="button" aria-label={`Show ${t.name}`} aria-current={i === idx % team.length}
              onClick={() => setIdx(i)} className={`h-3 w-3 rounded-full ${i === idx % team.length ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} />
          ))}
        </div>
        <button type="button" className="btn-ghost" aria-label="Next team member" onClick={() => setIdx((i) => (i + 1) % team.length)}>Next →</button>
      </div>
    </div>
  );
}

/* ---------- home page ---------- */

function HomePage({ ctx }: { ctx: Ctx }) {
  const t = STR[ctx.lang];
  const featuredResource = ctx.data.resources[0];
  const saved = ctx.data.resources.filter((r) => r.saved);
  const shortlisted = ctx.data.colleges.filter((c) => c.shortlisted);
  const marquee = ["NCERT Reader", "PYQs", "Maths for JEE", "Mocks", "Strategies", "Colleges", "Community"];
  return (
    <main>
      {/* 1 Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 md:grid-cols-2 md:pt-16">
          <div>
            <span className="chip !bg-[var(--accent)] !text-[var(--on-accent)]">NEET UG · Physics · Chemistry · Biology &nbsp;+&nbsp; Maths for JEE Main / Advanced</span>
            <h1 className="mt-5 text-4xl leading-[1.12] font-extrabold text-balance md:text-5xl">{t.heroTitle}</h1>
            <p className="mt-4 max-w-lg text-lg text-[var(--dim)]">{t.heroSub}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" className="btn-primary text-base" onClick={() => ctx.go("resources")}>{t.explore}</button>
              <button type="button" className="btn-ghost text-base" onClick={() => ctx.go("mocks")}>{t.practise}</button>
            </div>
            <dl className="mt-9 grid max-w-md grid-cols-3 gap-4">
              {[["180", "NEET questions, one paper"], ["720", "NEET marks to chase"], ["4", "subjects — NEET + JEE Maths"]].map(([n, l]) => (
                <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-3xl font-bold text-[var(--indigo)]">{n}</dd><dd className="text-xs text-[var(--dim)]">{l}</dd></div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <img src={heroImg} alt="Illustration of a student climbing a mountain path made of open books toward a saffron sun" className="w-full rounded-[2rem] shadow-2xl" />
            <div className="card floaty absolute -bottom-5 left-4 flex items-center gap-3 px-4 py-3">
              <span className="pulse-dot h-2.5 w-2.5 rounded-full bg-[var(--good)]" aria-hidden="true" />
              <p className="text-sm font-semibold">Mock timer running <span className="block text-xs font-normal text-[var(--dim)]">Human Physiology · high-yield</span></p>
            </div>
            <div className="card floaty absolute -top-4 right-4 px-4 py-3" style={{ animationDelay: "1.2s" }}>
              <p className="text-sm font-semibold">Today's climb <span className="block text-xs font-normal text-[var(--dim)]">2 chapters · 1 mock · 0 panic</span></p>
            </div>
          </div>
        </div>
      </section>

      {/* 2 Marquee */}
      <section aria-label="What Shikhar Prep covers" className="overflow-hidden bg-[#1E2A5E] py-3.5">
        <div className="marquee-track flex w-max gap-10 pr-10">
          {[...marquee, ...marquee].map((w, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-lg font-semibold whitespace-nowrap text-white">
              {w} <span className="text-[var(--accent)]" aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </section>

      {/* 3 Subjects */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="The exams" title="Subjects we cover" sub="Physics, Chemistry and Biology for NEET UG — plus Maths for JEE Main and JEE Advanced. Every chapter below maps to the NCERT Class 11–12 books." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SYLLABUS.map((s) => (
            <Reveal key={s.subject}>
              <article className="card h-full p-6">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-white" style={{ background: s.color }}><SubjectIcon subject={s.subject} /></span>
                <span className="chip mt-3">{s.exam}</span>
                <h3 className="mt-2 text-2xl font-bold">{s.subject}</h3>
                <p className="mt-2 text-sm text-[var(--dim)]">{s.tagline}</p>
                <p className="mt-4 font-display text-lg font-semibold">{s.chapters.length} chapters · {topicCount(s)} topics</p>
                <button type="button" className="mt-1 text-sm font-semibold text-[var(--indigo)] underline" onClick={() => ctx.go("reader", s.subject)} aria-label={`Read ${s.subject} in the NCERT Reader`}>Read in NCERT Reader →</button>
                <button type="button" className="btn-ghost mt-5 w-full" onClick={() => ctx.go("syllabus", s.subject)} aria-label={`Open ${s.subject} syllabus`}>
                  Explore {s.subject} syllabus →
                </button>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4 The system */}
      <section className="bg-[var(--surface2)] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="The system" title="Five parts, one climb" sub="Each part feeds the next. Skip one and the mountain gets steeper than it needs to be." />
          <ol className="relative grid gap-4 md:grid-cols-5">
            {([
              [ICONS.book, "Resources", "Official NCERT chapter PDFs and exam portals, organised by chapter."],
              [ICONS.compass, "Guidance", "A clear order to learn in, so no day starts with “what now?”"],
              [ICONS.target, "Mocks", "Timed practice with a real palette, marking and honest results."],
              [ICONS.chart, "Strategies", "Past-paper patterns turned into Learn first / Revise next buckets."],
              [ICONS.users, "Community", "Doubts, announcements and people climbing the same mountain."],
            ] as [string, string, string][]).map(([icon, name, desc], i) => (
              <Reveal key={name} className="h-full">
                <li className="card relative h-full p-5">
                  <span className="absolute -top-3 -left-2 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] font-display text-sm font-bold text-[var(--on-accent)]">{i + 1}</span>
                  <span className="text-[var(--indigo)]"><Icon d={icon} /></span>
                  <h3 className="mt-3 font-display text-lg font-bold">{name}</h3>
                  <p className="mt-1.5 text-sm text-[var(--dim)]">{desc}</p>
                  {i < 4 && <span className="absolute top-1/2 -right-3 hidden text-xl text-[var(--accent)] md:block" aria-hidden="true">→</span>}
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 5 Past paper intelligence */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="Past paper intelligence" title="Study where the marks live" sub="Our editorial study-priority order, based on which chapters NEET and JEE papers return to year after year. PYQs in the reader show the real questions behind each bar." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="card p-6">
              <h3 className="font-display font-bold">Study priority by topic</h3>
              <div className="mt-5 space-y-4">
                {FREQUENCY.map((f) => (
                  <div key={f.topic}>
                    <div className="flex justify-between gap-2 text-sm"><span className="font-medium">{f.topic}</span><span className="text-[var(--dim)]">{f.subject} · {f.value}</span></div>
                    <div className="mt-1 h-3 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`${f.topic} study priority ${f.value} out of 100`}>
                      <div className="bar-fill h-full rounded-full" style={{ width: `${f.value}%`, background: f.subject === "Biology" ? "#178A50" : f.subject === "Physics" ? "#3E5BDB" : f.subject === "Maths" ? "#7048E8" : "#E8590C" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <div className="grid gap-4">
            {BUCKETS.map((b, i) => (
              <Reveal key={b.name}>
                <article className="card p-6">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full text-white" style={{ background: ["#178A50", "#F5A623", "#5B6285"][i] }}>{i + 1}</span>{b.name}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--dim)]">{b.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">{b.items.map((it) => <span key={it} className="chip">{it}</span>)}</div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Resource library */}
      <section className="bg-[var(--surface2)] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="Resource library" title="Everything in its place" sub="Search and filter official NCERT chapter PDFs and exam portals by subject. Open any chapter in the NCERT Reader with its PYQs beside it." />
          {featuredResource && (
            <Reveal className="mx-auto mb-8 max-w-xl">
              <div className="card floaty p-6 text-center">
                <p className="text-xs font-bold tracking-wide text-[#C77F0A] uppercase">Featured resource</p>
                <div className="mx-auto mt-4 max-w-sm text-left"><ResourceCard r={featuredResource} ctx={ctx} /></div>
                <p className="mt-3 text-sm text-[var(--dim)]">Tap the heart to save it, or Preview to peek inside.</p>
              </div>
            </Reveal>
          )}
          <ResourceLibrary ctx={ctx} compact />
          <div className="mt-8 text-center">
            <button type="button" className="btn-primary" onClick={() => ctx.go("resources")}>Open the full library</button>
          </div>
        </div>
      </section>

      {/* 7 PYQ mock */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="PYQ mock" title="Feel the exam before the exam" sub="Previous-year questions from NEET UG and JEE, with countdown timer, mark for review, question palette and an instant result card." />
        <MockEngine ctx={ctx} title="NEET + JEE PYQ Mock" questions={ctx.data.questions} />
      </section>

      {/* 8 College tracker */}
      <section className="bg-[var(--surface2)] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="College tracker" title="Know the summit you are aiming for" sub="Real medical colleges on the map, with approximate MBBS intakes, official websites, compare view and your own shortlist. Verify seats on MCC before choice filling." />
          <CollegeTracker ctx={ctx} />
        </div>
      </section>

      {/* 9 Dashboard preview */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="Your dashboard" title="Progress you can see" sub="Preview only, your data appears after sign in." />
        <Reveal>
          <div className="card mx-auto max-w-4xl p-6 md:p-8">
            <div className="grid gap-6 md:grid-cols-[auto_1fr_1fr]">
              <div className="flex flex-col items-center">
                <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label={`Progress ring: ${ctx.data.attempts.length} mock attempts so far`}>
                  <circle cx="70" cy="70" r="58" fill="none" stroke="var(--surface2)" strokeWidth="14" />
                  <circle cx="70" cy="70" r="58" fill="none" stroke="#F5A623" strokeWidth="14" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 58}`} strokeDashoffset={`${2 * Math.PI * 58 * (1 - Math.min(ctx.data.attempts.length, 10) / 10)}`} transform="rotate(-90 70 70)" />
                  <text x="70" y="76" textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="30" fontWeight="700" fill="var(--text)">{ctx.data.attempts.length}</text>
                </svg>
                <p className="mt-2 text-sm text-[var(--dim)]">Mock attempts<br />goal: 10 this month</p>
              </div>
              <div>
                <h3 className="font-display font-bold">Recent mocks</h3>
                {ctx.data.attempts.length > 0
                  ? <ul className="mt-3 space-y-2 text-sm">{ctx.data.attempts.slice(0, 3).map((a) => (
                      <li key={a.id} className="flex justify-between rounded-xl bg-[var(--surface2)] px-3 py-2"><span>{a.title}</span><strong>{a.score}/{a.maxScore}</strong></li>))}</ul>
                  : <ul className="mt-3 space-y-2 text-sm text-[var(--dim)]">
                      <li className="flex justify-between rounded-xl bg-[var(--surface2)] px-3 py-2"><span>No attempts yet</span><strong>—</strong></li>
                      <li className="rounded-xl bg-[var(--surface2)] px-3 py-2">Take the mock above and your real attempt lands here.</li>
                    </ul>}
                <h3 className="mt-5 font-display font-bold">Notifications</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--dim)]">
                  {ctx.data.announcements.slice(0, 2).map((a) => <li key={a.id} className="flex gap-2"><span className="text-[var(--accent)]"><Icon d={ICONS.bell} /></span>{a.title}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="font-display font-bold">Saved resources ({saved.length})</h3>
                <ul className="mt-3 space-y-2 text-sm">{saved.slice(0, 3).map((r) => <li key={r.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">{r.title}</li>)}
                  {saved.length === 0 && <li className="text-[var(--dim)]">Save a resource and it will wait for you here.</li>}</ul>
                <h3 className="mt-5 font-display font-bold">College shortlist ({shortlisted.length})</h3>
                <ul className="mt-3 space-y-2 text-sm">{shortlisted.slice(0, 3).map((c) => <li key={c.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">{c.city} · {c.kind}</li>)}
                  {shortlisted.length === 0 && <li className="text-[var(--dim)]">Shortlist a college from the tracker above.</li>}</ul>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" className="btn-primary" onClick={() => ctx.go(ctx.signedIn ? "dashboard" : "signup")}>{ctx.signedIn ? "Open my dashboard" : "Create your account"}</button>
              <p className="text-sm text-[var(--dim)]">Preview only, your data appears after sign in.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 10 Community */}
      <section className="bg-[#1E2A5E] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="mb-2 text-sm font-bold tracking-wide text-[var(--accent)] uppercase">Community</p>
            <h2 className="text-3xl font-bold md:text-4xl">Nobody climbs alone</h2>
            <p className="mt-3 text-indigo-200">Ask doubts, learn with others, catch announcements and get support on the hard days.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[["Ask doubts", "Post the exact step where you got stuck — not just the answer you want."],
              ["Learn with others", "Study circles by subject and target year, so revision never feels solitary."],
              ["Announcements", "Mock windows, strategy updates and schedule changes in one feed."],
              ["Support", "A kind room for bad-mock days. Every topper has had one."]].map(([h, d]) => (
              <article key={h} className="rounded-[var(--radius)] bg-white/10 p-5 backdrop-blur">
                <h3 className="font-display text-lg font-bold">{h}</h3><p className="mt-1.5 text-sm text-indigo-100">{d}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => ctx.go("community")}>Join the community</button>
            {OFFICIAL_LINKS.slice(1, 4).map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
                className="rounded-full border border-white/40 px-4 py-2 text-sm font-semibold">{l.label}</a>
            ))}
          </div>
        </div>
      </section>

      {/* 11 Mission */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <Reveal>
          <Logo size={64} />
          <h2 className="mt-5 text-4xl leading-tight font-extrabold text-balance md:text-5xl">Same dream. <span className="text-[#C77F0A]">Better direction.</span></h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-[var(--dim)]">
            Lakhs of students share one dream. What separates a rank from a near-miss is rarely talent —
            it is direction: knowing what to study, in what order, and whether it is actually working.
            Shikhar Prep exists to give every aspirant that compass, in language that feels like a friend, not a funnel.
          </p>
        </Reveal>
      </section>

      {/* 12 Team */}
      <section className="bg-[var(--surface2)] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="Meet the team" title="The people behind the peak" sub="The mentors behind Shikhar Prep, as they introduce themselves." />
          <TeamCarousel ctx={ctx} />
        </div>
      </section>

      {/* 13 Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1E2A5E] to-[#3E5BDB] p-8 text-center text-white md:p-14">
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold text-balance md:text-4xl">Your summit is closer than your last mock made it feel.</h2>
            <p className="mx-auto mt-3 max-w-xl text-indigo-100">Start with one chapter, one mock and one honest result card. Direction beats intensity.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-primary" onClick={() => ctx.go("signup")}>Create free account</button>
              <button type="button" className="rounded-full border-2 border-white/60 px-6 py-3 font-semibold" onClick={() => ctx.go("features")}>See all features</button>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

/* ---------- other pages ---------- */

function PageShell({ kicker, title, sub, children }: { kicker: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-sm font-bold tracking-wide text-[#C77F0A] uppercase">{kicker}</p>
      <h1 className="mt-2 text-4xl font-extrabold text-balance">{title}</h1>
      {sub && <p className="mt-3 max-w-2xl text-lg text-[var(--dim)]">{sub}</p>}
      <div className="mt-10">{children}</div>
    </main>
  );
}

function FeaturesPage({ ctx }: { ctx: Ctx }) {
  const feats: [string, string, string, Page][] = [
    [ICONS.book, "Resource library", "Official NCERT chapter PDFs and exam portals with search, filters and saving.", "resources"],
    [ICONS.book, "NCERT Reader + PYQs", "Read the official NCERT PDF on the left; mapped chapters are indexed page by page, paragraph by paragraph, with the PYQs asked from each paragraph on the right.", "reader"],
    [ICONS.compass, "Syllabus map", "Subject → chapter → topic, with weightage buckets so you always know what is next.", "syllabus"],
    [ICONS.play, "Lectures", "Focused concept sessions that end with a routine you can reuse in the exam hall.", "lectures"],
    [ICONS.target, "Mock tests", "Timed mocks with palette, mark-for-review, submit dialog and weak-area analysis.", "mocks"],
    [ICONS.clock, "Exam calendar", "Official NEET, JEE Main, JEE Advanced and MCC dates and portals in one place.", "live"],
    [ICONS.pin, "College tracker", "Real colleges on a map, reported MBBS intakes, official websites, compare and shortlist.", "colleges"],
    [ICONS.chart, "Dashboard", "Progress ring, recent mocks, saved resources, shortlist and notifications.", "dashboard"],
    [ICONS.users, "Community", "Doubts, study circles, announcements and support.", "community"],
  ];
  return (
    <PageShell kicker="Features" title="One platform for the whole climb" sub="Everything below is live — click through and try it.">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {feats.map(([icon, name, desc, page]) => (
          <article key={name} className="card flex flex-col p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)]"><Icon d={icon} /></span>
            <h2 className="mt-4 font-display text-lg font-bold">{name}</h2>
            <p className="mt-1.5 flex-1 text-sm text-[var(--dim)]">{desc}</p>
            <button type="button" className="btn-ghost mt-4" onClick={() => ctx.go(page)} aria-label={`Open ${name}`}>Open →</button>
          </article>
        ))}
      </div>
      <div className="card mt-8 p-6 md:p-8">
        <h2 className="font-display text-2xl font-bold">Built for how students actually study</h2>
        <ul className="mt-4 grid gap-3 text-[var(--dim)] md:grid-cols-2">
          {["Mobile-first: the full mock engine works one-handed on a phone.", "Light, Dark and Midnight Peak themes for late-night revision.", "English / Hindi toggle for key navigation and hero text.", "Ctrl/Cmd + K command palette to jump anywhere instantly.", "Keyboard and screen-reader friendly controls throughout.", "Real sources: NCERT PDFs, PYQs with exam and year, official portals."].map((li) => (
            <li key={li} className="flex gap-2"><span className="text-[var(--good)]"><Icon d={ICONS.check} /></span>{li}</li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}

function SyllabusPage({ ctx, initial }: { ctx: Ctx; initial?: string }) {
  const start = SYLLABUS.find((s) => s.subject === initial) ?? SYLLABUS[0];
  const [subject, setSubject] = useState<Subject>(start?.subject ?? "Physics");
  const [chapter, setChapter] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(() => new Set(JSON.parse(localStorage.getItem("shikhar-done") ?? "[]") as string[]));
  const info = SYLLABUS.find((s) => s.subject === subject) ?? SYLLABUS[0];
  if (!info) return null;
  const toggleDone = (key: string) => setDone((d) => {
    const n = new Set(d); if (n.has(key)) n.delete(key); else n.add(key);
    localStorage.setItem("shikhar-done", JSON.stringify([...n])); return n;
  });
  const totalTopics = SYLLABUS.reduce((n, s) => n + topicCount(s), 0);
  return (
    <PageShell kicker="Syllabus" title="Subject → chapter → topic" sub={`Tick topics off as you finish them — ${done.size} of ${totalTopics} done so far. Maths is the JEE Main / JEE Advanced track; the rest is NEET UG.`}>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Choose subject">
        {SYLLABUS.map((s) => (
          <button key={s.subject} type="button" role="tab" aria-selected={subject === s.subject}
            onClick={() => { setSubject(s.subject); setChapter(null); }}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-display font-semibold ${subject === s.subject ? "text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}
            style={subject === s.subject ? { background: s.color } : undefined}>
            <SubjectIcon subject={s.subject} /> {s.subject}{s.subject === "Maths" ? " (JEE)" : ""}
          </button>
        ))}
      </div>
      <p className="mb-5 text-[var(--dim)]"><span className="chip mr-2">{info.exam}</span>{info.tagline} <strong className="text-[var(--text)]">{info.chapters.length} chapter groups · {topicCount(info)} topics</strong>, mapped to the NCERT Class 11–12 books.</p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          {info.chapters.map((c) => {
            const doneCount = c.topics.filter((t) => done.has(`${subject}:${c.name}:${t}`)).length;
            return (
              <button key={c.name} type="button" onClick={() => setChapter(c.name)} aria-pressed={chapter === c.name}
                className={`card block w-full p-5 text-left ${chapter === c.name ? "!border-[var(--accent)]" : ""}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold">{c.name}</span>
                  <span className="chip shrink-0">{c.weight} weight</span>
                </span>
                <span className="mt-2 block h-2 overflow-hidden rounded-full bg-[var(--surface2)]">
                  <span className="block h-full bg-[var(--accent)]" style={{ width: `${(doneCount / c.topics.length) * 100}%` }} />
                </span>
                <span className="mt-1.5 block text-xs text-[var(--dim)]">{doneCount}/{c.topics.length} topics done</span>
              </button>
            );
          })}
        </div>
        <div className="card sticky top-24 p-6">
          {chapter ? (
            <>
              <h2 className="font-display text-xl font-bold">{chapter}</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">Tick each topic when you can teach it back without notes.</p>
              <ul className="mt-4 space-y-2">
                {(info.chapters.find((c) => c.name === chapter)?.topics ?? []).map((t) => {
                  const key = `${subject}:${chapter}:${t}`;
                  return (
                    <li key={t}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[var(--surface2)] px-4 py-3 font-medium">
                        <input type="checkbox" className="h-5 w-5 accent-[#F5A623]" checked={done.has(key)} onChange={() => toggleDone(key)} />
                        <span className={done.has(key) ? "text-[var(--dim)] line-through" : ""}>{t}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={() => ctx.go("reader", subject)}>Read in NCERT Reader</button>
                <button type="button" className="btn-ghost" onClick={() => ctx.go("mocks")}>Test this chapter</button>
              </div>
            </>
          ) : (
            <div className="py-8 text-center text-[var(--dim)]">
              <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--indigo-soft)] text-[var(--indigo)]"><Icon d={ICONS.compass} /></span>
              <p className="font-medium text-[var(--text)]">Pick a chapter to see its topics.</p>
              <p className="mt-1 text-sm">High-weight chapters are your Learn first bucket.</p>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}


/* ---------- NCERT reader: PDF left, page/paragraph PYQs right, synced both ways ----------
 * Rendering: the chapter PDF is fetched live from ncert.nic.in through the
 * app server and rendered in-app to canvas (see ncert-pdf.tsx) — no iframe
 * and no Google Docs viewer, both of which fail in phone WebViews. The
 * paragraph each PYQ on the open page was asked from is highlighted
 * directly on the rendered page.
 * The two sides share one reading position (the PDF page):
 *  - Paging inside the PDF updates the printed-page chip, highlights the
 *    matching section in the chapter map and the PYQs asked from that
 *    page/paragraph, and scrolls the right pane to them (desktop).
 *  - Tapping a section, a PYQ group header or a PYQ's "Read in PDF" button
 *    moves the PDF to that paragraph's page and spotlights its highlight;
 *    scrolling the right side moves the PDF to the section being read once
 *    it settles at the top. A suppression window stops scroll echoes from
 *    triggering the other side in a loop. */

const PYQ_STOPWORDS = new Set(["the", "and", "for", "with", "from", "that", "this", "which", "what", "when", "where", "into", "onto", "over", "under", "between", "among", "their", "there", "these", "those", "have", "has", "are", "was", "were", "will", "would", "can", "could", "not", "only", "also", "than", "then", "each", "other", "some", "such", "same", "given", "following", "match", "statement", "statements", "question", "paragraph", "chapter", "section", "ncert", "class", "neet", "jee", "main", "advanced", "asked", "comes", "come", "came", "part", "parts", "type", "types", "name", "names", "value", "values", "number", "total", "equal", "equals"]);

/** Search spec for finding a PYQ's paragraph in the PDF text layer. */
function highlightForPyq(q: Pyq, strong: boolean): PdfHighlight {
  const topicClean = q.topic.replace(/\([^)]*\)/g, "").replace(/[—–-]/g, " ").trim();
  const sectionHeading = q.section?.replace(/^[\d.]+\s*/, "") ?? "";
  const phrases = [...(q.find ?? []), topicClean, sectionHeading].filter((p) => p.trim().length >= 4);
  const keywordSource = `${topicClean} ${sectionHeading} ${q.paragraph ?? ""}`;
  const keywords: string[] = [];
  for (const word of keywordSource.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/)) {
    const w = word.replace(/^-+|-+$/g, "");
    if (w.length >= 4 && !PYQ_STOPWORDS.has(w) && !keywords.includes(w)) keywords.push(w);
    if (keywords.length >= 14) break;
  }
  return {
    id: `${q.exam}|${q.topic}`,
    label: `PYQ · ${q.exam} · ${q.topic}`,
    phrases, keywords, strong,
    sectionNo: q.section?.split(" ")[0],
  };
}

function PyqCard({ q, onThisPage, inActiveSection, open, onToggle, onReadInPdf }: {
  q: Pyq; onThisPage: boolean; inActiveSection: boolean; open: boolean;
  onToggle: () => void; onReadInPdf?: () => void;
}) {
  const highlighted = onThisPage || inActiveSection;
  return (
    <article className={`rounded-2xl border p-4 transition-colors ${highlighted ? "border-[var(--accent)] bg-[var(--surface2)]" : "border-[var(--border)]"}`}>
      <div className="flex flex-wrap gap-1.5">
        <span className="chip !bg-[var(--accent)] !text-[var(--on-accent)]">{q.exam}</span>
        {q.section && <span className="chip">§{q.section}</span>}
        {q.ncertPage != null && <span className="chip">NCERT p.{q.ncertPage}</span>}
        <span className="chip">{q.topic}</span>
        {onThisPage && <span className="chip !bg-[#1E2A5E] !text-white">On the page you are reading</span>}
        {!onThisPage && inActiveSection && <span className="chip !bg-[#1E2A5E] !text-white">From the paragraph you are reading</span>}
      </div>
      {q.paragraph && <p className="mt-2.5 text-sm text-[var(--dim)]"><strong className="text-[var(--text)]">Asked from:</strong> {q.paragraph}</p>}
      <p className="mt-2 font-medium">{q.question}</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[var(--dim)]">
        {q.options.map((o) => <li key={o}>{o}</li>)}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost !px-4 !py-2 text-sm" aria-expanded={open} onClick={onToggle}>
          {open ? "Hide answer" : "Show answer & explanation"}
        </button>
        {onReadInPdf && (
          <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={onReadInPdf}
            aria-label={`Read the paragraph for this ${q.exam} question in the NCERT PDF${q.ncertPage != null ? `, page ${q.ncertPage}` : ""}`}>
            Read in PDF{q.ncertPage != null ? ` · p.${q.ncertPage}` : ""} ←
          </button>
        )}
      </div>
      {open && (
        <div className="mt-3 rounded-xl bg-[var(--indigo-soft)] p-4 text-sm">
          <p><strong>Answer:</strong> {q.answer}</p>
          <p className="mt-1.5 text-[var(--dim)]">{q.explanation}</p>
          <a className="mt-2 inline-block font-semibold text-[var(--indigo)] underline" href={q.source} target="_blank" rel="noopener noreferrer">Source ↗</a>
        </div>
      )}
    </article>
  );
}

function NcertReaderPage({ ctx, initial }: { ctx: Ctx; initial?: string }) {
  const subjects: Subject[] = ["Biology", "Physics", "Chemistry", "Maths"];
  const initSubject = subjects.includes(initial as Subject) ? (initial as Subject) : "Biology";
  const [subject, setSubject] = useState<Subject>(initSubject);
  const [classLevel, setClassLevel] = useState<11 | 12>(11);
  const books = NCERT_BOOKS.filter((b) => b.subject === subject && b.classLevel === classLevel);
  const [bookCode, setBookCode] = useState<string>("");
  const book = books.find((b) => b.code === bookCode) ?? books[0];
  const defaultChapter = (s: Subject, cl: 11 | 12) =>
    ({ "Biology-11": 8, "Biology-12": 4, "Physics-11": 6, "Physics-12": 3, "Chemistry-11": 4, "Chemistry-12": 7, "Maths-11": 12, "Maths-12": 13 } as Record<string, number>)[`${s}-${cl}`] ?? 0;
  const [chapterN, setChapterN] = useState<number>(() => defaultChapter(initSubject, 11));
  const chapter = book?.chapters.find((c) => c.n === chapterN) ?? book?.chapters[0];
  // One shared reading position for both sides.
  const [page, setPage] = useState(1); // page-number input
  const [pdfPage, setPdfPage] = useState(1); // page the PDF is actually on
  const [totalPages, setTotalPages] = useState(0);
  const [focusPyqId, setFocusPyqId] = useState<string | null>(null); // PYQ spotlighted in the PDF
  const [focusNonce, setFocusNonce] = useState(0); // bump to scroll its highlight into view
  const [syncOn, setSyncOn] = useState(true);
  const [showAnswers, setShowAnswers] = useState<Set<string>>(new Set());
  const [pyqQuery, setPyqQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const fileIndex = book && chapter ? chapterFileIndex(book, chapter.n) : 1;
  // Phone WebViews cannot display a PDF inside an <iframe> (the frame stays
  // blank) and the Google Docs viewer fails on Android too, so the chapter
  // file is fetched live from ncert.nic.in through the app server and
  // rendered in-app to canvas, with PYQ paragraphs highlighted on the page.
  const pdfQuery = useQuery({
    queryKey: ["ncert-pdf", book?.code ?? "", fileIndex],
    queryFn: () => api.getNcertPdf({ bookCode: book?.code ?? "", fileIndex }),
    enabled: !!book && !!chapter,
    staleTime: Infinity,
    retry: 0, // the server already races/retries NCERT connections
  });
  const pdfData = pdfQuery.data?.ok ? pdfQuery.data.dataBase64 : null;
  const pdfPages = pdfQuery.data?.ok ? pdfQuery.data.pages : [];

  const chapterKey = book && chapter ? `${book.code}-${chapter.n}` : "";
  const index = chapter ? chapterIndexFor(subject, classLevel, chapter.name) : undefined;
  const chapterPyqs = chapter ? PYQ_BANK.filter((q) => q.subject === subject && q.classLevel === classLevel && q.chapter === chapter.name) : [];
  const sectionNoOf = (q: Pyq) => q.section?.split(" ")[0] ?? "";
  const pyqsForSection = (no: string) => chapterPyqs.filter((q) => sectionNoOf(q) === no);
  const printedNow = index ? printedForPdfPage(index, pdfPage) : null;
  // PYQs whose printed page is not verified yet: find their paragraph's page
  // by searching the chapter's extracted text for its verbatim phrases.
  const pyqFoundPage = useMemo(() => {
    const map = new Map<string, number>();
    if (pdfPages.length === 0) return map;
    for (const q of chapterPyqs) {
      const spec = highlightForPyq(q, false);
      const discovery: PdfHighlight = { ...spec, phrases: q.find?.length ? q.find : spec.phrases.slice(0, 1) };
      const found = findHighlightPage(pdfPages, discovery);
      if (found != null) map.set(`${q.exam}|${q.topic}`, found);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfPages, chapterKey]);
  const pagePyqs = chapterPyqs.filter((q) =>
    (printedNow != null && q.ncertPage === printedNow)
    || pyqFoundPage.get(`${q.exam}|${q.topic}`) === pdfPage);
  // The paragraph being read: last mapped section starting on/before this page.
  const activeSection = index && printedNow != null
    ? [...index.sections].reverse().find((s) => s.page != null && s.page <= printedNow)
    : undefined;
  const searching = pyqQuery.trim().length > 0;
  const groups = index
    ? index.sections.map((s) => ({ section: s, pyqs: pyqsForSection(s.no) })).filter((g) => g.pyqs.length > 0)
    : [];

  /* ----- sync engine (refs so observers always call the latest logic) ----- */
  const pdfCardRef = useRef<HTMLElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const pdfPageRef = useRef(1);
  const totalPagesRef = useRef(0);
  const suppressRightUntilRef = useRef(0); // ignore right-pane scroll echoes until this time
  const scrollDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLg = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;
  const motion = (): ScrollBehavior =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  const scrollRightToSection = (no: string) => {
    const container = rightScrollRef.current;
    if (!container || !isLg()) return;
    const el = container.querySelector<HTMLElement>(`[data-sync-section="${no}"]`)
      ?? container.querySelector<HTMLElement>(`[data-map-section="${no}"]`);
    if (!el) return;
    const c = container.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top >= c.top + 8 && r.top <= c.bottom - 140) return; // already in view
    suppressRightUntilRef.current = Date.now() + 1100;
    container.scrollBy({ top: r.top - c.top - 12, behavior: motion() });
  };

  // Move the PDF to a page. The in-app renderer is controlled directly, so
  // this is instant — no reload, no remount, highlights follow the page.
  const jumpPdf = (target: number, opts?: { bringPdfIntoView?: boolean }) => {
    const max = totalPagesRef.current || 200;
    const t = Math.max(1, Math.min(max, Math.round(target) || 1));
    if (opts?.bringPdfIntoView && !isLg()) {
      suppressRightUntilRef.current = Date.now() + 1400;
      pdfCardRef.current?.scrollIntoView({ behavior: motion(), block: "start" });
    }
    pdfPageRef.current = t;
    setPdfPage(t);
    setPage(t);
  };

  // Left → right: the student paged inside the PDF itself (its Prev/Next,
  // swipe, or our Page buttons).
  const onPdfPagedByReader = (p: number) => {
    jumpPdf(p);
    setSelectedSection(null); // show the whole chapter so the highlight is visible
    setFocusPyqId(null);
    if (!syncOn || !index) return;
    const printed = printedForPdfPage(index, p);
    if (printed == null) return;
    const sec = [...index.sections].reverse().find((s) => s.page != null && s.page <= printed);
    if (sec) scrollRightToSection(sec.no);
  };

  // Right side scroll → left: the PYQ group at the top of the pane (desktop)
  // or of the screen (mobile, sides stacked) is the paragraph being read,
  // so the PDF follows it. A settle debounce keeps fast scrolling smooth —
  // the PDF only moves once a paragraph actually comes to rest at the top.
  const rightScrollSync = (no: string) => {
    if (!syncOn || !index) return;
    if (Date.now() < suppressRightUntilRef.current) return;
    const sec = index.sections.find((s) => s.no === no);
    if (!sec || sec.page == null) return;
    const target = pdfPageForPrinted(index, sec.page);
    if (target == null || target === pdfPageRef.current) return;
    if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
    scrollDebounceRef.current = setTimeout(() => jumpPdf(target), isLg() ? 320 : 550);
  };
  const rightSyncRef = useRef(rightScrollSync);
  rightSyncRef.current = rightScrollSync;

  useEffect(() => {
    const container = rightScrollRef.current;
    if (!container) return;
    const els = container.querySelectorAll<HTMLElement>("[data-sync-section]");
    if (els.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) rightSyncRef.current(e.target.getAttribute("data-sync-section") ?? "");
        }
      },
      // Desktop: watch the right pane's own scroll. Mobile: the pane is
      // part of the page scroll, so watch the viewport instead.
      { root: isLg() ? container : null, rootMargin: "-14% 0px -72% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [chapterKey, syncOn, selectedSection, searching, groups.length, chapterPyqs.length]);

  useEffect(() => () => {
    if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
  }, []);

  if (!book || !chapter) return null;
  const sourceUrl = ncertPdfUrl(book, chapter.n);
  const searchPyqs = searching
    ? PYQ_BANK.filter((q) => q.subject === subject && (q.chapter + q.topic + q.question + q.exam + (q.section ?? "")).toLowerCase().includes(pyqQuery.toLowerCase()))
    : [];
  const indexedChapters = CHAPTER_INDEX.filter((c) => c.subject === subject && c.classLevel === classLevel);
  const resetReading = () => {
    pdfPageRef.current = 1;
    totalPagesRef.current = 0;
    setTotalPages(0);
    setPage(1);
    setPdfPage(1);
    setFocusPyqId(null);
    setSelectedSection(null);
    setPyqQuery("");
    rightScrollRef.current?.scrollTo({ top: 0 });
  };
  const pick = (s: Subject, cl: 11 | 12) => { setSubject(s); setClassLevel(cl); setBookCode(""); setChapterN(defaultChapter(s, cl)); resetReading(); };
  const jumpToChapter = (name: string) => {
    for (const b of NCERT_BOOKS.filter((x) => x.subject === subject && x.classLevel === classLevel)) {
      const c = b.chapters.find((x) => x.name === name);
      if (c) { setBookCode(b.code); setChapterN(c.n); resetReading(); return; }
    }
  };
  const selectSection = (s: ChapterSection) => {
    if (selectedSection === s.no) { setSelectedSection(null); setFocusPyqId(null); return; }
    setSelectedSection(s.no);
    // Spotlight the first PYQ asked from this paragraph, if any.
    const first = pyqsForSection(s.no)[0];
    setFocusPyqId(first ? `${first.exam}|${first.topic}` : null);
    if (first) setFocusNonce((n) => n + 1);
    if (index && s.page != null) {
      const target = pdfPageForPrinted(index, s.page);
      if (target != null) jumpPdf(target, { bringPdfIntoView: true });
    }
  };
  const readPyqInPdf = (q: Pyq) => {
    if (!index) return;
    const found = pyqFoundPage.get(`${q.exam}|${q.topic}`);
    const printed = q.ncertPage ?? index.sections.find((s) => s.no === sectionNoOf(q))?.page;
    const expected = printed != null ? pdfPageForPrinted(index, printed) : null;
    // The paragraph's own location wins when it clearly disagrees with the
    // mapped page (some section pages shift between NCERT editions).
    const target = found != null && (expected == null || Math.abs(found - expected) > 1)
      ? found : expected ?? found;
    if (target == null) return;
    setFocusPyqId(`${q.exam}|${q.topic}`);
    setFocusNonce((n) => n + 1);
    jumpPdf(target, { bringPdfIntoView: true });
  };
  const stepPage = (delta: number) => onPdfPagedByReader(pdfPageRef.current + delta);
  const toggleAnswer = (key: string) => setShowAnswers((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n; });
  const renderPyq = (q: Pyq) => {
    const key = `${q.exam}|${q.topic}`;
    return (
      <PyqCard key={key} q={q}
        onThisPage={pagePyqs.some((x) => x.exam === q.exam && x.topic === q.topic)}
        inActiveSection={activeSection != null && sectionNoOf(q) === activeSection.no}
        open={showAnswers.has(key)} onToggle={() => toggleAnswer(key)}
        onReadInPdf={index && (q.ncertPage != null || pyqFoundPage.has(`${q.exam}|${q.topic}`) || index.sections.find((s) => s.no === sectionNoOf(q))?.page != null) ? () => readPyqInPdf(q) : undefined} />
    );
  };
  const ungrouped = index ? chapterPyqs.filter((q) => !index.sections.some((s) => s.no === sectionNoOf(q))) : chapterPyqs;
  // Highlights painted on the rendered PDF page: every PYQ asked from this
  // printed page, with the tapped one spotlighted. If the focused PYQ's
  // paragraph starts on the previous/next page (section page vs PYQ page),
  // it is included too so its highlight is never lost.
  const pageHighlights: PdfHighlight[] = (() => {
    const specs = new Map<string, PdfHighlight>();
    for (const q of pagePyqs.slice(0, 6)) {
      const id = `${q.exam}|${q.topic}`;
      specs.set(id, highlightForPyq(q, id === focusPyqId));
    }
    if (focusPyqId && !specs.has(focusPyqId)) {
      const q = chapterPyqs.find((x) => `${x.exam}|${x.topic}` === focusPyqId);
      if (q) specs.set(focusPyqId, highlightForPyq(q, true));
    }
    if (selectedSection && index) {
      const s = index.sections.find((x) => x.no === selectedSection);
      if (s && s.page === printedNow) {
        specs.set(`section-${s.no}`, {
          id: `section-${s.no}`, label: `§${s.no} ${s.heading}`,
          phrases: [s.heading], keywords: [], strong: false,
        });
      }
    }
    return [...specs.values()];
  })();
  const syncStatus = printedNow != null
    ? `${activeSection ? `§${activeSection.no} · ` : ""}NCERT p.${printedNow} · ${pagePyqs.length} PYQ${pagePyqs.length === 1 ? "" : "s"} on this page`
    : `PDF page ${pdfPage}${totalPages ? ` of ${totalPages}` : ""}`;
  return (
    <main className="mx-auto max-w-[90rem] px-4 py-10">
      <p className="text-sm font-bold tracking-wide text-[#C77F0A] uppercase">NCERT Reader · PYQs by page & paragraph</p>
      <h1 className="mt-2 text-4xl font-extrabold text-balance">Read a paragraph. See the PYQs asked from it.</h1>
      <p className="mt-3 max-w-3xl text-lg text-[var(--dim)]">
        The official NCERT chapter PDF opens on the <strong className="text-[var(--text)]">left</strong> and the chapter map with its PYQs on the <strong className="text-[var(--text)]">right</strong> —
        and the two sides are <strong className="text-[var(--text)]">synced both ways</strong>. The exact paragraph a PYQ was asked from is
        <strong className="text-[var(--text)]"> highlighted in amber on the PDF page itself</strong>, labelled with its exam. Turn a page in the PDF and the matching paragraph and its
        previous-year {subject === "Maths" ? "JEE Main / JEE Advanced" : "NEET UG"} questions light up on the right; tap or scroll to a paragraph on the
        right and the PDF moves to that page.
        {index?.printedStart != null && <> This chapter runs NCERT pp.{index.printedStart}{index.printedEnd != null ? `–${index.printedEnd}` : ""}.</>} {CHAPTER_INDEX.length} chapters are mapped paragraph-by-paragraph so far ({PYQ_BANK.length} PYQs) — chapters marked “PYQ map” in the chapter list; more chapters are added as their pages and answers are verified.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-2" role="tablist" aria-label="Choose subject">
        {subjects.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={subject === s} onClick={() => pick(s, classLevel)}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-display font-semibold ${subject === s ? "bg-[#1E2A5E] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
            <SubjectIcon subject={s} /> {s}{s === "Maths" ? " (JEE)" : ""}
          </button>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-[var(--border)] sm:block" aria-hidden="true" />
        {([11, 12] as const).map((cl) => (
          <button key={cl} type="button" aria-pressed={classLevel === cl} onClick={() => pick(subject, cl)}
            className={`rounded-full px-5 py-2.5 font-display font-semibold ${classLevel === cl ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
            Class {cl}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="reader-book">Book</label>
        <select id="reader-book" className="input !w-auto min-w-[12rem] flex-1 sm:flex-none" value={book.code}
          onChange={(e) => { setBookCode(e.target.value); setChapterN(0); resetReading(); }}>
          {books.map((b) => <option key={b.code} value={b.code}>{b.part} · Class {b.classLevel}</option>)}
        </select>
        <label className="sr-only" htmlFor="reader-chapter">Chapter</label>
        <select id="reader-chapter" className="input min-w-[16rem] flex-[2]" value={chapter.n}
          onChange={(e) => { setChapterN(Number(e.target.value)); resetReading(); }}>
          {book.chapters.map((c) => <option key={c.n} value={c.n}>Ch. {c.n} — {c.name}{chapterIndexFor(subject, classLevel, c.name) ? " · PYQ map" : ""}</option>)}
        </select>
        <div className="flex items-center gap-1.5">
          <button type="button" className="btn-ghost !px-3 !py-2 text-sm" aria-label="Previous PDF page" disabled={pdfPage <= 1} onClick={() => stepPage(-1)}>← Page</button>
          <label className="flex items-center gap-2 text-sm font-semibold" htmlFor="reader-page">
            <input id="reader-page" aria-label="PDF page" type="number" min={1} max={totalPages || 200} className="input !w-16" value={page}
              onChange={(e) => setPage(Math.max(1, Math.min(totalPages || 200, Number(e.target.value) || 1)))}
              onKeyDown={(e) => { if (e.key === "Enter") { setSelectedSection(null); jumpPdf(page); } }} />
          </label>
          <button type="button" className="btn-ghost !px-3 !py-2 text-sm" aria-label="Next PDF page" disabled={totalPages > 0 && pdfPage >= totalPages} onClick={() => stepPage(1)}>Page →</button>
          <button type="button" className="btn-ghost !px-4 !py-2 text-sm" onClick={() => { setSelectedSection(null); jumpPdf(page); }}>Go</button>
        </div>
        <button type="button" aria-pressed={syncOn} onClick={() => setSyncOn((v) => !v)}
          aria-label={`Sync both sides ${syncOn ? "on" : "off"} — tap to turn ${syncOn ? "off" : "on"}`}
          className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-display font-semibold ${syncOn ? "bg-[#1E2A5E] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${syncOn ? "pulse-dot bg-[var(--accent)]" : "bg-[var(--dim)]"}`} aria-hidden="true" />
          Sync both sides: {syncOn ? "On" : "Off"}
        </button>
        <span className="chip self-center" role="status">Reading {syncStatus}</span>
      </div>

      {/* Mobile sync bar: the sides are stacked, so this stays pinned while
          scrolling and always shows where both sides are, with one-tap jumps
          between the PDF and its PYQs. */}
      <div className="sticky top-[3.9rem] z-30 mt-4 flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow)] lg:hidden">
        <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" aria-label="Previous page (sync bar)" disabled={pdfPage <= 1} onClick={() => stepPage(-1)}>‹</button>
        <span className="min-w-0 flex-1 truncate text-center text-[13px] font-semibold" role="status">{syncStatus}</span>
        <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" aria-label="Next page (sync bar)" disabled={totalPages > 0 && pdfPage >= totalPages} onClick={() => stepPage(1)}>›</button>
        <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" aria-label="Jump to the PDF"
          onClick={() => pdfCardRef.current?.scrollIntoView({ behavior: motion(), block: "start" })}>PDF</button>
        <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" aria-label="Jump to the PYQs for this page"
          onClick={() => rightScrollRef.current?.scrollIntoView({ behavior: motion(), block: "start" })}>PYQs</button>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        {/* LEFT: official NCERT PDF (sticky pane on desktop) */}
        <section ref={pdfCardRef} className="card flex min-w-0 scroll-mt-32 flex-col overflow-hidden lg:sticky lg:top-20 lg:h-[calc(100dvh-6.5rem)] lg:scroll-mt-24" aria-label="NCERT PDF">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] p-4">
            <div>
              <h2 className="font-display font-bold">Class {classLevel} {subject} · Ch. {chapter.n}: {chapter.name}</h2>
              <p className="text-xs text-[var(--dim)]">Official NCERT PDF · © NCERT · live from ncert.nic.in, not stored here{printedNow != null ? ` · open at NCERT p.${printedNow}` : ""}{activeSection ? ` · §${activeSection.no} ${activeSection.heading}` : ""}</p>
            </div>
            <a className="btn-ghost !px-4 !py-2 text-sm" href={sourceUrl} target="_blank" rel="noopener noreferrer">Open PDF ↗</a>
          </div>
          <div className="flex h-[68vh] min-h-0 flex-col lg:h-auto lg:flex-1">
            {pdfQuery.isPending || (pdfQuery.isFetching && !pdfData) ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[var(--surface2)] p-6 text-center" role="status">
                <span className="pulse-dot h-3 w-3 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <p className="font-display font-bold">Loading the NCERT chapter…</p>
                <p className="max-w-sm text-sm text-[var(--dim)]">Fetching Ch. {chapter.n} — {chapter.name} live from ncert.nic.in and rendering it here. Chapter files are a few MB and NCERT's server is slow, so the first load can take up to a minute.</p>
              </div>
            ) : pdfData ? (
              <NcertPdfPage key={chapterKey} dataBase64={pdfData} page={pdfPage} totalPages={totalPages}
                pageLines={pdfPages[pdfPage - 1] ?? null}
                highlights={pageHighlights} focusNonce={focusNonce}
                ariaLabel={`NCERT Class ${classLevel} ${subject} Chapter ${chapter.n}: ${chapter.name}, PDF page ${pdfPage}${printedNow != null ? `, NCERT page ${printedNow}` : ""}${pagePyqs.length ? `. Highlighted: paragraphs asked in ${pagePyqs.map((q) => q.exam).join(", ")}` : ""}`}
                onTotalPages={(n) => { totalPagesRef.current = n; setTotalPages(n); }}
                onPageChange={onPdfPagedByReader} />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[var(--surface2)] p-6 text-center" role="alert">
                <p className="font-display font-bold">This chapter could not be loaded in the app</p>
                <p className="max-w-sm text-sm text-[var(--dim)]">{pdfQuery.data?.error || "NCERT's site did not respond. The PYQ map on the right still works — tap a paragraph and retry, or open the official PDF."}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" className="btn-primary !px-5 !py-2.5 text-sm" disabled={pdfQuery.isFetching} onClick={() => void pdfQuery.refetch()}>
                    {pdfQuery.isFetching ? "Retrying…" : "Retry loading chapter"}
                  </button>
                  <a className="btn-ghost !px-5 !py-2.5 text-sm" href={sourceUrl} target="_blank" rel="noopener noreferrer">Open PDF ↗</a>
                </div>
              </div>
            )}
          </div>
          {pdfData && printedNow != null && (
            <div className="border-t border-[var(--border)] px-4 pt-3" role="status">
              {pagePyqs.length > 0 ? (
                <p className="text-sm"><span className="mr-1.5 inline-block h-3 w-5 rounded-sm bg-[rgba(245,166,35,.55)] align-middle outline-1 outline-[#C77F0A]" aria-hidden="true" />
                  <strong>Highlighted on this page:</strong> the paragraph{pagePyqs.length === 1 ? "" : "s"} asked in {pagePyqs.map((q) => `${q.exam} (${q.topic})`).join(" · ")}. Tap “Read in PDF” on a PYQ to spotlight its exact paragraph.</p>
              ) : (
                <p className="text-sm text-[var(--dim)]">No indexed PYQ was asked from NCERT p.{printedNow}, so nothing is highlighted on this page. Pages with PYQs show the asked paragraph highlighted in amber.</p>
              )}
            </div>
          )}
          <p className="p-4 pb-2 text-sm text-[var(--dim)]">
            The amber highlight on the page is the exact paragraph a PYQ was asked from, labelled with its exam.
            Turn pages with Prev / Next and the right side follows; tap a paragraph or PYQ on the right and this PDF
            jumps to it and spotlights the highlight.
            <a className="font-semibold underline" href={sourceUrl} target="_blank" rel="noopener noreferrer"> Open PDF ↗</a> opens
            the same official chapter file on NCERT's site.
          </p>
          <div className="flex flex-wrap gap-2 px-4 pb-4">
            <button type="button" className="btn-ghost" disabled={chapter.n <= (book.chapters[0]?.n ?? 1)}
              onClick={() => { setChapterN(chapter.n - 1); resetReading(); }}>← Previous chapter</button>
            <button type="button" className="btn-ghost" disabled={chapter.n >= (book.chapters[book.chapters.length - 1]?.n ?? chapter.n)}
              onClick={() => { setChapterN(chapter.n + 1); resetReading(); }}>Next chapter →</button>
          </div>
        </section>

        {/* RIGHT: chapter map + PYQs (own scroll pane on desktop) */}
        <div ref={rightScrollRef} className="min-w-0 scroll-mt-32 space-y-5 lg:sticky lg:top-20 lg:h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-1.5 lg:pb-2">
          <section className="card p-5" aria-label="Chapter map, page by page">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold">Chapter map — page by page, paragraph by paragraph</h2>
              <span className="chip">{chapterPyqs.length} PYQ{chapterPyqs.length === 1 ? "" : "s"} · {subject === "Maths" ? "JEE Main / Advanced" : "NEET UG"}</span>
            </div>
            {index ? (
              <>
                <p className="mt-1 text-sm text-[var(--dim)]">Ch. {chapter.n} — {chapter.name}, in reading order. Tap a section: the PDF jumps to its page and the PYQs asked from that paragraph show below. As you turn pages in the PDF, the section you are reading is marked “You are here”. Badges count indexed PYQs per paragraph.</p>
                <ol className="mt-4 space-y-1.5">
                  {index.sections.map((s) => {
                    const count = pyqsForSection(s.no).length;
                    const selected = selectedSection === s.no;
                    const isActive = activeSection?.no === s.no;
                    return (
                      <li key={s.no} data-map-section={s.no}>
                        <button type="button" aria-pressed={selected} onClick={() => selectSection(s)}
                          aria-label={`Section ${s.no} ${s.heading}${s.page != null ? `, NCERT page ${s.page}` : ""}, ${count} PYQs${isActive ? ", you are reading this section" : ""}`}
                          className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${selected || isActive ? "border-[var(--accent)] bg-[var(--surface2)]" : "border-[var(--border)]"}`}>
                          <span className="font-display text-sm font-bold whitespace-nowrap text-[var(--indigo)]">§{s.no}</span>
                          <span className="min-w-0 flex-1 truncate font-medium">{s.heading}</span>
                          {isActive && <span className="chip shrink-0 !bg-[#1E2A5E] !text-white">You are here</span>}
                          {s.page != null && <span className="chip shrink-0">p.{s.page}</span>}
                          <span className={`chip shrink-0 ${count > 0 ? "!bg-[var(--accent)] !text-[var(--on-accent)]" : "opacity-60"}`}>{count > 0 ? `${count} PYQ${count === 1 ? "" : "s"}` : "—"}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {selectedSection && (
                  <button type="button" className="btn-ghost mt-4 !px-4 !py-2 text-sm" onClick={() => setSelectedSection(null)}>
                    Show all {chapterPyqs.length} PYQs from this chapter
                  </button>
                )}
              </>
            ) : (
              <div className="mt-3 rounded-2xl bg-[var(--surface2)] p-5 text-[var(--dim)]">
                <p className="font-semibold text-[var(--text)]">This chapter's page-by-page PYQ map is not indexed yet.</p>
                <p className="mt-1 text-sm">We map a chapter only when its sections, pages and PYQ answers are checked against real papers — no guessed pages, no made-up questions. {indexedChapters.length > 0 ? <>Indexed Class {classLevel} {subject} chapters:</> : <>Pick another class or subject to see indexed chapters.</>}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {indexedChapters.map((c) => (
                    <button key={c.chapter} type="button" className="chip" onClick={() => jumpToChapter(c.chapter)}>{c.chapter}</button>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="card p-5" aria-label="Previous-year questions" aria-live="polite">
            <h2 className="font-display text-xl font-bold">
              {searching ? `Search results in ${subject}` : selectedSection ? `PYQs asked from §${selectedSection}` : "PYQs from this chapter, in reading order"}
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">Previous-year questions with exam and year; answers by content (option order varies by booklet/shift). Cross-check with the official paper on the NTA/JEE portal. {syncOn ? "Scrolling this list moves the PDF to the paragraph at the top — on phone too, where the sync bar above keeps both sides one tap apart." : "Sync is off — turn it on above to make scrolling here move the PDF."}</p>
            <label className="sr-only" htmlFor="pyq-search">Search PYQs in {subject}</label>
            <input id="pyq-search" className="input mt-4" placeholder={`Search all ${subject} PYQs (topic, year, section, keyword)…`}
              value={pyqQuery} onChange={(e) => setPyqQuery(e.target.value)} />
            {printedNow != null && pagePyqs.length > 0 && !searching && !selectedSection && (
              <p className="mt-4 rounded-xl bg-[var(--surface2)] px-4 py-3 text-sm font-semibold" role="status">
                {pagePyqs.length} PYQ{pagePyqs.length === 1 ? " was" : "s were"} asked from NCERT p.{printedNow} — the page open on the left. {pagePyqs.length === 1 ? "It is" : "They are"} highlighted below.
              </p>
            )}
            <div className="mt-4 space-y-6">
              {searching && (searchPyqs.length === 0
                ? <p className="rounded-2xl bg-[var(--surface2)] p-5 text-[var(--dim)]">No PYQ in the {subject} bank matches “{pyqQuery}” yet.</p>
                : <div className="space-y-4">{searchPyqs.map(renderPyq)}</div>)}
              {!searching && selectedSection && (pyqsForSection(selectedSection).length === 0
                ? <p className="rounded-2xl bg-[var(--surface2)] p-5 text-[var(--dim)]">No indexed PYQ from §{selectedSection} yet — the bank grows paragraph by paragraph from real papers. Read it anyway: untested paragraphs are where next year's questions hide.</p>
                : <div className="space-y-4">{pyqsForSection(selectedSection).map(renderPyq)}</div>)}
              {!searching && !selectedSection && chapterPyqs.length === 0 && (
                <p className="rounded-2xl bg-[var(--surface2)] p-5 text-[var(--dim)]">No PYQ from this chapter in our bank yet. We add questions only from real papers with a checked answer and a verified NCERT page.</p>
              )}
              {!searching && !selectedSection && groups.map((g) => {
                const isActive = activeSection?.no === g.section.no;
                return (
                  <div key={g.section.no} data-sync-section={g.section.no}
                    className={`scroll-mt-4 rounded-2xl p-3 transition-colors ${isActive ? "bg-[var(--surface2)] outline-2 outline-[var(--accent)]" : ""}`}>
                    <button type="button" className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-left"
                      aria-label={`Read section ${g.section.no} ${g.section.heading} in the PDF${g.section.page != null ? `, NCERT page ${g.section.page}` : ""}`}
                      onClick={() => { const first = g.pyqs[0]; if (first) { setFocusPyqId(`${first.exam}|${first.topic}`); setFocusNonce((n) => n + 1); } if (index && g.section.page != null) { const t = pdfPageForPrinted(index, g.section.page); if (t != null) jumpPdf(t, { bringPdfIntoView: true }); } }}>
                      <span className="font-display font-bold">§{g.section.no} {g.section.heading}</span>
                      {g.section.page != null && <span className="text-sm font-semibold text-[var(--dim)]">NCERT p.{g.section.page}</span>}
                      {isActive && <span className="chip !bg-[#1E2A5E] !text-white">You are reading this</span>}
                      <span className="ml-auto text-sm font-semibold text-[var(--indigo)] underline">Read in PDF ←</span>
                    </button>
                    <div className="mt-3 space-y-4">{g.pyqs.map(renderPyq)}</div>
                  </div>
                );
              })}
              {!searching && !selectedSection && ungrouped.length > 0 && (
                <div className="space-y-4">{ungrouped.map(renderPyq)}</div>
              )}
            </div>
            <button type="button" className="btn-primary mt-5 w-full" onClick={() => ctx.go("mocks")}>
              Practise these as a timed PYQ mock →
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}

function LecturesPage({ ctx }: { ctx: Ctx }) {
  const [subject, setSubject] = useState("All");
  const list = LECTURES.filter((l) => subject === "All" || l.subject === subject);
  return (
    <PageShell kicker="Lectures" title="Concept sessions, not content dumps" sub="Guided concept sessions. Open one to read the matching NCERT chapter with its PYQs beside it.">
      <div className="mb-6 flex flex-wrap gap-2">
        {["All", "Physics", "Chemistry", "Biology", "Maths"].map((s) => (
          <button key={s} type="button" aria-pressed={subject === s} onClick={() => setSubject(s)}
            className={`rounded-full px-5 py-2.5 font-display font-semibold ${subject === s ? "bg-[#1E2A5E] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{s}</button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((l) => (
          <article key={l.title} className="card flex flex-col overflow-hidden">
            <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-[#1E2A5E] to-[#3E5BDB] text-white">
              <span className="absolute top-3 left-3 chip !bg-white/20 !text-white">{l.subject}</span>
              <button type="button" aria-label={`Open ${l.title} in the NCERT Reader`}
                onClick={() => ctx.go("reader", l.subject)}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)] transition hover:scale-105">
<Icon d={ICONS.play} />
              </button>
              <span className="absolute bottom-3 flex items-center gap-2 text-sm font-semibold">NCERT chapter + PYQs</span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="font-display text-lg font-bold">{l.title}</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">{l.chapter}</p>
              <p className="mt-2 flex-1 text-sm text-[var(--dim)]">{l.desc}</p>
              <div className="mt-4 flex gap-1.5"><span className="chip">{l.mins} min</span><span className="chip">{l.level}</span>{l.subject === "Maths" && <span className="chip">JEE Main / Advanced</span>}</div>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

function MocksPage({ ctx }: { ctx: Ctx }) {
  const [set, setSet] = useState<string | null>(null);
  const sets: [string, string, Question[]][] = [
    ["NEET PYQ Mock", "Real NEET UG previous-year questions — Physics, Chemistry, Biology.", ctx.data.questions.filter((q) => q.subject !== "Maths")],
    ["Physics Sprint", "NEET PYQs: rotational motion, current electricity, wave optics.", ctx.data.questions.filter((q) => q.subject === "Physics")],
    ["Chemistry Sprint", "NEET PYQs: chemical bonding and organic chemistry.", ctx.data.questions.filter((q) => q.subject === "Chemistry")],
    ["Biology Sprint", "NEET PYQs: cell, physiology and genetics.", ctx.data.questions.filter((q) => q.subject === "Biology")],
    ["Maths Sprint — JEE", "JEE Main & JEE Advanced Maths PYQs: probability, calculus, matrices.", ctx.data.questions.filter((q) => q.subject === "Maths")],
  ];
  const active = sets.find(([name]) => name === set);
  return (
    <PageShell kicker="Mock tests" title="Practise like it counts" sub="Previous-year questions from NEET UG, JEE Main and JEE Advanced, labelled by exam and year and transcribed from published papers. Every attempt is saved to your dashboard.">
      {!active ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {sets.map(([name, desc, qs]) => (
            <article key={name} className="card p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)]"><Icon d={ICONS.target} /></span>
              <h2 className="mt-4 font-display text-xl font-bold">{name}</h2>
              <p className="mt-1 text-[var(--dim)]">{desc}</p>
              <p className="mt-3 text-sm font-semibold">{qs.length} questions · {qs.length} minutes · {qs.length * 4} marks</p>
              <button type="button" className="btn-primary mt-4" onClick={() => setSet(name)} aria-label={`Choose ${name}`}>Choose this mock</button>
            </article>
          ))}
        </div>
      ) : (
        <div>
          <button type="button" className="btn-ghost mb-5" onClick={() => setSet(null)}>← All mocks</button>
          <MockEngine key={active[0]} ctx={ctx} title={active[0]} questions={active[2]} />
        </div>
      )}
      {ctx.data.attempts.length > 0 && (
        <div className="card mt-10 p-6">
          <h2 className="font-display text-xl font-bold">Your recent attempts</h2>
          <ul className="mt-4 divide-y divide-[var(--border)]">
            {ctx.data.attempts.slice(0, 6).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-medium">{a.title}</span>
                <span className="text-[var(--dim)]">{new Date(a.createdAt).toLocaleString()}</span>
                <strong>{a.score}/{a.maxScore} · {a.accuracy}% accuracy</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </PageShell>
  );
}

function LiveTestsPage({ ctx }: { ctx: Ctx }) {
  const [registered, setRegistered] = useState<Set<string>>(new Set());
  return (
    <PageShell kicker="Exam calendar" title="Official dates & portals" sub="NEET UG, JEE Main, JEE Advanced and MCC counselling — dates and links from the official portals, checked 12 Dec 2026.">
      <div className="grid gap-5 md:grid-cols-2">
        {LIVE_TESTS.map((lt) => {
          const reg = registered.has(lt.title);
          return (
            <article key={lt.title} className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="chip"><span className="pulse-dot h-2 w-2 rounded-full bg-[var(--good)]" aria-hidden="true" /> Official portal</span>
                {lt.questions > 0 && <span className="text-sm font-semibold text-[var(--dim)]">{lt.questions} questions</span>}
              </div>
              <h2 className="mt-3 font-display text-xl font-bold">{lt.title}</h2>
              <p className="mt-1 flex items-center gap-1.5 font-medium text-[var(--indigo)]"><Icon d={ICONS.clock} /> {lt.when}</p>
              <p className="mt-1 text-sm text-[var(--dim)]">{lt.subjects}</p>
              <p className="mt-2 text-[var(--dim)]">{lt.note}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a className="btn-primary" href={lt.link} target="_blank" rel="noopener noreferrer" aria-label={`Open official portal for ${lt.title}`}>Open official portal ↗</a>
                <button type="button" className={reg ? "btn-ghost" : "btn-ghost"} aria-pressed={reg}
                  onClick={() => { setRegistered((s) => { const n = new Set(s); if (n.has(lt.title)) n.delete(lt.title); else n.add(lt.title); return n; }); ctx.toast(reg ? "Reminder removed." : "Saved — we will keep this on your list."); }}>
                  {reg ? "Saved ✓ — tap to undo" : "Save reminder"}
                </button>
                <button type="button" className="btn-ghost" onClick={() => ctx.go("mocks")}>Warm up with a mock</button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-[var(--dim)]">Independent study platform. Always confirm dates and cut-offs on official websites.</p>
    </PageShell>
  );
}

function CollegeDetailPage({ ctx, id }: { ctx: Ctx; id?: string }) {
  const college = ctx.data.colleges.find((c) => c.id === Number(id)) ?? ctx.data.colleges[0];
  const [mapDown, setMapDown] = useState(false);
  if (!college) return <PageShell kicker="Colleges" title="College not found"><button type="button" className="btn-primary" onClick={() => ctx.go("colleges")}>Back to colleges</button></PageShell>;
  const total = college.govtSeats + college.managementSeats + college.nriSeats;
  return (
    <PageShell kicker="College detail" title={college.name} sub={`${college.city}, ${college.state} · ${college.kind} medical college.`}>
      <button type="button" className="btn-ghost mb-6" onClick={() => ctx.go("colleges")}>← All colleges</button>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          {mapDown
            ? <figure><img src={mapFallback} alt={`Map of India showing ${college.city}`} className="h-[360px] w-full object-cover" />
                <figcaption className="p-3 text-xs text-[var(--dim)]"><a href="https://www.facebook.com/maps/attribution_terms" target="_blank" rel="noopener noreferrer" className="underline">© OpenStreetMap contributors, Map Data Legal Notices</a></figcaption></figure>
            : <MapViewer places={[{ label: college.city, lat: college.lat, lng: college.lng }]} center={{ lat: college.lat, lng: college.lng }} zoom={9}
                selectedIndex={0} onUnavailable={() => setMapDown(true)} style={{ height: 360, width: "100%" }} />}
        </div>
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold">MBBS seats</h2>
            <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4 text-center">
              <p className="font-display text-4xl font-bold">{total}</p>
              <p className="text-sm text-[var(--dim)]">approximate MBBS intake — verify against the current MCC seat matrix</p>
            </div>
            <p className="mt-4 text-[var(--dim)]">{college.note}</p>
            <button type="button" className={college.shortlisted ? "btn-primary mt-5" : "btn-ghost mt-5"} aria-pressed={college.shortlisted} onClick={() => ctx.toggleShortlist(college.id)}>
              <Icon d={ICONS.heart} /> {college.shortlisted ? "On your shortlist" : "Add to shortlist"}
            </button>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold">Before you aim here</h2>
            <ul className="mt-3 space-y-2 text-[var(--dim)]">
              {["Confirm seat matrix and cut-offs on the official counselling website.", "Check bond, fee and hostel details from primary sources.", "Keep two backup colleges on your shortlist, always."].map((li) => (
                <li key={li} className="flex gap-2"><span className="text-[var(--good)]"><Icon d={ICONS.check} /></span>{li}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function CommunityPage({ ctx }: { ctx: Ctx }) {
  const qc = useQueryClient();
  const [author, setAuthor] = useState(ctx.data.profile?.name ?? "");
  const [subject, setSubject] = useState("Physics");
  const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const addPost = useMutation({
    mutationFn: () => api.addPost({ author: author.trim() || "Anonymous aspirant", subject, title: title.trim(), body: body.trim() }),
    onSuccess: () => {
      // Public community post mirrored to Firebase under shikharPrep/.
      void firebasePush("communityPosts", {
        author: author.trim() || "Anonymous aspirant", subject,
        title: title.trim(), body: body.trim(), createdAt: new Date().toISOString(),
      });
      setTitle(""); setBody(""); setError(""); ctx.toast("Your doubt is posted to the community."); qc.invalidateQueries({ queryKey: ["state"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not post. Please try again."),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || body.trim().length < 3) { setError("Give your post a clear title and a little detail so others can help."); return; }
    addPost.mutate();
  };
  return (
    <PageShell kicker="Community" title="Ask doubts. Learn with others." sub="Announcements, support and study circles for NEET and JEE aspirants.">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <form className="card p-6" onSubmit={submit} aria-label="Ask a doubt">
            <h2 className="font-display text-xl font-bold">Ask a doubt</h2>
            <label className="mt-4 block text-sm font-semibold" htmlFor="post-author">Your name</label>
            <input id="post-author" {...FIELDS.addPost.author} className="input mt-1" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Anonymous aspirant" />
            <label className="mt-3 block text-sm font-semibold" htmlFor="post-subject">Subject</label>
            <select id="post-subject" className="input mt-1" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {["Physics", "Chemistry", "Biology", "Maths", "Strategy", "General"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <label className="mt-3 block text-sm font-semibold" htmlFor="post-title">Title</label>
            <input id="post-title" {...FIELDS.addPost.title} className="input mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Where exactly are you stuck?" required />
            <label className="mt-3 block text-sm font-semibold" htmlFor="post-body">Details</label>
            <textarea id="post-body" {...FIELDS.addPost.body} className="input mt-1" rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did you try? Which step broke?" required />
            {error && <p className="mt-3 text-sm font-medium text-[var(--bad)]" role="alert">{error}</p>}
            <button type="submit" className="btn-primary mt-4 w-full" disabled={addPost.isPending}>{addPost.isPending ? "Posting…" : "Post to community"}</button>
          </form>
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold">Announcements</h2>
            <ul className="mt-4 space-y-4">
              {ctx.data.announcements.map((a) => (
                <li key={a.id}><span className="chip">{a.tag}</span>
                  <p className="mt-1.5 font-semibold">{a.title}</p><p className="text-sm text-[var(--dim)]">{a.body}</p></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="space-y-4">
          {ctx.data.posts.map((p) => (
            <article key={p.id} className="card p-6">
              <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--dim)]">
                <span className="chip">{p.subject}</span><span className="font-semibold text-[var(--text)]">{p.author}</span>
                <span>{new Date(p.createdAt).toLocaleDateString()}</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold">{p.title}</h2>
              <p className="mt-1 text-[var(--dim)]">{p.body}</p>
              <p className="mt-3 text-sm font-semibold text-[var(--indigo)]">{p.replies} replies</p>
            </article>
          ))}
          <div className="card p-6 text-center">
            <h2 className="font-display text-lg font-bold">Official portals</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">Dates, answer keys and counselling — always from the official source.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {OFFICIAL_LINKS.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn-ghost">{l.label} ↗</a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function AboutPage({ ctx }: { ctx: Ctx }) {
  return (
    <PageShell kicker="About" title="Same dream. Better direction." sub="Shikhar — a peak — is what every NEET and JEE aspirant is climbing. We build the path markers.">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <img src={heroImg} alt="Illustration of a student climbing a book-page mountain path toward a saffron sun" className="w-full rounded-[2rem] shadow-xl" />
        <div className="space-y-4 text-lg text-[var(--dim)]">
          <p>Most students do not fail NEET or JEE for lack of effort. They lose marks to scattered resources, untested revision and mocks they never analysed.</p>
          <p>Shikhar Prep connects the five parts that fix that: organised resources, clear guidance, honest mocks, past-paper strategy and a community that answers back.</p>
          <p>Shikhar Prep is an independent study platform. Resources link to official NCERT PDFs, mocks use real previous-year questions, and colleges link to their official websites. Always confirm dates and cut-offs on official portals.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" className="btn-primary" onClick={() => ctx.go("team")}>Meet the team</button>
            <button type="button" className="btn-ghost" onClick={() => ctx.go("contact")}>Talk to us</button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function ContactPage({ ctx }: { ctx: Ctx }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [message, setMessage] = useState("");
  const [error, setError] = useState(""); const [sent, setSent] = useState(false);
  const send = useMutation({
    mutationFn: () => api.sendContact({ name: name.trim(), email: email.trim(), message: message.trim() }),
    onSuccess: () => { setSent(true); ctx.toast("Message sent. We usually reply within two working days."); },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not send. Please check the form."),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes("@") || message.trim().length < 3) { setError("Please add your name, a valid email and a short message."); return; }
    setError(""); send.mutate();
  };
  return (
    <PageShell kicker="Contact" title="Talk to the team" sub="Questions, corrections, or a resource request — we read everything.">
      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
        {sent ? (
          <div className="card p-8 text-center" role="status">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--indigo-soft)] text-[var(--good)]"><Icon d={ICONS.check} /></span>
            <h2 className="mt-4 font-display text-2xl font-bold">Message received</h2>
            <p className="mt-2 text-[var(--dim)]">Thanks, {name.split(" ")[0]}. We will reply to {email} soon.</p>
            <button type="button" className="btn-ghost mt-5" onClick={() => { setSent(false); setMessage(""); }}>Send another</button>
          </div>
        ) : (
          <form className="card p-6 md:p-8" onSubmit={submit} aria-label="Contact form">
            <label className="block text-sm font-semibold" htmlFor="contact-name">Name</label>
            <input id="contact-name" {...FIELDS.sendContact.name} className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} required />
            <label className="mt-4 block text-sm font-semibold" htmlFor="contact-email">Email</label>
            <input id="contact-email" {...FIELDS.sendContact.email} type="email" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <label className="mt-4 block text-sm font-semibold" htmlFor="contact-message">Message</label>
            <textarea id="contact-message" {...FIELDS.sendContact.message} className="input mt-1" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
            {error && <p className="mt-3 text-sm font-medium text-[var(--bad)]" role="alert">{error}</p>}
            <button type="submit" className="btn-primary mt-5" disabled={send.isPending}>{send.isPending ? "Sending…" : "Send message"}</button>
          </form>
        )}
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">Email us directly</h2>
            <p className="mt-2 text-sm text-[var(--dim)]">Use the contact form — messages land directly in the team inbox here, and we usually reply within two working days.</p>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">Before you write</h2>
            <p className="mt-2 text-[var(--dim)]">For exam dates, eligibility and cut-offs, official websites are the source of truth — we are an independent study platform.</p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function LegalPage({ kind }: { kind: "terms" | "privacy" }) {
  const terms = [
    ["Real content, official sources", "Resources link to official NCERT chapter PDFs on ncert.nic.in, mocks use real previous-year questions labelled by exam and year, and colleges are real institutions with reported MBBS intakes. Seat matrices and dates change — the official portals (NTA, JEE Advanced, MCC) are the source of truth."],
    ["Study material", "NCERT PDFs are loaded directly from NCERT\u2019s official website and are not re-hosted here; NCERT textbooks remain NCERT\u2019s copyright. Previous-year questions are shown briefly for study, with exam, year and source."],
    ["Your account", "Your profile stores your name, email, target year and goal college so the dashboard can personalise. Passwords are never stored. The platform is connected to the owner's Firebase project (memories-prince) for public catalog, announcement, community-post and anonymous mock-summary sync under a separate shikharPrep/ namespace; profile emails are not synced."],
    ["Fair use", "Use mocks and resources for your own preparation. Do not present Shikhar Prep as an official NTA, NCERT, IIT or MCC website."],
    ["Official sources", "Independent study platform. Always confirm dates and cut-offs on official websites."],
  ];
  const privacy = [
    ["What we store", "Your profile (name, email, target year, goal college), saved resources, college shortlist, mock attempts, community posts and contact messages."],
    ["Firebase sync", "Public content — the resource/college/team catalog, announcements and community posts — plus anonymous mock-score summaries (no name or email) sync to the owner's Firebase project (memories-prince) under a separate shikharPrep/ namespace. Your profile email is never synced."],
    ["What we never store", "Passwords. Your password is never saved or transmitted; sign-in matches the email on your saved profile. Firebase Authentication sign-in will replace it once a Web app is registered in the Firebase Console."],
    ["How data is used", "Only to power your dashboard, shortlist, saved items and attempt history inside this platform."],
    ["Your choices", "Unsave resources, remove shortlisted colleges, or contact us to delete your profile and messages."],
    ["Catalogue data", "The resource, PYQ and college catalogue contains no personal information about students."],
  ];
  const rows = kind === "terms" ? terms : privacy;
  return (
    <PageShell kicker={kind === "terms" ? "Terms" : "Privacy"} title={kind === "terms" ? "Terms of use" : "Privacy policy"} sub="Plain-language summary.">
      <div className="mx-auto max-w-3xl space-y-4">
        {rows.map(([h, d]) => (
          <article key={h} className="card p-6"><h2 className="font-display text-lg font-bold">{h}</h2><p className="mt-1.5 text-[var(--dim)]">{d}</p></article>
        ))}
      </div>
    </PageShell>
  );
}

function AuthPage({ ctx, mode, onSignedIn }: { ctx: Ctx; mode: "login" | "signup"; onSignedIn: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); const [year, setYear] = useState("2027");
  const [goal, setGoal] = useState(""); const [error, setError] = useState("");
  const upsert = useMutation({
    mutationFn: () => api.upsertProfile({ name: name.trim(), email: email.trim(), targetYear: year, goalCollege: goal.trim() }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["state"] }); onSignedIn(); ctx.toast(`Welcome to Shikhar Prep, ${name.trim().split(" ")[0]}!`); ctx.go("dashboard"); },
    onError: (e) => setError(e instanceof Error ? e.message : "Something went wrong. Please try again."),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { setError("Please enter a valid email address."); return; }
    if (password.length < 6) { setError("Use a password of at least 6 characters (it is never stored)."); return; }
    if (mode === "signup") {
      if (!name.trim()) { setError("Please tell us your name so the dashboard can greet you."); return; }
      upsert.mutate();
    } else {
      const profile = ctx.data.profile;
      if (profile && profile.email.toLowerCase() === email.trim().toLowerCase()) {
        onSignedIn(); ctx.toast(`Welcome back, ${profile.name.split(" ")[0]}!`); ctx.go("dashboard");
      } else {
        setError(profile ? "That email does not match the saved profile. Create an account instead." : "No profile yet — create an account first, it takes ten seconds.");
      }
    }
  };
  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <div className="card p-7 md:p-9">
        <div className="text-center"><Logo size={56} />
          <h1 className="mt-3 text-3xl font-extrabold">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-2 text-[var(--dim)]">{mode === "signup" ? "Save resources, shortlist colleges and track every mock." : "Your dashboard, mocks and shortlist are waiting."}</p>
        </div>
        <form className="mt-7" onSubmit={submit} aria-label={mode === "signup" ? "Sign up form" : "Login form"}>
          {mode === "signup" && (<>
            <label className="block text-sm font-semibold" htmlFor="auth-name">Full name</label>
            <input id="auth-name" {...FIELDS.upsertProfile.name} className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </>)}
          <label className="mt-4 block text-sm font-semibold" htmlFor="auth-email">Email</label>
          <input id="auth-email" {...FIELDS.upsertProfile.email} type="email" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          <label className="mt-4 block text-sm font-semibold" htmlFor="auth-password">Password</label>
          <input id="auth-password" type="password" className="input mt-1" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} required />
          {mode === "signup" && (<>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold" htmlFor="auth-year">Target NEET year</label>
                <select id="auth-year" className="input mt-1" value={year} onChange={(e) => setYear(e.target.value)}>
                  {["2026", "2027", "2028", "2029"].map((y) => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold" htmlFor="auth-goal">Goal college city</label>
                <input id="auth-goal" {...FIELDS.upsertProfile.goalCollege} className="input mt-1" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Delhi" />
              </div>
            </div>
          </>)}
          {error && <p className="mt-4 text-sm font-medium text-[var(--bad)]" role="alert">{error}</p>}
          <button type="submit" className="btn-primary mt-6 w-full" disabled={upsert.isPending}>
            {upsert.isPending ? "Creating…" : mode === "signup" ? "Create account" : "Login"}
          </button>
          <p className="mt-3 text-center text-xs text-[var(--dim)]">Your profile is saved on this platform; your password never is. Firebase project {FIREBASE_CONFIG.projectId} is connected for data sync; Firebase sign-in switches on after a Web app is registered in the Firebase Console.</p>
        </form>
        <p className="mt-5 text-center text-sm text-[var(--dim)]">
          {mode === "signup"
            ? <>Already climbing with us? <button type="button" className="font-semibold text-[var(--indigo)] underline" onClick={() => ctx.go("login")}>Login</button></>
            : <>New here? <button type="button" className="font-semibold text-[var(--indigo)] underline" onClick={() => ctx.go("signup")}>Create account</button></>}
        </p>
      </div>
    </main>
  );
}

function DashboardPage({ ctx, onSignOut }: { ctx: Ctx; onSignOut: () => void }) {
  const profile = ctx.data.profile;
  const saved = ctx.data.resources.filter((r) => r.saved);
  const shortlisted = ctx.data.colleges.filter((c) => c.shortlisted);
  const attempts = ctx.data.attempts;
  const doneTopics = (JSON.parse(localStorage.getItem("shikhar-done") ?? "[]") as string[]).length;
  const totalTopics = SYLLABUS.reduce((n, s) => n + topicCount(s), 0);
  const pct = Math.min(100, Math.round((doneTopics / totalTopics) * 100) + (attempts.length ? 10 : 0));
  if (!ctx.signedIn) {
    return (
      <PageShell kicker="Dashboard" title="Preview only, your data appears after sign in" sub="Create a free account and your dashboard fills with your mocks, saves and shortlist.">
        <div className="card mx-auto max-w-2xl p-8 text-center">
          <Logo size={64} />
          <p className="mt-4 text-[var(--dim)]">Progress ring · recent mocks · saved resources · college shortlist · notifications.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => ctx.go("signup")}>Create account</button>
            <button type="button" className="btn-ghost" onClick={() => ctx.go("login")}>Login</button>
          </div>
        </div>
      </PageShell>
    );
  }
  const best = attempts.reduce((m, a) => Math.max(m, a.maxScore ? a.score / a.maxScore : 0), 0);
  return (
    <PageShell kicker="Dashboard" title={`Namaste, ${profile?.name.split(" ")[0] ?? "Aspirant"}`}
      sub={`Target NEET ${profile?.targetYear ?? "2027"}${profile?.goalCollege ? ` · aiming for ${profile.goalCollege}` : ""}. One honest day at a time.`}>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card flex flex-col items-center p-6 text-center">
          <svg width="150" height="150" viewBox="0 0 140 140" role="img" aria-label={`Progress ring showing ${pct} percent`}>
            <circle cx="70" cy="70" r="58" fill="none" stroke="var(--surface2)" strokeWidth="14" />
            <circle cx="70" cy="70" r="58" fill="none" stroke="#F5A623" strokeWidth="14" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 58}`} strokeDashoffset={`${2 * Math.PI * 58 * (1 - pct / 100)}`} transform="rotate(-90 70 70)" />
            <text x="70" y="76" textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="30" fontWeight="700" fill="var(--text)">{pct}%</text>
          </svg>
          <p className="mt-2 text-sm text-[var(--dim)]">{doneTopics} of {totalTopics} syllabus topics ticked off{attempts.length ? ", plus mock momentum" : ""}.</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => ctx.go("syllabus")}>Continue syllabus</button>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Recent mocks ({attempts.length})</h2>
          {attempts.length === 0
            ? <><p className="mt-2 text-[var(--dim)]">No attempts yet. Your first result card is one mock away.</p>
                <button type="button" className="btn-primary mt-4" onClick={() => ctx.go("mocks")}>Take a mock</button></>
            : <ul className="mt-3 space-y-2 text-sm">{attempts.slice(0, 5).map((a) => (
                <li key={a.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2.5">
                  <span className="flex justify-between gap-2"><span className="font-medium">{a.title}</span><strong>{a.score}/{a.maxScore}</strong></span>
                  <span className="text-[var(--dim)]">{a.accuracy}% accuracy · weak: {a.weakAreas || "—"}</span>
                </li>))}</ul>}
          {attempts.length > 0 && <p className="mt-3 text-sm text-[var(--dim)]">Best score so far: <strong className="text-[var(--text)]">{Math.round(best * 100)}%</strong> of full marks.</p>}
        </div>
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">Saved resources ({saved.length})</h2>
            {saved.length === 0 ? <p className="mt-2 text-sm text-[var(--dim)]">Heart a resource in the library to pin it here.</p>
              : <ul className="mt-3 space-y-2 text-sm">{saved.slice(0, 4).map((r) => (
                  <li key={r.id}><button type="button" className="w-full rounded-xl bg-[var(--surface2)] px-3 py-2.5 text-left font-medium" onClick={() => ctx.preview(r)}>{r.title}</button></li>))}</ul>}
          </div>
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">College shortlist ({shortlisted.length})</h2>
            {shortlisted.length === 0 ? <p className="mt-2 text-sm text-[var(--dim)]">Shortlist a college from the tracker to aim at it here.</p>
              : <ul className="mt-3 space-y-2 text-sm">{shortlisted.map((c) => (
                  <li key={c.id}><button type="button" className="w-full rounded-xl bg-[var(--surface2)] px-3 py-2.5 text-left font-medium" onClick={() => ctx.go("college", String(c.id))}>{c.city} · {c.kind}</button></li>))}</ul>}
          </div>
        </div>
      </div>
      <div className="card mt-5 p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold"><span className="text-[var(--accent)]"><Icon d={ICONS.bell} /></span> Notifications</h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {ctx.data.announcements.slice(0, 3).map((a) => (
            <li key={a.id} className="rounded-2xl bg-[var(--surface2)] p-4"><span className="chip">{a.tag}</span>
              <p className="mt-2 font-semibold">{a.title}</p><p className="text-sm text-[var(--dim)]">{a.body}</p></li>
          ))}
        </ul>
        <button type="button" className="btn-ghost mt-6" onClick={onSignOut}>Sign out</button>
      </div>
    </PageShell>
  );
}

function FirebasePanel({ ctx }: { ctx: Ctx }) {
  const qc = useQueryClient();
  const counts = useQuery({ queryKey: ["firebase-counts"], queryFn: firebaseCounts });
  const sync = useMutation({
    mutationFn: () => firebaseSyncCatalog({
      resources: ctx.data.resources.map(({ saved: _saved, ...r }) => r),
      questions: ctx.data.questions,
      colleges: ctx.data.colleges.map(({ shortlisted: _shortlisted, ...c }) => c),
      team: ctx.data.team,
      announcements: ctx.data.announcements,
    }),
    onSuccess: (c) => {
      ctx.toast(`Catalog synced to Firebase: ${Object.values(c).reduce((a, b) => a + b, 0)} records under ${FIREBASE_NAMESPACE}/catalog.`);
      qc.invalidateQueries({ queryKey: ["firebase-counts"] });
      ctx.firebase.refresh();
    },
    onError: () => ctx.toast("Firebase sync failed. Check the connection and database rules, then retry."),
  });
  const statusColor = ctx.firebase.status === "connected" ? "var(--good)" : ctx.firebase.status === "checking" ? "var(--accent)" : "var(--bad)";
  const countRows: [string, string][] = [
    ["resources", "Catalog resources"], ["questions", "Catalog questions"], ["colleges", "Catalog colleges"],
    ["team", "Catalog team"], ["announcements", "Announcements"], ["communityPosts", "Community posts"],
    ["mockAttempts", "Mock summaries"],
  ];
  return (
    <div className="space-y-5">
      <div className="card p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="pulse-dot h-3 w-3 rounded-full" style={{ background: statusColor }} aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">
            Firebase {ctx.firebase.status === "connected" ? "connected" : ctx.firebase.status === "checking" ? "checking…" : "unreachable"}
          </h2>
          <span className="chip">{FIREBASE_CONFIG.projectId}</span>
          <span className="chip">{FIREBASE_NAMESPACE}/ namespace</span>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]" role="status">{ctx.firebase.detail}</p>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          {([
            ["Project ID", FIREBASE_CONFIG.projectId],
            ["Project number / sender ID", FIREBASE_CONFIG.messagingSenderId],
            ["Realtime Database", FIREBASE_CONFIG.databaseURL],
            ["Storage bucket", FIREBASE_CONFIG.storageBucket],
            ["Auth domain", FIREBASE_CONFIG.authDomain],
            ["Data namespace", `${FIREBASE_NAMESPACE}/ (separate from your other apps)`],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[var(--surface2)] p-3.5">
              <dt className="font-semibold">{k}</dt><dd className="mt-0.5 break-all text-[var(--dim)]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-primary" disabled={sync.isPending} onClick={() => sync.mutate()}>
            {sync.isPending ? "Syncing…" : "Sync catalog to Firebase"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => { ctx.firebase.refresh(); counts.refetch(); }}>
            Check connection again
          </button>
        </div>
        <p className="mt-3 text-sm text-[var(--dim)]">
          Sync publishes resources, questions, colleges, team and announcements to {FIREBASE_NAMESPACE}/catalog.
          New community posts, announcements and anonymous mock summaries mirror automatically.
          Profile emails and passwords never sync.
        </p>
      </div>

      <div className="card p-6 md:p-8">
        <h2 className="font-display text-lg font-bold">Live in Firebase right now</h2>
        {counts.isPending
          ? <p className="mt-2 text-sm text-[var(--dim)]">Reading counts from {FIREBASE_CONFIG.projectId}…</p>
          : <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {countRows.map(([key, label]) => (
                <div key={key} className="rounded-2xl bg-[var(--surface2)] p-4 text-center">
                  <p className="font-display text-2xl font-bold">{counts.data?.[key] ?? "—"}</p>
                  <p className="mt-1 text-xs text-[var(--dim)]">{label}</p>
                </div>
              ))}
            </div>}
      </div>

      <div className="card border-2 !border-[var(--accent)] p-6 md:p-8">
        <h2 className="font-display text-lg font-bold">Two console steps still needed</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--dim)]">
          <li><strong className="text-[var(--text)]">Register a Web app:</strong> Firebase Console → project {FIREBASE_CONFIG.projectId} → Project settings → Add app → Web. The google-services.json you shared registers only the Android app (com.memories), so there is no Web appId yet. Database sync works without it; Analytics, App Check and smooth web sign-in need it.</li>
          <li><strong className="text-[var(--text)]">Enable sign-in:</strong> Firebase Console → Authentication → Sign-in method → enable Email/Password. Then Firebase accounts can replace the profile sign-in.</li>
        </ol>
        <h3 className="mt-5 font-display font-bold">Database rules — please tighten</h3>
        <p className="mt-1.5 text-sm text-[var(--dim)]">
          Your Realtime Database currently allows unauthenticated read/write (verified on the {FIREBASE_NAMESPACE}/ namespace),
          which is why sync works today — and why only public data syncs. Once Email/Password sign-in is on, paste rules like
          these in Firebase Console → Realtime Database → Rules so only signed-in users can write Shikhar Prep data.
          Applying them before sign-in is wired will pause syncing.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-2xl bg-[#141B3A] p-4 text-xs leading-relaxed text-indigo-100">{`{
  "rules": {
    "${FIREBASE_NAMESPACE}": {
      "catalog": { ".read": true, ".write": "auth != null" },
      "announcements": { ".read": true, ".write": "auth != null" },
      "communityPosts": { ".read": true, ".write": "auth != null" },
      "mockAttempts": { ".read": "auth != null", ".write": "auth != null" },
      "connection": { ".read": true, ".write": "auth != null" }
    }
  }
}`}</pre>
      </div>
    </div>
  );
}

function AdminPage({ ctx, initialTab }: { ctx: Ctx; initialTab?: string }) {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["state"] });
  const [tab, setTab] = useState<"resource" | "question" | "team" | "announcement" | "firebase">(
    initialTab === "firebase" ? "firebase" : "resource",
  );
  const [msg, setMsg] = useState("");
  // resource
  const [rTitle, setRTitle] = useState(""); const [rSubject, setRSubject] = useState("Physics");
  const [rChapter, setRChapter] = useState(""); const [rType, setRType] = useState("Notes");
  const [rYear, setRYear] = useState("2026"); const [rDiff, setRDiff] = useState("Medium"); const [rDesc, setRDesc] = useState("");
  // question
  const [qSubject, setQSubject] = useState("Biology"); const [qChapter, setQChapter] = useState("");
  const [qPrompt, setQPrompt] = useState(""); const [qOpts, setQOpts] = useState(["", "", "", ""]);
  const [qAnswer, setQAnswer] = useState(0); const [qExpl, setQExpl] = useState("");
  // team
  const [tName, setTName] = useState(""); const [tRole, setTRole] = useState(""); const [tBio, setTBio] = useState(""); const [tEmail, setTEmail] = useState("");
  // announcement
  const [aTitle, setATitle] = useState(""); const [aBody, setABody] = useState(""); const [aTag, setATag] = useState("Update");

  const done = (m: string) => { setMsg(m); ctx.toast(m); invalidate(); };
  const fail = (e: unknown) => setMsg(e instanceof Error ? e.message : "Could not save. Check the form.");
  const addResource = useMutation({ mutationFn: () => api.adminAddResource({ title: rTitle.trim(), subject: rSubject, chapter: rChapter.trim(), type: rType, year: rYear, difficulty: rDiff, description: rDesc.trim() }), onSuccess: () => { done("Resource added to the library."); setRTitle(""); setRDesc(""); }, onError: fail });
  const addQuestion = useMutation({ mutationFn: () => api.adminAddQuestion({ subject: qSubject, chapter: qChapter.trim(), prompt: qPrompt.trim(), options: qOpts.map((o) => o.trim()), answerIndex: qAnswer, explanation: qExpl.trim() }), onSuccess: () => { done("Question added to the mock bank."); setQPrompt(""); setQOpts(["", "", "", ""]); }, onError: fail });
  const addTeam = useMutation({ mutationFn: () => api.adminAddTeam({ name: tName.trim(), role: tRole.trim(), bio: tBio.trim(), email: tEmail.trim() }), onSuccess: () => { done("Team member added."); setTName(""); setTRole(""); setTEmail(""); }, onError: fail });
  const addAnn = useMutation({
    mutationFn: () => api.adminAddAnnouncement({ title: aTitle.trim(), body: aBody.trim(), tag: aTag.trim() || "Update" }),
    onSuccess: async () => {
      const mirrored = await firebasePush("announcements", { title: aTitle.trim(), body: aBody.trim(), tag: aTag.trim() || "Update", createdAt: new Date().toISOString() });
      done(mirrored
        ? "Announcement published and mirrored to Firebase."
        : "Announcement published here; Firebase mirroring failed — check the Firebase tab and retry sync.");
      setATitle(""); setABody("");
    },
    onError: fail,
  });

  const tabs: [typeof tab, string][] = [["resource", "Upload resource"], ["question", "Add question"], ["team", "Add team member"], ["announcement", "Announcement"], ["firebase", "Firebase"]];
  return (
    <PageShell kicker="Admin panel" title="Keep the library growing" sub="Upload resources, questions and team members. Everything you add appears across the platform instantly.">
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setMsg(""); }}
            className={`rounded-full px-5 py-2.5 font-display font-semibold ${tab === id ? "bg-[#1E2A5E] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{label}</button>
        ))}
      </div>
      {msg && <p className="card mb-5 p-4 font-medium" role="status">{msg}</p>}
      {tab === "firebase" && <FirebasePanel ctx={ctx} />}
      <div className={`card max-w-2xl p-6 md:p-8 ${tab === "firebase" ? "hidden" : ""}`}>
        {tab === "resource" && (
          <form onSubmit={(e) => { e.preventDefault(); if (rTitle.trim().length < 2) { setMsg("Give the resource a title."); return; } addResource.mutate(); }} aria-label="Upload resource form">
            <label className="block text-sm font-semibold" htmlFor="adm-r-title">Title</label>
            <input id="adm-r-title" {...FIELDS.adminAddResource.title} className="input mt-1" value={rTitle} onChange={(e) => setRTitle(e.target.value)} required />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-semibold" htmlFor="adm-r-subject">Subject</label>
                <select id="adm-r-subject" className="input mt-1" value={rSubject} onChange={(e) => setRSubject(e.target.value)}>{["Physics", "Chemistry", "Biology", "Maths"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-semibold" htmlFor="adm-r-type">Type</label>
                <select id="adm-r-type" className="input mt-1" value={rType} onChange={(e) => setRType(e.target.value)}>{["Notes", "Formula sheet", "Practice set", "Flashcards", "PYQ-style set"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-semibold" htmlFor="adm-r-year">Year</label>
                <select id="adm-r-year" className="input mt-1" value={rYear} onChange={(e) => setRYear(e.target.value)}>{["2024", "2025", "2026", "2027"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-semibold" htmlFor="adm-r-diff">Difficulty</label>
                <select id="adm-r-diff" className="input mt-1" value={rDiff} onChange={(e) => setRDiff(e.target.value)}>{["Easy", "Medium", "Hard"].map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-r-chapter">Chapter</label>
            <input id="adm-r-chapter" {...FIELDS.adminAddResource.chapter} className="input mt-1" value={rChapter} onChange={(e) => setRChapter(e.target.value)} />
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-r-desc">Description</label>
            <textarea id="adm-r-desc" {...FIELDS.adminAddResource.description} className="input mt-1" rows={3} value={rDesc} onChange={(e) => setRDesc(e.target.value)} />
            <p className="mt-3 text-xs text-[var(--dim)]">Add resources with a link to the official source — never upload copyrighted papers.</p>
            <button type="submit" className="btn-primary mt-5" disabled={addResource.isPending}>{addResource.isPending ? "Uploading…" : "Upload resource now"}</button>
          </form>
        )}
        {tab === "question" && (
          <form onSubmit={(e) => { e.preventDefault(); if (qPrompt.trim().length < 5 || qOpts.some((o) => !o.trim())) { setMsg("Write the question and all four options."); return; } addQuestion.mutate(); }} aria-label="Add question form">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-semibold" htmlFor="adm-q-subject">Subject</label>
                <select id="adm-q-subject" className="input mt-1" value={qSubject} onChange={(e) => setQSubject(e.target.value)}>{["Physics", "Chemistry", "Biology", "Maths"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-semibold" htmlFor="adm-q-chapter">Chapter</label>
                <input id="adm-q-chapter" {...FIELDS.adminAddQuestion.chapter} className="input mt-1" value={qChapter} onChange={(e) => setQChapter(e.target.value)} /></div>
            </div>
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-q-prompt">Question</label>
            <textarea id="adm-q-prompt" {...FIELDS.adminAddQuestion.prompt} className="input mt-1" rows={3} value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} required />
            {qOpts.map((opt, i) => (
              <div key={i} className="mt-3 flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-sm font-semibold">
                  <input type="radio" name="adm-q-answer" className="h-4 w-4 accent-[#F5A623]" checked={qAnswer === i} onChange={() => setQAnswer(i)} />
                  {"ABCD"[i]}
                </label>
                <label className="sr-only" htmlFor={`adm-q-opt-${i}`}>Option {"ABCD"[i]}</label>
                <input id={`adm-q-opt-${i}`} className="input" value={opt} required
                  onChange={(e) => setQOpts((o) => o.map((v, j) => (j === i ? e.target.value : v)))} placeholder={`Option ${"ABCD"[i]}${qAnswer === i ? " (correct)" : ""}`} />
              </div>
            ))}
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-q-expl">Explanation</label>
            <textarea id="adm-q-expl" {...FIELDS.adminAddQuestion.explanation} className="input mt-1" rows={2} value={qExpl} onChange={(e) => setQExpl(e.target.value)} />
            <button type="submit" className="btn-primary mt-5" disabled={addQuestion.isPending}>{addQuestion.isPending ? "Saving…" : "Add question"}</button>
          </form>
        )}
        {tab === "team" && (
          <form onSubmit={(e) => { e.preventDefault(); if (!tName.trim() || !tRole.trim() || !tEmail.includes("@")) { setMsg("Add a name, role and valid email."); return; } addTeam.mutate(); }} aria-label="Add team member form">
            <label className="block text-sm font-semibold" htmlFor="adm-t-name">Name</label>
            <input id="adm-t-name" {...FIELDS.adminAddTeam.name} className="input mt-1" value={tName} onChange={(e) => setTName(e.target.value)} required />
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-t-role">Role</label>
            <input id="adm-t-role" {...FIELDS.adminAddTeam.role} className="input mt-1" value={tRole} onChange={(e) => setTRole(e.target.value)} required />
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-t-email">Email</label>
            <input id="adm-t-email" {...FIELDS.adminAddTeam.email} type="email" className="input mt-1" value={tEmail} onChange={(e) => setTEmail(e.target.value)} required />
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-t-bio">Bio</label>
            <textarea id="adm-t-bio" {...FIELDS.adminAddTeam.bio} className="input mt-1" rows={3} value={tBio} onChange={(e) => setTBio(e.target.value)} />
            <button type="submit" className="btn-primary mt-5" disabled={addTeam.isPending}>{addTeam.isPending ? "Saving…" : "Add team member"}</button>
          </form>
        )}
        {tab === "announcement" && (
          <form onSubmit={(e) => { e.preventDefault(); if (aTitle.trim().length < 3 || aBody.trim().length < 3) { setMsg("Write a title and a short body."); return; } addAnn.mutate(); }} aria-label="Publish announcement form">
            <label className="block text-sm font-semibold" htmlFor="adm-a-title">Title</label>
            <input id="adm-a-title" {...FIELDS.adminAddAnnouncement.title} className="input mt-1" value={aTitle} onChange={(e) => setATitle(e.target.value)} required />
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-a-tag">Tag</label>
            <input id="adm-a-tag" {...FIELDS.adminAddAnnouncement.tag} className="input mt-1" value={aTag} onChange={(e) => setATag(e.target.value)} />
            <label className="mt-4 block text-sm font-semibold" htmlFor="adm-a-body">Body</label>
            <textarea id="adm-a-body" {...FIELDS.adminAddAnnouncement.body} className="input mt-1" rows={3} value={aBody} onChange={(e) => setABody(e.target.value)} required />
            <button type="submit" className="btn-primary mt-5" disabled={addAnn.isPending}>{addAnn.isPending ? "Publishing…" : "Publish announcement"}</button>
          </form>
        )}
      </div>
      <div className="mt-8 grid gap-4 text-center sm:grid-cols-4">
        {[[ctx.data.resources.length, "resources"], [ctx.data.questions.length, "questions"], [ctx.data.team.length, "team members"], [ctx.data.attempts.length, "mock attempts"]].map(([n, l]) => (
          <div key={l} className="card p-5"><p className="font-display text-3xl font-bold">{n}</p><p className="text-sm text-[var(--dim)]">{l}</p></div>
        ))}
      </div>
    </PageShell>
  );
}

/* ---------- app shell ---------- */

export function App() {
  const qc = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [page, setPage] = useState<Page>("home");
  const [param, setParam] = useState<string | undefined>(undefined);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("shikhar-theme") as Theme) || "light");
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("shikhar-lang") as Lang) || "en");
  const [loading, setLoading] = useState(true);
  const [palette, setPalette] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [previewRes, setPreviewRes] = useState<Resource | null>(null);
  const [signedIn, setSignedIn] = useState(() => localStorage.getItem("shikhar-signed-in") === "1");
  const [fbStatus, setFbStatus] = useState<FirebaseStatus>("checking");
  const [fbDetail, setFbDetail] = useState(`Checking Firebase project ${FIREBASE_CONFIG.projectId}…`);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshFirebase = () => {
    setFbStatus("checking");
    void firebasePing().then(({ status, detail }) => { setFbStatus(status); setFbDetail(detail); });
  };
  useEffect(() => { refreshFirebase(); }, []);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 1100); return () => clearTimeout(t); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("shikhar-theme", theme); }, [theme]);
  useEffect(() => { localStorage.setItem("shikhar-lang", lang); document.documentElement.lang = lang === "hi" ? "hi" : "en"; }, [lang]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") { setPalette(false); setPreviewRes(null); setMoreOpen(false); setMobileMenu(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3600);
  };
  const go = (p: Page, param?: string) => {
    setPage(p); setParam(param); setMobileMenu(false); setMoreOpen(false); setPalette(false);
    window.scrollTo({ top: 0 });
  };
  const invalidate = () => qc.invalidateQueries({ queryKey: ["state"] });
  const toggleSavedM = useMutation({
    mutationFn: (id: number) => api.toggleSaved({ resourceId: id }),
    onSuccess: (r) => { invalidate(); toast(r.saved ? "Saved to your dashboard." : "Removed from saved resources."); },
    onError: () => toast("Could not update saved resources. Please retry."),
  });
  const toggleShortM = useMutation({
    mutationFn: (id: number) => api.toggleShortlist({ collegeId: id }),
    onSuccess: (r) => { invalidate(); toast(r.shortlisted ? "Added to your college shortlist." : "Removed from your shortlist."); },
    onError: () => toast("Could not update your shortlist. Please retry."),
  });

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#1E2A5E] text-white" role="status" aria-label="Loading Shikhar Prep">
        <Logo size={96} />
        <p className="mt-4 font-display text-3xl font-extrabold tracking-tight">Shikhar <span className="text-[var(--accent)]">Prep</span></p>
        <p className="mt-1 text-indigo-200">Same dream. Better direction.</p>
        <div className="mt-7 h-1.5 w-44 overflow-hidden rounded-full bg-white/20">
          <div className="bar-fill h-full bg-[var(--accent)]" style={{ width: "100%" }} />
        </div>
      </div>
    );
  }
  if (state.isPending) return <main className="mx-auto max-w-2xl px-4 py-20 text-center text-[var(--dim)]">Loading your climb…</main>;
  if (state.error || !state.data) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Logo size={64} />
        <h1 className="mt-4 text-2xl font-bold">We hit a rough patch</h1>
        <p className="mt-2 text-[var(--dim)]">Shikhar Prep could not load its data just now.</p>
        <button type="button" className="btn-primary mt-5" onClick={() => state.refetch()}>Try again</button>
      </main>
    );
  }

  const data = state.data;
  const t = STR[lang];
  const ctx: Ctx = {
    data, go, lang, toast, signedIn,
    toggleSaved: (id) => toggleSavedM.mutate(id),
    toggleShortlist: (id) => toggleShortM.mutate(id),
    preview: (r) => setPreviewRes(r),
    firebase: { status: fbStatus, detail: fbDetail, refresh: refreshFirebase },
  };
  const navItems: [Page, string][] = [
    ["reader", t.reader], ["syllabus", t.syllabus], ["resources", t.resources],
    ["lectures", t.lectures], ["mocks", t.mocks], ["live", t.live], ["colleges", t.colleges],
  ];
  const moreItems: [Page, string][] = [["community", t.community], ["about", t.about], ["team", "Team"], ["contact", t.contact], ["admin", "Admin panel"]];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-bold">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/92 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-[90rem] items-center gap-1.5 px-3 py-2.5">
          <button type="button" className="flex items-center gap-2" onClick={() => go("home")} aria-label="Shikhar Prep home">
            <Logo size={38} />
            <span className="font-display text-base leading-none font-extrabold whitespace-nowrap sm:text-lg">Shikhar <span className="text-[#C77F0A]">Prep</span>
              <span className="block text-[10px] font-semibold tracking-widest text-[var(--dim)] uppercase">NEET · JEE</span></span>
          </button>
          <nav className="ml-3 hidden items-center gap-0.5 xl:flex" aria-label="Primary">
            {navItems.map(([p, label]) => (
              <button key={p} type="button" onClick={() => go(p)} aria-current={page === p ? "page" : undefined}
                className={`rounded-full px-2 py-2 text-[13px] font-semibold whitespace-nowrap ${page === p ? "bg-[var(--indigo-soft)] text-[var(--indigo)]" : "text-[var(--dim)] hover:text-[var(--text)]"}`}>{label}</button>
            ))}
            <div className="relative">
              <button type="button" className="rounded-full px-2 py-2 text-[13px] font-semibold text-[var(--dim)] hover:text-[var(--text)]"
                aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>{t.more} ▾</button>
              {moreOpen && (
                <div className="card absolute top-full right-0 z-50 mt-1 w-48 p-2" role="menu" aria-label="More pages">
                  {moreItems.map(([p, label]) => (
                    <button key={p} type="button" role="menuitem" onClick={() => go(p)}
                      className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold hover:bg-[var(--surface2)]">{label}</button>
                  ))}
                </div>
              )}
            </div>
          </nav>
          <span className="flex-1" />
          <button type="button" className="btn-ghost !px-3.5 !py-2 text-sm" onClick={() => setPalette(true)} aria-label="Open search (Ctrl K)">
            <Icon d={ICONS.search} /> <span className="hidden 2xl:inline">{t.search}</span>
            <kbd className="hidden rounded bg-[var(--surface2)] px-1.5 text-[11px] 2xl:inline">Ctrl K</kbd>
          </button>
          <label className="sr-only" htmlFor="theme-picker">Theme</label>
          <select id="theme-picker" className="input nav-optional !w-[7.2rem] !px-2 !py-2 text-[13px] font-semibold" value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
            <option value="light">☀ Light</option>
            <option value="dark">🌙 Dark</option>
            <option value="midnight">✦ Midnight Peak</option>
          </select>
          <button type="button" className="btn-ghost nav-optional !px-3 !py-2 text-[13px]" aria-label={lang === "en" ? "Switch to Hindi" : "Switch to English"}
            onClick={() => { setLang(lang === "en" ? "hi" : "en"); toast(lang === "en" ? "हिंदी में स्वागत है!" : "Welcome back to English!"); }}>
            {lang === "en" ? "हिंदी" : "English"}
          </button>
          {signedIn
            ? <button type="button" className="btn-primary hide-mobile !px-3.5 !py-2 text-[13px] whitespace-nowrap sm:inline-flex" onClick={() => go("dashboard")}>{t.dashboard}</button>
            : <>
                <button type="button" className="btn-ghost hide-mobile !px-3.5 !py-2 text-[13px] whitespace-nowrap sm:inline-flex" onClick={() => go("login")}>{t.login}</button>
                <button type="button" className="btn-primary hide-mobile !px-3.5 !py-2 text-[13px] whitespace-nowrap md:inline-flex" onClick={() => go("signup")}>{t.create}</button>
              </>}
          <button type="button" className="btn-ghost menu-btn !px-3 !py-2" aria-label={mobileMenu ? "Close menu" : "Open menu"} aria-expanded={mobileMenu}
            onClick={() => setMobileMenu((m) => !m)}>{mobileMenu ? "✕" : "☰"}</button>
        </div>
        {mobileMenu && (
          <nav className="border-t border-[var(--border)] px-4 py-3 xl:hidden" aria-label="Mobile">
            <div className="mb-3 flex items-center gap-2">
              <label className="text-sm font-semibold" htmlFor="theme-picker-mobile">Theme</label>
              <select id="theme-picker-mobile" className="input !w-auto flex-1 !py-2 text-sm font-semibold" value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
                <option value="light">☀ Light</option>
                <option value="dark">🌙 Dark</option>
                <option value="midnight">✦ Midnight Peak</option>
              </select>
              <button type="button" className="btn-ghost !py-2 text-sm" aria-label={lang === "en" ? "Switch to Hindi" : "Switch to English"}
                onClick={() => setLang(lang === "en" ? "hi" : "en")}>{lang === "en" ? "हिंदी" : "English"}</button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[...navItems, ...moreItems].map(([p, label]) => (
                <button key={p} type="button" onClick={() => go(p)}
                  className={`rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${page === p ? "bg-[var(--indigo-soft)] text-[var(--indigo)]" : "bg-[var(--surface2)]"}`}>{label}</button>
              ))}
              {signedIn
                ? <button type="button" className="rounded-xl bg-[var(--accent)] px-3 py-2.5 text-left text-sm font-bold text-[var(--on-accent)]" onClick={() => go("dashboard")}>{t.dashboard}</button>
                : <>
                    <button type="button" className="rounded-xl bg-[var(--surface2)] px-3 py-2.5 text-left text-sm font-semibold" onClick={() => go("login")}>{t.login}</button>
                    <button type="button" className="rounded-xl bg-[var(--accent)] px-3 py-2.5 text-left text-sm font-bold text-[var(--on-accent)]" onClick={() => go("signup")}>{t.create}</button>
                  </>}
            </div>
          </nav>
        )}
      </header>

      <div id="main-content">
        {page === "home" && <HomePage ctx={ctx} />}
        {page === "features" && <FeaturesPage ctx={ctx} />}
        {page === "syllabus" && <SyllabusPage key={param ?? "all"} ctx={ctx} initial={param} />}
        {page === "reader" && <NcertReaderPage key={param ?? "reader"} ctx={ctx} initial={param} />}
        {page === "resources" && (
          <PageShell kicker="Resource library" title="Official NCERT PDFs & exam portals" sub="Search and filter by type, subject and year. Open a chapter in the NCERT Reader, or jump to the official source.">
            <ResourceLibrary ctx={ctx} />
          </PageShell>
        )}
        {page === "lectures" && <LecturesPage ctx={ctx} />}
        {page === "mocks" && <MocksPage ctx={ctx} />}
        {page === "live" && <LiveTestsPage ctx={ctx} />}
        {page === "colleges" && (
          <PageShell kicker="Colleges" title="College tracker" sub="Real medical colleges on a map of India, with approximate MBBS intakes, official websites, compare and shortlist.">
            <CollegeTracker ctx={ctx} />
          </PageShell>
        )}
        {page === "college" && <CollegeDetailPage ctx={ctx} id={param} />}
        {page === "community" && <CommunityPage ctx={ctx} />}
        {page === "about" && <AboutPage ctx={ctx} />}
        {page === "team" && (
          <PageShell kicker="Team" title="Meet the team" sub="The mentors behind Shikhar Prep, as they introduce themselves.">
            <TeamCarousel ctx={ctx} />
            <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
              {data.team.map((m) => (
                <article key={m.id} className="card p-5 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#1E2A5E] to-[#3E5BDB] font-display text-xl font-bold text-white" aria-hidden="true">{m.initials}</div>
                  <h2 className="mt-3 font-display font-bold">{m.name}</h2>
                  <p className="text-sm font-semibold text-[#C77F0A]">{m.role}</p>
                  <a className="mt-2 inline-block text-sm font-semibold text-[var(--indigo)] underline" href={`mailto:${m.email}`}>{m.email}</a>
                </article>
              ))}
            </div>
          </PageShell>
        )}
        {page === "contact" && <ContactPage ctx={ctx} />}
        {page === "terms" && <LegalPage kind="terms" />}
        {page === "privacy" && <LegalPage kind="privacy" />}
        {page === "login" && <AuthPage ctx={ctx} mode="login" onSignedIn={() => { setSignedIn(true); localStorage.setItem("shikhar-signed-in", "1"); }} />}
        {page === "signup" && <AuthPage ctx={ctx} mode="signup" onSignedIn={() => { setSignedIn(true); localStorage.setItem("shikhar-signed-in", "1"); }} />}
        {page === "dashboard" && <DashboardPage ctx={ctx} onSignOut={() => { setSignedIn(false); localStorage.removeItem("shikhar-signed-in"); toast("Signed out. See you at the next base camp."); go("home"); }} />}
        {page === "admin" && <AdminPage key={param ?? "default"} ctx={ctx} initialTab={param} />}
      </div>

      <footer className="bg-[#141B3A] text-indigo-100">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5"><Logo size={42} />
              <span className="font-display text-xl font-extrabold text-white">Shikhar <span className="text-[var(--accent)]">Prep</span></span></div>
            <p className="mt-3 max-w-xs text-sm text-indigo-200">Same dream. Better direction. NCERT reader, PYQs, mocks and community for NEET UG and JEE aspirants — including Maths for JEE Main & Advanced.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {OFFICIAL_LINKS.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
                  className="rounded-full border border-white/30 px-3.5 py-1.5 text-sm font-semibold">{l.label} ↗</a>
              ))}
            </div>
          </div>
          {([
            ["Prepare", [["reader", "NCERT Reader"], ["syllabus", "Syllabus"], ["resources", "Resources"], ["lectures", "Lectures"], ["mocks", "Mocks"], ["live", "Exam Calendar"]]],
            ["Explore", [["features", "Features"], ["colleges", "Colleges"], ["community", "Community"], ["about", "About"], ["team", "Team"]]],
            ["Account", [["login", "Login"], ["signup", "Create account"], ["dashboard", "Dashboard"], ["contact", "Contact"], ["admin", "Admin panel"]]],
          ] as [string, [Page, string][]][]).map(([col, links]) => (
            <nav key={col} aria-label={`Footer ${col}`}>
              <h2 className="font-display font-bold text-white">{col}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {links.map(([p, label]) => (
                  <li key={p + label}><button type="button" className="py-0.5 hover:text-[var(--accent)]" onClick={() => go(p)}>{label}</button></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-5 text-sm text-indigo-200">
            <p>© {new Date().getFullYear()} Shikhar Prep. NCERT PDFs © NCERT, loaded from ncert.nic.in.</p>
            <button type="button" className="underline" onClick={() => go("terms")}>Terms</button>
            <button type="button" className="underline" onClick={() => go("privacy")}>Privacy</button>
            <p className="flex w-full items-center gap-2 font-medium text-indigo-100" role="status">
              <span className="pulse-dot h-2.5 w-2.5 shrink-0 rounded-full" aria-hidden="true"
                style={{ background: fbStatus === "connected" ? "#4ADE80" : fbStatus === "checking" ? "#F5A623" : "#F87171" }} />
              {fbStatus === "connected"
                ? `Firebase connected · project ${FIREBASE_CONFIG.projectId} · ${FIREBASE_NAMESPACE}/ namespace`
                : fbStatus === "checking"
                  ? `Connecting to Firebase project ${FIREBASE_CONFIG.projectId}…`
                  : `Firebase unreachable right now · project ${FIREBASE_CONFIG.projectId} (site keeps working locally)`}
              <button type="button" className="underline" onClick={() => go("admin", "firebase")}>Details</button>
            </p>
            <p className="w-full font-medium text-indigo-100">Independent study platform. Always confirm dates and cut-offs on official websites.</p>
          </div>
        </div>
      </footer>

      {palette && <CommandPalette ctx={ctx} close={() => setPalette(false)} />}
      {previewRes && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="preview-title">
          <div className="card max-h-[88vh] w-full max-w-lg overflow-y-auto p-6 md:p-8">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)]"><SubjectIcon subject={previewRes.subject} /></span>
              <button type="button" className="btn-ghost !px-3.5" aria-label="Close preview" onClick={() => setPreviewRes(null)}>✕</button>
            </div>
            <h2 id="preview-title" className="mt-4 font-display text-2xl font-bold">{previewRes.title}</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">{previewRes.subject} · {previewRes.chapter}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="chip">{previewRes.type}</span><span className="chip">{previewRes.year}</span>
              <span className="chip">{previewRes.difficulty}</span>{previewRes.pages > 0 && <span className="chip">{previewRes.pages} pages</span>}
              {previewRes.subject === "Maths" && <span className="chip !bg-[var(--accent)] !text-[var(--on-accent)]">JEE Main / Advanced</span>}
            </div>
            <p className="mt-4 text-[var(--dim)]">{previewRes.description}</p>
            {previewRes.preview.startsWith("http") && (
              <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-5">
                <p className="text-xs font-bold tracking-wide text-[#C77F0A] uppercase">Official source</p>
                <p className="mt-2 break-all leading-relaxed">{previewRes.preview}</p>
                <p className="mt-3 text-sm text-[var(--dim)]">Loaded directly from the official website — Shikhar Prep does not re-host NCERT PDFs.</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              {previewRes.preview.startsWith("http") && (
                <a className="btn-primary" href={previewRes.preview} target="_blank" rel="noopener noreferrer">Open official PDF / portal ↗</a>
              )}
              <button type="button" className="btn-ghost" onClick={() => { setPreviewRes(null); go("reader", previewRes.subject); }}>Open in NCERT Reader</button>
              <button type="button" className="btn-ghost" aria-pressed={previewRes.saved}
                onClick={() => { ctx.toggleSaved(previewRes.id); setPreviewRes({ ...previewRes, saved: !previewRes.saved }); }}>
                {previewRes.saved ? "Saved ✓" : "Save resource"}
              </button>
            </div>
          </div>
        </div>
      )}
      {toastMsg && (
        <div className="fixed inset-x-4 bottom-safe-offset-4 z-[55] mx-auto w-fit max-w-md rounded-full bg-[#1E2A5E] px-5 py-3 text-center text-sm font-semibold text-white shadow-2xl" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

function CommandPalette({ ctx, close }: { ctx: Ctx; close: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const items = useMemo(() => {
    const pages: { label: string; hint: string; run: () => void }[] = [
      ["Home", "Page", "home"], ["Features", "Page", "features"], ["Syllabus", "Page", "syllabus"],
      ["Resources", "Page", "resources"], ["Lectures", "Page", "lectures"], ["Mocks", "Page", "mocks"],
      ["Exam Calendar", "Page", "live"], ["NCERT Reader", "Page", "reader"], ["Colleges", "Page", "colleges"], ["Community", "Page", "community"],
      ["About", "Page", "about"], ["Team", "Page", "team"], ["Contact", "Page", "contact"],
      ["Dashboard", "Page", "dashboard"], ["Login", "Account", "login"], ["Create account", "Account", "signup"],
      ["Admin panel", "Admin", "admin"], ["Terms", "Legal", "terms"], ["Privacy", "Legal", "privacy"],
    ].map(([label, hint, p]) => ({ label: label ?? "", hint: hint ?? "", run: () => ctx.go((p ?? "home") as Page) }));
    const resources = ctx.data.resources.map((r) => ({ label: r.title, hint: `${r.subject} resource`, run: () => { close(); ctx.preview(r); } }));
    const colleges = ctx.data.colleges.map((c) => ({ label: `${c.city} college`, hint: "College tracker", run: () => ctx.go("college", String(c.id)) }));
    const chapters = SYLLABUS.flatMap((s) => s.chapters.map((c) => ({ label: c.name, hint: `${s.subject} syllabus`, run: () => ctx.go("syllabus", s.subject) })));
    return [...pages, ...resources, ...colleges, ...chapters];
  }, [ctx, close]);
  const filtered = items.filter((i) => (i.label + i.hint).toLowerCase().includes(q.toLowerCase())).slice(0, 9);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Command palette search"
      onClick={close}>
      <div className="card w-full max-w-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-5">
          <span className="text-[var(--dim)]"><Icon d={ICONS.search} /></span>
          <label className="sr-only" htmlFor="palette-input">Search pages, resources, colleges and chapters</label>
          <input id="palette-input" ref={inputRef} className="w-full bg-transparent py-4 text-lg outline-none"
            placeholder="Search pages, resources, colleges, chapters…" value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === "Enter") { const item = filtered[active]; if (item) item.run(); }
            }} />
          <kbd className="rounded bg-[var(--surface2)] px-2 py-0.5 text-xs text-[var(--dim)]">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Search results">
          {filtered.length === 0 && <li className="px-4 py-6 text-center text-[var(--dim)]">No matches for “{q}”. Try “mock”, “optics” or “Delhi”.</li>}
          {filtered.map((item, i) => (
            <li key={item.label + item.hint}>
              <button type="button" role="option" aria-selected={i === active} onClick={item.run} onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left ${i === active ? "bg-[var(--indigo-soft)]" : ""}`}>
                <span className="font-medium">{item.label}</span>
                <span className="shrink-0 text-xs font-semibold text-[var(--dim)]">{item.hint}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t border-[var(--border)] px-5 py-2.5 text-xs text-[var(--dim)]">↑↓ to move · Enter to open · Ctrl/Cmd + K anywhere</p>
      </div>
    </div>
  );
}
