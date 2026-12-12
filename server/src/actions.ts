import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import { getDocumentProxy } from "unpdf";
import * as schema from "./schema";

// Real catalog: official NCERT chapter PDFs (linked, never re-hosted),
// real previous-year questions with exam/year, and real medical colleges.
// Seat intakes are reported figures — always verify against the current
// MCC / state counselling seat matrix before choice filling.

const SEED_RESOURCES = [
  ["NCERT Biology Class 11 — Cell: The Unit of Life (Ch. 8)", "Biology", "Cell: The Unit of Life", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF. Read it in the NCERT Reader with NEET PYQs from this chapter beside it.", "https://ncert.nic.in/textbook/pdf/kebo108.pdf"],
  ["NCERT Biology Class 11 — Breathing and Exchange of Gases (Ch. 14)", "Biology", "Breathing and Exchange of Gases", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF — pulmonary volumes and capacities are asked almost every NEET.", "https://ncert.nic.in/textbook/pdf/kebo114.pdf"],
  ["NCERT Biology Class 12 — Principles of Inheritance and Variation (Ch. 4)", "Biology", "Principles of Inheritance and Variation", "NCERT PDF", "2026-27", "Hard", 0, "Official NCERT chapter PDF — Mendel, linkage, pleiotropy and pedigrees.", "https://ncert.nic.in/textbook/pdf/lebo104.pdf"],
  ["NCERT Biology Class 12 — Molecular Basis of Inheritance (Ch. 5)", "Biology", "Molecular Basis of Inheritance", "NCERT PDF", "2026-27", "Hard", 0, "Official NCERT chapter PDF — DNA, transcription, translation and the lac operon.", "https://ncert.nic.in/textbook/pdf/lebo105.pdf"],
  ["NCERT Physics Class 11 — System of Particles and Rotational Motion (Ch. 6)", "Physics", "System of Particles and Rotational Motion", "NCERT PDF", "2026-27", "Hard", 0, "Official NCERT chapter PDF — centre of mass, torque, angular momentum, moment of inertia.", "https://ncert.nic.in/textbook/pdf/keph106.pdf"],
  ["NCERT Physics Class 12 — Current Electricity (Ch. 3)", "Physics", "Current Electricity", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF — Kirchhoff's rules, Wheatstone bridge, cells and internal resistance.", "https://ncert.nic.in/textbook/pdf/leph103.pdf"],
  ["NCERT Physics Class 12 — Wave Optics (Part II, Ch. 10)", "Physics", "Wave Optics", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF — Huygens' principle, interference, diffraction and polarisation.", "https://ncert.nic.in/textbook/pdf/leph202.pdf"],
  ["NCERT Chemistry Class 11 — Chemical Bonding and Molecular Structure (Ch. 4)", "Chemistry", "Chemical Bonding and Molecular Structure", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF — VSEPR, hybridisation and molecular orbital theory.", "https://ncert.nic.in/textbook/pdf/kech104.pdf"],
  ["NCERT Chemistry Class 12 — Alcohols, Phenols and Ethers (Part II, Ch. 7)", "Chemistry", "Alcohols, Phenols and Ethers", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF — Lucas test, dehydration and phenol reactions.", "https://ncert.nic.in/textbook/pdf/lech202.pdf"],
  ["NCERT Maths Class 11 — Limits and Derivatives (Ch. 12) · JEE", "Maths", "Limits and Derivatives", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF for JEE Main / JEE Advanced calculus foundations.", "https://ncert.nic.in/textbook/pdf/kemh112.pdf"],
  ["NCERT Maths Class 12 — Matrices (Part I, Ch. 3) · JEE", "Maths", "Matrices", "NCERT PDF", "2026-27", "Medium", 0, "Official NCERT chapter PDF for JEE Main / JEE Advanced algebra.", "https://ncert.nic.in/textbook/pdf/lemh103.pdf"],
  ["NCERT Maths Class 12 — Probability (Part II, Ch. 13) · JEE", "Maths", "Probability", "NCERT PDF", "2026-27", "Hard", 0, "Official NCERT chapter PDF — conditional probability and Bayes' theorem for JEE.", "https://ncert.nic.in/textbook/pdf/lemh207.pdf"],
  ["NCERT Textbooks — all Class 11 & 12 chapter PDFs", "Biology", "All subjects", "Official portal", "2026-27", "Easy", 0, "NCERT's official textbook page: pick class, subject and book to get every chapter PDF free.", "https://ncert.nic.in/textbook.php"],
  ["NTA NEET UG — official portal", "Biology", "NEET UG", "Official portal", "2026-27", "Easy", 0, "Exam notice, registration, admit card, answer keys and results from the National Testing Agency.", "https://neet.nta.nic.in/"],
  ["NTA JEE Main — official portal", "Maths", "JEE Main", "Official portal", "2026-27", "Easy", 0, "JEE Main registration, session dates, answer keys and results from NTA.", "https://jeemain.nta.nic.in/"],
  ["JEE Advanced — official portal", "Maths", "JEE Advanced", "Official portal", "2026-27", "Easy", 0, "JEE Advanced 2027 is organised by IIT Delhi; the exam is on 23 May 2027.", "https://jeeadv.ac.in/"],
  ["MCC — NEET UG counselling & seat matrix", "Biology", "Counselling", "Official portal", "2026-27", "Easy", 0, "All India Quota counselling, seat matrix and allotment rounds by the Medical Counselling Committee.", "https://mcc.nic.in/"],
] as const;

// Real previous-year questions (paraphrased briefly; answer by content).
const SEED_QUESTIONS = [
  ["Biology", "Cell: The Unit of Life", "Endomembrane system", "NEET UG 2023: Which are NOT part of the endomembrane system? A. Mitochondria B. ER C. Chloroplasts D. Golgi complex E. Peroxisomes", ["A, C and E only", "B, D and E only", "A, B and C only", "C, D and E only"], 0, "Endomembrane system = ER, Golgi, lysosomes, vacuoles.", "Medium"],
  ["Biology", "Cell Cycle and Cell Division", "DNA replication", "NEET UG 2023: In eukaryotes, DNA replication occurs in which phase?", ["S phase", "G1 phase", "G2 phase", "M phase"], 0, "DNA doubles in S phase.", "Easy"],
  ["Biology", "Breathing and Exchange of Gases", "Pulmonary capacities", "NEET UG 2024: Functional Residual Capacity (FRC) equals:", ["ERV + RV", "TV + ERV", "TV + IRV", "ERV + TV + IRV"], 0, "FRC = ERV + RV; VC = ERV + TV + IRV.", "Medium"],
  ["Biology", "Principles of Inheritance and Variation", "Pleiotropy", "NEET UG 2023: Pleiotropism refers to:", ["Several alleles, one character", "A single gene affecting multiple phenotypic expressions", "Two genes, one character", "Crossing over"], 1, "One gene, many phenotypic effects.", "Easy"],
  ["Biology", "Molecular Basis of Inheritance", "Lac operon", "NEET UG 2024: Lactose is transported into the bacterial cell by:", ["Beta-galactosidase", "Acetylase", "Permease", "Polymerase"], 2, "lac y codes for permease.", "Medium"],
  ["Physics", "System of Particles and Rotational Motion", "Moment of inertia", "NEET UG 2024: A thin rod (mass 400 g) has moment of inertia 2400 g·cm² about its midpoint, perpendicular to its length. Its length is:", ["8.5 cm", "17.5 cm", "20.7 cm", "72.0 cm"], 0, "I = ML²/12 gives L = √72 ≈ 8.5 cm.", "Medium"],
  ["Physics", "Current Electricity", "Potentiometer", "NEET UG 2023 (Manipur): A cell (internal resistance 1 Ω) balances at 330 cm; with 2 Ω external resistance the balancing length is:", ["220 cm", "330 cm", "115 cm", "332 cm"], 0, "l₂ = 330 × 2/(2+1) = 220 cm.", "Medium"],
  ["Physics", "Wave Optics", "Young's double slit", "NEET UG 2024: In Young's double-slit experiment, replacing monochromatic light with white light gives:", ["No pattern", "Central dark fringe, coloured fringes around", "Central bright white fringe, few coloured fringes around", "All fringes equal width"], 2, "Zero path difference: all colours interfere constructively.", "Medium"],
  ["Chemistry", "Chemical Bonding and Molecular Structure", "Bond order", "NEET UG 2025: Statement I: a diatomic molecule with bond order zero is quite stable. Statement II: bond length increases with bond order.", ["Both true", "I true, II false", "I false, II true", "Both false"], 3, "Bond order zero = molecule does not exist; higher order = shorter bond.", "Medium"],
  ["Chemistry", "Chemical Bonding and Molecular Structure", "VSEPR shapes", "NEET UG 2024: The shape of XeF₄ is:", ["Tetrahedral", "Square planar", "Square pyramidal", "Octahedral"], 1, "4 bond pairs + 2 lone pairs = square planar.", "Medium"],
  ["Chemistry", "Alcohols, Phenols and Ethers", "Lucas test", "NEET UG 2024: Alcohol C₄H₁₀O giving immediate turbidity with Lucas reagent at room temperature is:", ["2-Methylpropan-2-ol", "Butan-2-ol", "Butan-1-ol", "2-Methylpropan-1-ol"], 0, "Immediate turbidity = tertiary alcohol.", "Medium"],
  ["Chemistry", "Aldehydes, Ketones and Carboxylic Acids", "Fehling's solution", "NEET UG 2024: Fehling's solution 'A' is:", ["Aqueous copper sulphate", "Alkaline copper sulphate", "Alkaline sodium potassium tartrate", "Aqueous sodium citrate"], 0, "Fehling A = aqueous CuSO₄.", "Easy"],
  ["Maths", "Probability", "Bayes' theorem", "JEE Main 2024 (1 Feb S1): Bag of 8 balls (white/black); 4 drawn without replacement are 2W+2B. P(bag had equal white and black) =", ["2/5", "2/7", "1/7", "1/5"], 1, "Bayes over white counts 2–6 weighted by C(w,2)C(8−w,2).", "Hard"],
  ["Maths", "Integrals", "Definite integral", "JEE Main 2024 (1 Feb S1): ∫₀^(π/4) x/(sin⁴2x + cos⁴2x) dx =", ["√2π²/8", "√2π²/16", "√2π²/32", "√2π²/64"], 2, "King property + sin⁴+cos⁴ simplification.", "Hard"],
  ["Maths", "Matrices", "Determinants", "JEE Main 2024 (1 Feb S1): A=[[√2,1],[−1,√2]], C=AAᵀ, X=AᵀC²A. det(X) =", ["243", "729", "27", "891"], 1, "det(A)=3, so det(X)=3⁶=729.", "Medium"],
  ["Maths", "Probability", "Events", "JEE Main 2020 (8 Jan S2): P(exactly one of A,B)=2/5, P(A∪B)=1/2. P(A∩B) =", ["0.10", "0.20", "0.01", "0.02"], 0, "1/2 − 2/5 = 1/10.", "Medium"],
  ["Maths", "Probability", "Stopping time", "JEE Advanced 2023 (Paper 2): Coin P(H)=1/3 tossed until two consecutive tosses match. P(stops with head) =", ["1/3", "5/21", "4/21", "2/7"], 1, "Geometric series over HH stopping times.", "Hard"],
  ["Maths", "Probability", "Dice", "JEE Main 2025 (23 Jan S1): Dice faces 1,1,2,2,3,4 and 1,2,2,3,3,4. P(sum 4 or 5) =", ["4/9", "2/3", "1/2", "3/5"], 2, "Count favourable pairs out of 36.", "Medium"],
] as const;

// Real colleges; govtSeats = reported total MBBS intake (verify on MCC).
const SEED_COLLEGES = [
  ["AIIMS New Delhi", "New Delhi", "Delhi", "Government", 28.63141, 77.21676, 132, 0, 0, "All India Institute of Medical Sciences, Ansari Nagar — Institute of National Importance. Reported MBBS intake 132 (125 + 7 foreign nationals); verify on MCC. Official site: https://www.aiims.edu"],
  ["Maulana Azad Medical College", "New Delhi", "Delhi", "Government", 28.63141, 77.21676, 250, 0, 0, "Government of NCT of Delhi college affiliated to University of Delhi. MBBS intake 250 (AIQ 15%, DU quota 85%). Official site: https://mamc.delhi.gov.in/mamc/courses-offered"],
  ["Madras Medical College", "Chennai", "Tamil Nadu", "Government", 13.08404, 80.28274, 250, 0, 0, "One of India's oldest medical colleges, attached to Rajiv Gandhi Government General Hospital. Reported MBBS intake 250; verify on MCC. Official site: https://mmc.tn.gov.in"],
  ["Grant Government Medical College", "Mumbai", "Maharashtra", "Government", 18.94018, 72.83484, 250, 0, 0, "Government medical college attached to Sir J.J. Hospital, Mumbai. Reported MBBS intake 250; verify on MCC. Official site: https://gmcjjh.edu.in/"],
  ["Bangalore Medical College & Research Institute", "Bengaluru", "Karnataka", "Government", 12.96617, 77.58692, 250, 0, 0, "Karnataka government medical college (BMCRI). Reported MBBS intake 250; verify on MCC. Official site: https://bmcribengaluru.karnataka.gov.in/"],
  ["King George's Medical University", "Lucknow", "Uttar Pradesh", "Government", 26.85471, 80.92135, 250, 0, 0, "Government medical university in Lucknow. MBBS intake 250. Official site: https://www.kgmu.org/"],
] as const;

const REAL_CONTENT_MARKER = "Real content update — NCERT reader, PYQs & Maths for JEE";

async function ensureSeed(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const announcements = await db.select({ title: schema.announcements.title }).from(schema.announcements);
  if (announcements.some((a) => a.title === REAL_CONTENT_MARKER)) return;
  // One-time replacement of the old placeholder catalog with real content.
  // Student profile, mock attempts and contact messages are preserved.
  await db.delete(schema.savedResources);
  await db.delete(schema.shortlists);
  await db.delete(schema.resources);
  await db.delete(schema.questions);
  await db.delete(schema.colleges);
  await db.delete(schema.teamMembers);
  await db.delete(schema.communityPosts);
  await db.delete(schema.announcements);
  await db.insert(schema.resources).values(
    SEED_RESOURCES.map(([title, subject, chapter, type, year, difficulty, pages, description, preview]) => ({
      title, subject, chapter, type, year, difficulty, pages, description, preview, illustrative: 0,
    })),
  );
  await db.insert(schema.questions).values(
    SEED_QUESTIONS.map(([subject, chapter, topic, prompt, options, answerIndex, explanation, difficulty]) => ({
      subject, chapter, topic, prompt, options: JSON.stringify(options), answerIndex, explanation, difficulty,
    })),
  );
  await db.insert(schema.colleges).values(
    SEED_COLLEGES.map(([name, city, state, kind, lat, lng, govtSeats, managementSeats, nriSeats, note]) => ({
      name, city, state, kind, lat, lng, govtSeats, managementSeats, nriSeats, note,
    })),
  );
  await db.insert(schema.announcements).values([
    { title: REAL_CONTENT_MARKER, body: "Placeholder data is gone: resources now link to official NCERT chapter PDFs, mocks use real NEET/JEE previous-year questions, colleges are real institutions, and Maths for JEE Main & JEE Advanced is a full subject. Open the NCERT Reader to read a chapter with its PYQs beside it.", tag: "Update" },
    { title: "JEE Advanced 2027 on 23 May 2027", body: "IIT Delhi is the organising institute for JEE Advanced 2027. Confirm registration windows and the information brochure on jeeadv.ac.in.", tag: "JEE" },
    { title: "Always verify seats on MCC", body: "College seat intakes change with each counselling year's seat matrix. Check mcc.nic.in before choice filling.", tag: "Counselling" },
  ]);
}

const resourceOut = z.object({
  id: z.number(), title: z.string(), subject: z.string(), chapter: z.string(), type: z.string(),
  year: z.string(), difficulty: z.string(), pages: z.number(), description: z.string(),
  preview: z.string(), illustrative: z.boolean(), saved: z.boolean(),
});
const questionOut = z.object({
  id: z.number(), subject: z.string(), chapter: z.string(), topic: z.string(), prompt: z.string(),
  options: z.array(z.string()), answerIndex: z.number(), explanation: z.string(), difficulty: z.string(),
});
const collegeOut = z.object({
  id: z.number(), name: z.string(), city: z.string(), state: z.string(), kind: z.string(),
  lat: z.number(), lng: z.number(), govtSeats: z.number(), managementSeats: z.number(),
  nriSeats: z.number(), note: z.string(), shortlisted: z.boolean(),
});

// NCERT chapter PDFs cannot be shown with a plain <iframe> in this app:
// phone WebViews have no built-in PDF plugin, so the frame stays blank, and
// the Google Docs viewer fallback fails on the student's phone too
// ("Could not preview the file", reported 2026-12-12). Instead the server
// fetches the official chapter file live from ncert.nic.in and hands the
// bytes to the client, which renders pages to canvas itself (PDF.js via
// unpdf) and highlights the paragraph each PYQ was asked from. Nothing is
// stored or re-hosted — every open is a fresh fetch from NCERT, and the
// "Open PDF" link still points at the original file.
//
// Root cause of the earlier failures (verified 2026-12-12): HTTPS requests
// to ncert.nic.in are reset from this server's egress, but plain HTTP to the
// same host returns the full chapter PDF. So HTTP is tried first, with
// retries (NCERT's server is slow/flaky), and HTTPS as a last resort.
//
// The response also carries each page's text lines with positions (extracted
// here with PDF.js via unpdf — the client bundle cannot include PDF.js
// itself, and the SDK's PdfViewer exposes no text layer). The client uses
// those positions to paint the PYQ paragraph highlight over the rendered
// page. Lines are transient like the bytes: extracted per fetch, never
// stored.
const NCERT_BOOK_CODES = new Set([
  "kebo1", "lebo1", "keph1", "keph2", "leph1", "leph2",
  "kech1", "kech2", "lech1", "lech2", "kemh1", "lemh1", "lemh2",
]);

interface PdfTextLine { t: string; x: number; y: number; w: number; h: number; f: number }
interface PdfPageLines { width: number; height: number; lines: PdfTextLine[] }

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Extract every page's text lines (top-left origin, PDF points) so the
 *  client can highlight the paragraph a PYQ was asked from. Best-effort:
 *  if extraction fails the PDF still renders, just without highlights. */
async function extractPageLines(bytes: Uint8Array): Promise<PdfPageLines[]> {
  try {
    const doc = await getDocumentProxy(new Uint8Array(bytes));
    const pages: PdfPageLines[] = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const viewport = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const raw: PdfTextLine[] = [];
      for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const fontSize = Math.abs(item.transform[3] ?? item.height ?? 10) || 10;
        raw.push({
          t: item.str,
          x: round1(item.transform[4] ?? 0),
          y: round1(viewport.height - (item.transform[5] ?? 0) - fontSize),
          w: round1(item.width ?? 0),
          h: round1(fontSize * 1.25),
          f: round1(fontSize),
        });
      }
      // Merge fragments sharing a baseline (split words, italics, symbols).
      raw.sort((a, b) => a.y - b.y || a.x - b.x);
      const lines: PdfTextLine[] = [];
      for (const line of raw) {
        const prev = lines[lines.length - 1];
        if (prev && Math.abs(prev.y - line.y) < Math.max(2, line.f * 0.35) && line.x >= prev.x + prev.w - 4) {
          prev.t = `${prev.t} ${line.t}`;
          prev.w = round1(Math.max(prev.w, line.x + line.w - prev.x));
          prev.h = Math.max(prev.h, line.h);
          prev.f = Math.max(prev.f, line.f);
        } else {
          lines.push({ ...line });
        }
      }
      pages.push({ width: round1(viewport.width), height: round1(viewport.height), lines });
    }
    return pages;
  } catch {
    return [];
  }
}

// Transient in-memory chapter cache (max 8 chapters, 6h): fetched live from
// NCERT, never written to disk or the database.
const ncertChapterCache = new Map<string, { at: number; dataBase64: string; pages: PdfPageLines[] }>();

export const Actions = {
  getNcertPdf: defineAction({
    description: "Fetches one official NCERT chapter PDF live from ncert.nic.in so the reader can render it in-page (phone WebViews cannot display PDFs in a frame).",
    request: z.object({
      bookCode: z.string().trim().min(5).max(5),
      fileIndex: z.number().int().min(1).max(30),
    }),
    response: z.object({
      ok: z.boolean(),
      dataBase64: z.string(),
      sourceUrl: z.string(),
      error: z.string(),
      totalPages: z.number(),
      pages: z.array(z.object({
        width: z.number(), height: z.number(),
        lines: z.array(z.object({
          t: z.string(), x: z.number(), y: z.number(),
          w: z.number(), h: z.number(), f: z.number(),
        })),
      })),
    }),
    async handler(_ctx, args) {
      const file = `${args.bookCode}${String(args.fileIndex).padStart(2, "0")}.pdf`;
      const sourceUrl = `https://ncert.nic.in/textbook/pdf/${file}`;
      if (!NCERT_BOOK_CODES.has(args.bookCode)) {
        return { ok: false, dataBase64: "", sourceUrl, totalPages: 0, pages: [], error: "That book is not in the NCERT reader catalogue." };
      }
      // In-memory cache only (never persisted): NCERT's server is slow and
      // flaky, so a chapter fetched once this session reopens instantly and
      // NCERT is not hit again for every student tap.
      const cached = ncertChapterCache.get(file);
      if (cached && Date.now() - cached.at < 6 * 60 * 60 * 1000) {
        return { ok: true, dataBase64: cached.dataBase64, sourceUrl, error: "", totalPages: cached.pages.length, pages: cached.pages };
      }
      // HTTPS to ncert.nic.in is reset from this server; HTTP works, but
      // NCERT throttles each connection to a trickle (verified 2026-12-12:
      // ~12 KB/s single connection vs ~200 KB/s across parallel ranges).
      // So the chapter is downloaded in parallel byte-range chunks and
      // reassembled; a plain single fetch is the fallback.
      const headers = {
        "User-Agent": "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36",
        Accept: "application/pdf,*/*",
        Referer: "http://ncert.nic.in/textbook/textbook.htm",
      };
      const base = `http://ncert.nic.in/textbook/pdf/${file}`;
      let lastStatus = 0;
      const fetchChunk = async (start: number, end: number): Promise<Uint8Array> => {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const res = await fetch(base, {
              headers: { ...headers, Range: `bytes=${start}-${end}` },
              signal: AbortSignal.timeout(55_000),
            });
            if (!res.ok && res.status !== 206) { lastStatus = res.status; continue; }
            const bytes = new Uint8Array(await res.arrayBuffer());
            if (bytes.length === end - start + 1) return bytes;
          } catch { /* retry this chunk */ }
        }
        throw new Error("chunk failed");
      };
      let bytes: Uint8Array | null = null;
      try {
        const head = await fetch(base, { method: "HEAD", headers, signal: AbortSignal.timeout(20_000) });
        const total = Number(head.headers.get("content-length") ?? 0);
        if (head.ok && total > 512 * 1024 && total <= 30 * 1024 * 1024) {
          const chunkCount = Math.min(40, Math.ceil(total / (256 * 1024)));
          const chunkSize = Math.ceil(total / chunkCount);
          const parts = await Promise.all(
            Array.from({ length: chunkCount }, (_, i) =>
              fetchChunk(i * chunkSize, Math.min(total - 1, (i + 1) * chunkSize - 1))),
          );
          bytes = new Uint8Array(total);
          parts.forEach((part, i) => bytes?.set(part, i * chunkSize));
        }
      } catch { /* fall through to single fetch */ }
      if (!bytes) {
        for (const url of [base, `http://www.ncert.nic.in/textbook/pdf/${file}`]) {
          try {
            const res = await fetch(url, { headers, signal: AbortSignal.timeout(90_000) });
            if (!res.ok) { lastStatus = res.status; continue; }
            const data = new Uint8Array(await res.arrayBuffer());
            if (data.length > 4 && data[0] === 0x25 && data[1] === 0x50) { bytes = data; break; }
          } catch { /* try next */ }
        }
      }
      if (bytes && bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
        const pages = await extractPageLines(bytes);
        const dataBase64 = Buffer.from(bytes).toString("base64");
        if (ncertChapterCache.size >= 8) {
          const oldest = [...ncertChapterCache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
          if (oldest) ncertChapterCache.delete(oldest[0]);
        }
        ncertChapterCache.set(file, { at: Date.now(), dataBase64, pages });
        return { ok: true, dataBase64, sourceUrl, error: "", totalPages: pages.length, pages };
      }
      return {
        ok: false, dataBase64: "", sourceUrl, totalPages: 0, pages: [],
        error: lastStatus
          ? `NCERT's site answered ${lastStatus} for this chapter after several tries. It may be busy — tap Retry, or open the PDF directly.`
          : "Could not reach ncert.nic.in just now after several tries. Tap Retry, or open the PDF directly.",
      };
    },
  }),

  seedRealCatalog: defineAction({
    description: "Seeds the real catalog (official NCERT resources, PYQ questions, real colleges, announcements) once, replacing old placeholder data.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      await ensureSeed(ctx);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  getState: defineAction({
    description: "Loads the whole Shikhar Prep state: catalog, saved items, shortlist, attempts, profile, announcements, team and community posts.",
    request: z.object({}),
    response: z.object({
      resources: z.array(resourceOut),
      questions: z.array(questionOut),
      colleges: z.array(collegeOut),
      attempts: z.array(z.object({
        id: z.number(), title: z.string(), score: z.number(), maxScore: z.number(),
        correct: z.number(), wrong: z.number(), skipped: z.number(), accuracy: z.number(),
        secondsUsed: z.number(), weakAreas: z.string(), createdAt: z.string(),
      })),
      profile: z.object({ name: z.string(), email: z.string(), targetYear: z.string(), goalCollege: z.string() }).nullable(),
      announcements: z.array(z.object({ id: z.number(), title: z.string(), body: z.string(), tag: z.string(), createdAt: z.string() })),
      team: z.array(z.object({ id: z.number(), name: z.string(), role: z.string(), bio: z.string(), email: z.string(), initials: z.string() })),
      posts: z.array(z.object({ id: z.number(), author: z.string(), subject: z.string(), title: z.string(), body: z.string(), replies: z.number(), createdAt: z.string() })),
    }),
    async handler(ctx) {
      await ensureSeed(ctx);
      const db = ctx.db<typeof schema>();
      const [resources, questions, colleges, attempts, profiles, announcements, team, posts, saved, shortlisted] = await Promise.all([
        db.select().from(schema.resources).orderBy(asc(schema.resources.subject), asc(schema.resources.title)),
        db.select().from(schema.questions).orderBy(asc(schema.questions.id)),
        db.select().from(schema.colleges).orderBy(asc(schema.colleges.city)),
        db.select().from(schema.mockAttempts).orderBy(desc(schema.mockAttempts.id)).limit(30),
        db.select().from(schema.profiles).orderBy(desc(schema.profiles.id)).limit(1),
        db.select().from(schema.announcements).orderBy(desc(schema.announcements.id)).limit(20),
        db.select().from(schema.teamMembers).orderBy(asc(schema.teamMembers.id)),
        db.select().from(schema.communityPosts).orderBy(desc(schema.communityPosts.id)).limit(40),
        db.select().from(schema.savedResources),
        db.select().from(schema.shortlists),
      ]);
      const savedIds = new Set(saved.map((s) => s.resourceId));
      const shortIds = new Set(shortlisted.map((s) => s.collegeId));
      const profile = profiles[0];
      return {
        resources: resources.map((r) => ({ ...r, illustrative: r.illustrative === 1, saved: savedIds.has(r.id) })),
        questions: questions.map((q) => ({ ...q, options: JSON.parse(q.options) as string[] })),
        colleges: colleges.map((c) => ({ ...c, shortlisted: shortIds.has(c.id) })),
        attempts: attempts.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })),
        profile: profile ? { name: profile.name, email: profile.email, targetYear: profile.targetYear, goalCollege: profile.goalCollege } : null,
        announcements: announcements.map((a) => ({ id: a.id, title: a.title, body: a.body, tag: a.tag, createdAt: a.createdAt.toISOString() })),
        team: team.map((t) => ({ id: t.id, name: t.name, role: t.role, bio: t.bio, email: t.email, initials: t.initials })),
        posts: posts.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })),
      };
    },
  }),

  toggleSaved: defineAction({
    description: "Saves or unsaves a resource for the student.",
    request: z.object({ resourceId: z.number().int().positive() }),
    response: z.object({ saved: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.savedResources).where(eq(schema.savedResources.resourceId, args.resourceId));
      if (rows.length > 0) {
        await db.delete(schema.savedResources).where(eq(schema.savedResources.resourceId, args.resourceId));
        ctx.invalidateQueries();
        return { saved: false };
      }
      await db.insert(schema.savedResources).values({ resourceId: args.resourceId });
      ctx.invalidateQueries();
      return { saved: true };
    },
  }),

  toggleShortlist: defineAction({
    description: "Adds or removes a college from the student's shortlist.",
    request: z.object({ collegeId: z.number().int().positive() }),
    response: z.object({ shortlisted: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.shortlists).where(eq(schema.shortlists.collegeId, args.collegeId));
      if (rows.length > 0) {
        await db.delete(schema.shortlists).where(eq(schema.shortlists.collegeId, args.collegeId));
        ctx.invalidateQueries();
        return { shortlisted: false };
      }
      await db.insert(schema.shortlists).values({ collegeId: args.collegeId });
      ctx.invalidateQueries();
      return { shortlisted: true };
    },
  }),

  saveAttempt: defineAction({
    description: "Records a finished mock test attempt with score, accuracy and weak areas.",
    request: z.object({
      title: z.string().trim().min(1).max(120),
      score: z.number().int(), maxScore: z.number().int().positive(),
      correct: z.number().int().min(0), wrong: z.number().int().min(0), skipped: z.number().int().min(0),
      accuracy: z.number().int().min(0).max(100), secondsUsed: z.number().int().min(0),
      weakAreas: z.string().max(300).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.mockAttempts).values(args).returning({ id: schema.mockAttempts.id });
      if (!row) throw new Error("Could not save the attempt.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  upsertProfile: defineAction({
    description: "Creates or updates the student's profile (no password is stored).",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(120),
      targetYear: z.string().trim().min(4).max(10).default("2027"),
      goalCollege: z.string().trim().max(120).optional(),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.profiles).orderBy(desc(schema.profiles.id)).limit(1);
      const first = existing[0];
      if (first) {
        await db.update(schema.profiles).set({ ...args, goalCollege: args.goalCollege ?? "" }).where(eq(schema.profiles.id, first.id));
      } else {
        await db.insert(schema.profiles).values({ ...args, goalCollege: args.goalCollege ?? "" });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addPost: defineAction({
    description: "Posts a doubt or discussion to the community board.",
    request: z.object({
      author: z.string().trim().max(60).optional(),
      subject: z.string().trim().min(1).max(40),
      title: z.string().trim().min(3).max(140),
      body: z.string().trim().min(3).max(1000),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.communityPosts).values({ ...args, author: args.author?.trim() || "Anonymous aspirant" }).returning({ id: schema.communityPosts.id });
      if (!row) throw new Error("Could not post.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  sendContact: defineAction({
    description: "Stores a contact-form message for the team.",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      email: z.string().trim().email().max(120),
      message: z.string().trim().min(3).max(2000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.contactMessages).values(args);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminAddResource: defineAction({
    description: "Admin: adds a resource to the library.",
    request: z.object({
      title: z.string().trim().min(2).max(140),
      subject: z.string().trim().min(1).max(40),
      chapter: z.string().trim().max(120).optional(),
      type: z.string().trim().min(1).max(40).default("Notes"),
      year: z.string().trim().min(4).max(10).default("2026"),
      difficulty: z.string().trim().min(1).max(20).default("Medium"),
      description: z.string().trim().max(400).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.resources)
        .values({ ...args, chapter: args.chapter ?? "", description: args.description ?? "", pages: 10, preview: "", illustrative: 0 })
        .returning({ id: schema.resources.id });
      if (!row) throw new Error("Could not add the resource.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminAddQuestion: defineAction({
    description: "Admin: adds a practice question to the question bank.",
    request: z.object({
      subject: z.string().trim().min(1).max(40),
      chapter: z.string().trim().max(120).optional(),
      prompt: z.string().trim().min(5).max(600),
      options: z.array(z.string().trim().min(1).max(200)).length(4),
      answerIndex: z.number().int().min(0).max(3),
      explanation: z.string().trim().max(600).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.questions)
        .values({ subject: args.subject, chapter: args.chapter ?? "", topic: args.chapter ?? "", prompt: args.prompt, options: JSON.stringify(args.options), answerIndex: args.answerIndex, explanation: args.explanation ?? "", difficulty: "Medium" })
        .returning({ id: schema.questions.id });
      if (!row) throw new Error("Could not add the question.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminAddTeam: defineAction({
    description: "Admin: adds a team member profile.",
    request: z.object({
      name: z.string().trim().min(2).max(80),
      role: z.string().trim().min(2).max(80),
      bio: z.string().trim().max(400).optional(),
      email: z.string().trim().email().max(120),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const initials = args.name.split(/\s+/).slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase() || "SP";
      const [row] = await db.insert(schema.teamMembers).values({ ...args, bio: args.bio ?? "", initials }).returning({ id: schema.teamMembers.id });
      if (!row) throw new Error("Could not add the team member.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminAddAnnouncement: defineAction({
    description: "Admin: publishes an announcement.",
    request: z.object({
      title: z.string().trim().min(3).max(140),
      body: z.string().trim().min(3).max(600),
      tag: z.string().trim().max(30).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.announcements).values({ ...args, tag: args.tag?.trim() || "Update" }).returning({ id: schema.announcements.id });
      if (!row) throw new Error("Could not publish the announcement.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),
} satisfies ActionsModule;
