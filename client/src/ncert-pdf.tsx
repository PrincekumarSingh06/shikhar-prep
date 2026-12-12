/* In-app NCERT PDF page with PYQ paragraph highlighting.
 *
 * Rendering method (changed 2026-12-12 after the Google Docs viewer failed
 * on the student's Android phone with "Could not preview the file"): the
 * chapter PDF is fetched live from ncert.nic.in through the app server and
 * rendered in-app by the SDK's PdfViewer (PDF.js to canvas — no iframe, no
 * external viewer). The server also extracts each page's text lines with
 * positions; for every PYQ asked from the open page we find its paragraph
 * in those lines, expand to the whole paragraph block, and paint a
 * translucent amber highlight with an exam label directly over the
 * rendered page, glued to the canvas by measuring it.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { PdfViewer } from "@hatch/space-sdk/pdf";

export interface PdfHighlight {
  id: string;
  /** Label shown on the highlight, e.g. "PYQ · NEET UG 2024 · Lac operon". */
  label: string;
  /** Verbatim-ish phrases expected in the NCERT paragraph (best first). */
  phrases: string[];
  /** Fallback keywords, weighted: earlier = more important. */
  keywords: string[];
  /** NCERT section number (e.g. "4.8") — heading fallback when the PDF text
   *  layer is garbled (some Chemistry chapters) or phrases do not match. */
  sectionNo?: string;
  /** The PYQ the student explicitly tapped — deeper highlight + scroll to it. */
  strong?: boolean;
}

export interface PdfTextLine { t: string; x: number; y: number; w: number; h: number; f: number }
export interface PdfPageLines { width: number; height: number; lines: PdfTextLine[] }

interface HighlightRect {
  id: string;
  label: string;
  strong: boolean;
  matched: boolean;
  /** Percent-of-page rects, one per highlighted line. */
  rects: { left: number; top: number; width: number; height: number }[];
  topPct: number;
}

const normalize = (s: string) =>
  s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9%+]+/g, " ").replace(/\s+/g, " ").trim();

/** Expand a matched line to its full paragraph block. NCERT body text sits
 *  in one column (left margin alternates by page) and each new paragraph
 *  starts indented, which gives exact paragraph boundaries. */
function paragraphLines(lines: PdfTextLine[], matchIdx: number, pageWidth: number): PdfTextLine[] {
  const match = lines[matchIdx];
  if (!match) return [];
  // Matched a section heading: highlight it plus the paragraph under it.
  if (match.f >= 11.8) {
    const out = [match];
    let columnX = Infinity;
    for (let i = matchIdx + 1; i < lines.length && out.length < 10; i++) {
      const l = lines[i];
      if (!l || l.f >= 11.8) break;
      if (l.f < 9) continue;
      const prev = out[out.length - 1] ?? match;
      if (out.length > 1 && l.y - (prev.y + prev.h) > 16) break;
      // An indented line starts the next paragraph — stop before it so the
      // section block stays heading + first paragraph only.
      if (out.length > 2 && l.x > columnX + 11) break;
      columnX = Math.min(columnX, l.x);
      out.push(l);
      if (l.x + l.w < pageWidth * 0.55 && l.t.trim().length < 60 && out.length > 3) break;
    }
    return out;
  }
  const body = match.f;
  // Column left edge: the most common x among nearby body lines.
  const near = lines.slice(Math.max(0, matchIdx - 14), matchIdx + 15)
    .filter((l) => Math.abs(l.f - body) <= 1.6);
  const columnX = near.length ? Math.min(...near.map((l) => l.x)) : match.x;
  const isBodyLine = (l: PdfTextLine) =>
    Math.abs(l.f - body) <= 1.6 && l.t.trim().length > 1 && Math.abs(l.x - columnX) <= 30;
  const isIndentedStart = (l: PdfTextLine) => l.x > columnX + 11;
  const isShortLastLine = (l: PdfTextLine) =>
    l.x + l.w < columnX + (pageWidth - columnX) * 0.55 && l.t.trim().length < 60;
  let start = matchIdx;
  while (start > 0 && matchIdx - start < 12) {
    const cur = lines[start];
    const above = lines[start - 1];
    if (!cur || !above || !isBodyLine(above)) break;
    if (isIndentedStart(cur) && start === matchIdx && above.f <= body + 0.6) break; // match starts the paragraph
    if (cur.y - (above.y + above.h) > body * 1.15) break; // paragraph/figure gap
    if (isShortLastLine(above)) break;
    start -= 1;
    if (isIndentedStart(lines[start] ?? cur)) break; // reached paragraph's first line
  }
  let end = matchIdx;
  while (end < lines.length - 1 && end - matchIdx < 12) {
    const cur = lines[end];
    const below = lines[end + 1];
    if (!cur || !below || !isBodyLine(below)) break;
    if (below.y - (cur.y + cur.h) > body * 1.15) break;
    if (isIndentedStart(below)) break; // next paragraph begins
    if (end > matchIdx && isShortLastLine(cur)) break;
    end += 1;
    if (isShortLastLine(below)) break;
  }
  return lines.slice(start, end + 1);
}

function findHighlight(pageLines: PdfPageLines, spec: PdfHighlight, phraseOnly = false, allowSection = true): HighlightRect {
  const { lines, width, height } = pageLines;
  const normLines = lines.map((l) => normalize(l.t));
  let matchIdx = -1;

  // 1) Exact phrase in a line (preferred), or spanning two adjacent lines.
  //    Running headers/footers are never the paragraph being asked from.
  const isChrome = (i: number) => {
    const l = lines[i];
    return !l || l.y < 48 || l.y > height - 48;
  };
  // Contents-list entries look like headings but sit in small type; the
  // real paragraph is never in the contents list.
  const isContentsLike = (i: number) => {
    const l = lines[i];
    return !!l && l.f <= 10.6 && l.t.trim().length < 72 && /^\d+(\.\d+)+\s+\S/.test(l.t.trim());
  };
  outer: for (const phrase of spec.phrases) {
    const p = normalize(phrase);
    if (p.length < 4) continue;
    for (let i = 0; i < normLines.length; i++) {
      if (!isChrome(i) && !isContentsLike(i) && normLines[i]?.includes(p)) { matchIdx = i; break outer; }
    }
    for (let i = 0; i < normLines.length; i++) {
      if (!isChrome(i) && !isContentsLike(i) && `${normLines[i] ?? ""} ${normLines[i + 1] ?? ""}`.includes(p)) { matchIdx = i; break outer; }
    }
  }

  // 2) Keyword scoring per line (earlier keywords and long, distinctive
  //    words weigh more). The line must contain the distinctive word of the
  //    first search phrase — otherwise a wrong page (e.g. while paging)
  //    could earn a misleading highlight from common words alone.
  if (matchIdx < 0 && !phraseOnly && spec.keywords.length > 0) {
    const distinctive = normalize(spec.phrases[0] ?? "").split(" ")
      .find((w) => w.length >= 5);
    let bestScore = 0;
    for (let i = 0; i < normLines.length; i++) {
      const line = normLines[i] ?? "";
      if (line.length < 8 || isChrome(i)) continue;
      if (distinctive && !line.includes(distinctive)) continue;
      let score = 0;
      spec.keywords.forEach((kw, rank) => {
        const k = normalize(kw);
        if (k.length >= 4 && line.includes(k)) {
          score += (spec.keywords.length - rank) * Math.min(k.length, 12);
        }
      });
      if (score > bestScore) { bestScore = score; matchIdx = i; }
    }
    if (bestScore < 18) matchIdx = -1; // require a real signal
  }

  // 3) Section-heading fallback: digits extract cleanly even where the
  //    chapter's text layer garbles letters (some Chemistry PDFs).
  if (matchIdx < 0 && allowSection && spec.sectionNo) {
    const wanted = spec.sectionNo.split(".").join(" ");
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (!l || isChrome(i) || isContentsLike(i)) continue;
      const norm = normLines[i] ?? "";
      if (norm === wanted || norm.startsWith(`${wanted} `)) { matchIdx = i; break; }
    }
  }

  if (matchIdx < 0) {
    return { id: spec.id, label: spec.label, strong: !!spec.strong, matched: false, rects: [], topPct: 0 };
  }
  const para = paragraphLines(lines, matchIdx, width);
  const rects = para.map((l) => ({
    left: Math.max(0, ((l.x - 3) / width) * 100),
    top: Math.max(0, ((l.y - 1.5) / height) * 100),
    width: Math.min(100, ((l.w + 6) / width) * 100),
    height: ((l.h + 3) / height) * 100,
  }));
  return { id: spec.id, label: spec.label, strong: !!spec.strong, matched: true, rects, topPct: rects[0]?.top ?? 0 };
}

/** Find which PDF page (1-based) a highlight's phrase appears on, searching
 *  the extracted text of the whole chapter. Used for PYQs whose printed
 *  NCERT page is not verified yet — the paragraph itself tells us the page.
 *  Phrase matches only, so a stray keyword cannot send the student to the
 *  wrong page. Returns null when no phrase is found. */
export function findHighlightPage(pages: PdfPageLines[], spec: PdfHighlight): number | null {
  // Phrase first across the whole chapter (the exact paragraph), then the
  // section heading as a fallback.
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    if (page && findHighlight(page, spec, true, false).matched) return i + 1;
  }
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    if (page && findHighlight(page, spec, true, true).matched) return i + 1;
  }
  return null;
}

export function NcertPdfPage({
  dataBase64, page, totalPages, pageLines, highlights, focusNonce, ariaLabel,
  onTotalPages, onPageChange,
}: {
  dataBase64: string;
  page: number;
  totalPages: number;
  /** Text lines for the current page (from the server extraction). */
  pageLines: PdfPageLines | null;
  highlights: PdfHighlight[];
  /** Bump to scroll the strong highlight into view. */
  focusNonce: number;
  ariaLabel: string;
  onTotalPages: (n: number) => void;
  onPageChange: (p: number) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const viewerPageRef = useRef(page); // page PdfViewer is actually showing
  const expectedRef = useRef<number | null>(null); // page we asked it to go to
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mount, setMount] = useState({ page, nonce: 0 }); // remount target for far jumps
  const [canvasBox, setCanvasBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const onPageChangeRef = useRef(onPageChange);
  onPageChangeRef.current = onPageChange;
  const onTotalPagesRef = useRef(onTotalPages);
  onTotalPagesRef.current = onTotalPages;

  const objectUrl = useMemo(() => {
    const binary = atob(dataBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  }, [dataBase64]);
  useEffect(() => () => URL.revokeObjectURL(objectUrl), [objectUrl]);

  // Drive PdfViewer to the requested page: step its own pager for nearby
  // pages (no reload), remount at the target for far jumps.
  useEffect(() => {
    if (page === viewerPageRef.current) return;
    const delta = page - viewerPageRef.current;
    expectedRef.current = page;
    const buttons = wrapRef.current
      ? Array.from(wrapRef.current.querySelectorAll<HTMLButtonElement>("nav button"))
      : [];
    const btn = buttons.find((b) => (b.textContent ?? "").includes(delta > 0 ? "Next" : "Prev"));
    if (btn && !btn.disabled && Math.abs(delta) <= 4) {
      let steps = 0;
      const step = () => {
        if (steps >= Math.abs(delta)) return;
        btn.click();
        steps += 1;
        stepTimerRef.current = setTimeout(step, 140);
      };
      step();
    } else {
      viewerPageRef.current = page;
      setMount((m) => ({ page, nonce: m.nonce + 1 }));
    }
  }, [page]);

  // Observe PdfViewer's page indicator: manual paging inside the viewer
  // syncs the right side; our own jumps are recognised via expectedRef.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const read = () => {
      const m = /PDF page (\d+) of (\d+)/.exec(wrap.textContent ?? "");
      if (!m) return;
      const p = Number(m[1]);
      const total = Number(m[2]);
      if (total > 0) onTotalPagesRef.current(total);
      if (p === viewerPageRef.current) return;
      viewerPageRef.current = p;
      if (p === expectedRef.current) { expectedRef.current = null; return; }
      if (expectedRef.current != null) return; // still stepping toward target
      onPageChangeRef.current(p);
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(wrap, { subtree: true, childList: true, characterData: true });
    return () => obs.disconnect();
  }, [mount.nonce, objectUrl]);

  // Keep the highlight overlay glued to the rendered canvas.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const canvas = wrap.querySelector("canvas");
        if (!canvas) { setCanvasBox(null); return; }
        const w = wrap.getBoundingClientRect();
        const c = canvas.getBoundingClientRect();
        if (c.width === 0 || c.height === 0) return;
        setCanvasBox((prev) => {
          const next = { left: c.left - w.left, top: c.top - w.top, width: c.width, height: c.height };
          return prev && Math.abs(prev.left - next.left) < 0.5 && Math.abs(prev.top - next.top) < 0.5
            && Math.abs(prev.width - next.width) < 0.5 && Math.abs(prev.height - next.height) < 0.5
            ? prev : next;
        });
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    const mo = new MutationObserver(measure);
    mo.observe(wrap, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "width", "height"] });
    wrap.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    const interval = setInterval(measure, 600); // canvas settles after render
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      wrap.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      clearInterval(interval);
    };
  }, [mount.nonce, objectUrl, page]);

  useEffect(() => () => { if (stepTimerRef.current) clearTimeout(stepTimerRef.current); }, []);

  const found = useMemo<HighlightRect[]>(() => {
    if (!pageLines || pageLines.lines.length === 0) return [];
    return highlights.map((h) => findHighlight(pageLines, h));
  }, [highlights, pageLines]);

  // Scroll the spotlighted paragraph into view inside the PDF pane.
  useEffect(() => {
    if (focusNonce === 0) return;
    const strong = found.find((f) => f.strong && f.matched);
    const wrap = wrapRef.current;
    if (!strong || !wrap || !canvasBox) return;
    const canvas = wrap.querySelector("canvas");
    if (!canvas) return;
    // Find the scrollable ancestor between canvas and wrapper.
    let el: HTMLElement | null = canvas.parentElement;
    while (el && el !== wrap && el.scrollHeight <= el.clientHeight + 4) el = el.parentElement;
    const scroller = el && el !== wrap ? el : wrap;
    const c = canvas.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    const highlightTop = c.top + (strong.topPct / 100) * c.height;
    const delta = highlightTop - s.top - 64;
    if (Math.abs(delta) > 24) scroller.scrollBy({ top: delta, behavior: "smooth" });
  }, [focusNonce, found, canvasBox]);

  return (
    <div ref={wrapRef} className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <PdfViewer key={`${mount.nonce}-${objectUrl.slice(-12)}`} src={objectUrl} initialPage={mount.page}
        ariaLabel={ariaLabel}
        className="min-h-0 w-full flex-1 bg-white"
        labels={{
          loading: "Rendering the NCERT chapter…",
          loadError: "This chapter could not be rendered here. Use Open PDF above to read it on NCERT's site.",
          previousPage: "‹ Prev",
          nextPage: "Next ›",
          pageIndicator: (p, total) => `PDF page ${p} of ${total}`,
          navigationAriaLabel: "NCERT PDF pages",
        }} />
      {/* PYQ paragraph highlights over the rendered page */}
      {canvasBox && found.filter((f) => f.matched).map((f) => (
        <div key={f.id} aria-hidden="true" className="pointer-events-none absolute z-10"
          style={{ left: canvasBox.left, top: canvasBox.top, width: canvasBox.width, height: canvasBox.height }}>
          {f.rects.map((r, i) => (
            <div key={i} className="absolute rounded-[3px]"
              style={{
                left: `${r.left}%`, top: `${r.top}%`, width: `${r.width}%`, height: `${r.height}%`,
                background: f.strong ? "rgba(245,166,35,.48)" : "rgba(245,166,35,.32)",
                boxShadow: f.strong ? "inset 0 0 0 1.5px rgba(199,127,10,.9)" : "inset 0 0 0 1px rgba(199,127,10,.45)",
                mixBlendMode: "multiply",
              }} />
          ))}
          {f.rects[0] && (
            <span className="absolute max-w-[94%] truncate rounded-full px-2 py-0.5 text-[10px] leading-tight font-bold whitespace-nowrap text-white shadow"
              style={{
                left: `${Math.min(f.rects[0].left, 52)}%`,
                top: `calc(${f.rects[0].top}% - 19px)`,
                background: "#1E2A5E",
              }}>
              {f.label}
            </span>
          )}
        </div>
      ))}
      {found.some((f) => f.matched) && (
        <span className="chip pointer-events-none absolute top-2 right-2 z-20 !bg-[var(--accent)] !text-[var(--on-accent)] shadow" role="status">
          {found.filter((f) => f.matched).length} PYQ paragraph{found.filter((f) => f.matched).length === 1 ? "" : "s"} highlighted
        </span>
      )}
      <p className="sr-only" role="status">
        {found.filter((f) => f.matched).map((f) => `Highlighted paragraph: ${f.label}.`).join(" ")}
        {totalPages > 0 ? ` PDF page ${page} of ${totalPages}.` : ""}
      </p>
    </div>
  );
}
