// Shikhar Prep content: NCERT Class 11–12 chapter structure, real previous-year
// questions (exam + year labelled, answers by content) and official portal links.
// NCERT PDFs are loaded directly from ncert.nic.in — never re-hosted here.

export type Subject = "Physics" | "Chemistry" | "Biology" | "Maths";

export interface Chapter { name: string; topics: string[]; weight: "High" | "Medium" | "Steady"; }
export interface SubjectInfo {
  subject: Subject; exam: string; tagline: string; chapters: Chapter[]; color: string;
}

export const SYLLABUS: SubjectInfo[] = [
  {
    subject: "Physics", exam: "NEET UG", tagline: "Concepts first, formulas second — every chapter is a story about how things move and interact.",
    color: "#3E5BDB",
    chapters: [
      { name: "Units, Measurement & Motion in a Straight Line", topics: ["SI units & dimensions", "Error analysis", "Equations of motion", "Relative velocity"], weight: "Steady" },
      { name: "Laws of Motion & Friction", topics: ["Newton's laws", "Free-body diagrams", "Static & kinetic friction", "Circular motion"], weight: "High" },
      { name: "Work, Energy & Power", topics: ["Work–energy theorem", "Potential energy", "Conservation of energy", "Collisions"], weight: "Medium" },
      { name: "System of Particles & Rotational Motion", topics: ["Centre of mass", "Torque & angular momentum", "Moment of inertia", "Rolling motion"], weight: "High" },
      { name: "Gravitation & Mechanical Properties", topics: ["Kepler's laws", "Escape velocity", "Elasticity", "Fluid pressure & viscosity"], weight: "Medium" },
      { name: "Thermodynamics & Kinetic Theory", topics: ["Laws of thermodynamics", "Heat engines", "Kinetic theory of gases", "Thermal expansion"], weight: "Medium" },
      { name: "Electrostatics & Current Electricity", topics: ["Coulomb's law & fields", "Capacitors", "Kirchhoff's laws", "Wheatstone bridge"], weight: "High" },
      { name: "Magnetism, EMI & AC", topics: ["Moving charges & magnetism", "Electromagnetic induction", "Alternating current", "Transformers"], weight: "High" },
      { name: "Ray & Wave Optics", topics: ["Mirrors & lenses", "Refraction & TIR", "Interference", "Diffraction & polarisation"], weight: "High" },
      { name: "Dual Nature, Atoms & Nuclei", topics: ["Photoelectric effect", "Bohr model", "Radioactivity", "Semiconductors"], weight: "Medium" },
    ],
  },
  {
    subject: "Chemistry", exam: "NEET UG", tagline: "Three personalities in one subject: physical logic, inorganic patterns, organic storytelling.",
    color: "#E8590C",
    chapters: [
      { name: "Some Basic Concepts & Atomic Structure", topics: ["Mole concept", "Stoichiometry", "Quantum numbers", "Electronic configuration"], weight: "Medium" },
      { name: "Classification & Chemical Bonding", topics: ["Periodic trends", "VSEPR & hybridisation", "Molecular orbital theory", "Hydrogen bonding"], weight: "High" },
      { name: "Thermodynamics & Equilibrium", topics: ["Enthalpy & entropy", "Gibbs energy", "Le Chatelier's principle", "Ionic equilibrium & pH"], weight: "High" },
      { name: "Redox & Electrochemistry", topics: ["Oxidation numbers", "Galvanic cells", "Nernst equation", "Electrolysis"], weight: "Medium" },
      { name: "Chemical Kinetics & Solutions", topics: ["Rate laws", "Arrhenius equation", "Concentration terms", "Colligative properties"], weight: "Medium" },
      { name: "p-Block, d-Block & Coordination Compounds", topics: ["Group trends", "Transition metals", "Ligands & nomenclature", "Crystal field basics"], weight: "High" },
      { name: "Organic Basics & Hydrocarbons", topics: ["Isomerism", "Inductive & resonance effects", "Alkanes, alkenes, alkynes", "Aromaticity"], weight: "High" },
      { name: "Haloalkanes, Alcohols & Ethers", topics: ["SN1 vs SN2", "Elimination", "Alcohol reactions", "Phenols"], weight: "Medium" },
      { name: "Aldehydes, Ketones, Acids & Amines", topics: ["Nucleophilic addition", "Named reactions", "Carboxylic acids", "Amines & diazonium salts"], weight: "High" },
      { name: "Biomolecules & Practical Chemistry", topics: ["Carbohydrates", "Proteins & enzymes", "Salt analysis", "Titrations"], weight: "Steady" },
    ],
  },
  {
    subject: "Biology", exam: "NEET UG", tagline: "Half the paper, most of the rank — NCERT lines, diagrams and relentless revision win here.",
    color: "#178A50",
    chapters: [
      { name: "Diversity of Living World", topics: ["Taxonomy", "Plant kingdom", "Animal kingdom", "Classification systems"], weight: "Medium" },
      { name: "Structural Organisation", topics: ["Morphology of flowering plants", "Anatomy of flowering plants", "Animal tissues", "Frog anatomy"], weight: "Steady" },
      { name: "Cell: The Unit of Life & Biomolecules", topics: ["Organelles", "Cell cycle & division", "Enzymes", "Macromolecules"], weight: "High" },
      { name: "Plant Physiology", topics: ["Photosynthesis", "Respiration in plants", "Plant growth & hormones", "Transport in plants"], weight: "High" },
      { name: "Human Physiology", topics: ["Digestion & absorption", "Breathing & exchange of gases", "Body fluids & circulation", "Excretion, locomotion & neural control"], weight: "High" },
      { name: "Reproduction", topics: ["Sexual reproduction in flowering plants", "Human reproduction", "Reproductive health", "Strategies for enhancement"], weight: "Medium" },
      { name: "Genetics & Evolution", topics: ["Principles of inheritance", "Molecular basis of inheritance", "DNA replication & transcription", "Evolution"], weight: "High" },
      { name: "Biology & Human Welfare", topics: ["Human health & disease", "Microbes in human welfare", "Immunity", "Cancer & AIDS awareness"], weight: "Medium" },
      { name: "Biotechnology", topics: ["Principles & processes", "Applications", "Genetic engineering tools", "Bioethics"], weight: "Medium" },
      { name: "Ecology & Environment", topics: ["Organisms & populations", "Ecosystem", "Biodiversity & conservation", "Ecological succession"], weight: "Medium" },
    ],
  },
  {
    subject: "Maths", exam: "JEE Main / JEE Advanced", tagline: "For JEE Main and JEE Advanced aspirants: algebra, calculus and geometry trained as problem-solving routines, not formula lists.",
    color: "#7048E8",
    chapters: [
      { name: "Sets, Relations, Functions & Trigonometry", topics: ["Sets & relations", "Types of functions", "Trigonometric equations", "Inverse trigonometric functions"], weight: "High" },
      { name: "Complex Numbers & Quadratic Equations", topics: ["Argand plane & modulus", "Roots of unity", "Nature of roots", "Equations with given roots"], weight: "High" },
      { name: "Matrices & Determinants", topics: ["Matrix operations", "Inverse of a matrix", "Properties of determinants", "System of linear equations"], weight: "High" },
      { name: "Permutations, Combinations & Binomial Theorem", topics: ["Counting principles", "Circular arrangements", "General term", "Binomial coefficients"], weight: "Medium" },
      { name: "Sequences, Series & Mathematical Induction", topics: ["AP, GP & HP", "Sum of special series", "AM–GM inequality", "Induction proofs"], weight: "Medium" },
      { name: "Limits, Continuity & Differentiability", topics: ["Standard limits", "Continuity checks", "Derivatives of composite functions", "L'Hôpital's rule"], weight: "High" },
      { name: "Applications of Derivatives", topics: ["Tangents & normals", "Monotonicity", "Maxima & minima", "Rate of change"], weight: "High" },
      { name: "Integrals & Differential Equations", topics: ["Indefinite integration", "Definite integrals & area", "Integration by parts", "First-order differential equations"], weight: "High" },
      { name: "Coordinate Geometry", topics: ["Straight lines", "Circles", "Parabola, ellipse & hyperbola", "Pair of lines"], weight: "High" },
      { name: "Vectors, 3D Geometry, Probability & Statistics", topics: ["Dot & cross products", "Lines & planes in 3D", "Conditional probability & Bayes' theorem", "Mean, variance & standard deviation"], weight: "High" },
    ],
  },
];

export const topicCount = (s: SubjectInfo) => s.chapters.reduce((n, c) => n + c.topics.length, 0);

export const FREQUENCY: { topic: string; subject: Subject; value: number }[] = [
  { topic: "Human Physiology", subject: "Biology", value: 92 },
  { topic: "Genetics & Molecular Basis", subject: "Biology", value: 84 },
  { topic: "Rotational Motion", subject: "Physics", value: 76 },
  { topic: "Organic Name Reactions", subject: "Chemistry", value: 73 },
  { topic: "Current Electricity", subject: "Physics", value: 68 },
  { topic: "Chemical Bonding", subject: "Chemistry", value: 64 },
  { topic: "Cell Biology", subject: "Biology", value: 59 },
  { topic: "Optics", subject: "Physics", value: 55 },
  { topic: "Calculus (JEE Maths)", subject: "Maths", value: 88 },
  { topic: "Coordinate Geometry (JEE Maths)", subject: "Maths", value: 71 },
];

export const BUCKETS = [
  { name: "Learn first", desc: "High return, high confidence. Master these before anything else.", items: ["Human Physiology", "Genetics", "Rotational Motion", "Chemical Bonding", "Calculus (JEE Maths)"] },
  { name: "Revise next", desc: "Solid marks once the basics are warm. Schedule weekly revisits.", items: ["Current Electricity", "Organic Name Reactions", "Cell Biology", "Thermodynamics"] },
  { name: "Keep warm", desc: "Lower frequency, easy to forget. Ten-minute refreshers are enough.", items: ["Units & Measurement", "Biomolecules", "Ecology terms", "Practical Chemistry", "Statistics (JEE Maths)"] },
];

export interface Lecture { title: string; subject: Subject; chapter: string; mins: number; level: string; desc: string; }
export const LECTURES: Lecture[] = [
  { title: "Friction, Without the Fear", subject: "Physics", chapter: "Laws of Motion & Friction", mins: 42, level: "Foundation", desc: "Free-body diagrams and the two questions to ask before any friction problem." },
  { title: "Torque Is a Lever, Not a Formula", subject: "Physics", chapter: "Rotational Motion", mins: 55, level: "Advanced", desc: "Build intuition for moment of inertia with doors, wheels and rolling races." },
  { title: "Bonding Shapes You Can Draw Blindfolded", subject: "Chemistry", chapter: "Chemical Bonding", mins: 48, level: "Foundation", desc: "VSEPR as a drawing routine: domains, lone pairs, shape, name." },
  { title: "The Carbonyl Story", subject: "Chemistry", chapter: "Aldehydes & Ketones", mins: 60, level: "Advanced", desc: "One electrophilic carbon explains a dozen name reactions." },
  { title: "Trace a Breath, Trace a Bite", subject: "Biology", chapter: "Human Physiology", mins: 50, level: "Foundation", desc: "Two journeys through the body that connect five chapters." },
  { title: "Punnett Squares at Speed", subject: "Biology", chapter: "Genetics & Evolution", mins: 38, level: "Foundation", desc: "Ratio-spotting shortcuts for dihybrid crosses under time pressure." },
  { title: "Kirchhoff in Three Moves", subject: "Physics", chapter: "Current Electricity", mins: 44, level: "Advanced", desc: "Symmetry and equipotentials before equations." },
  { title: "Equilibrium Shifts, Visualised", subject: "Chemistry", chapter: "Equilibrium", mins: 40, level: "Foundation", desc: "Le Chatelier as a tug-of-war you can picture." },
  { title: "Limits Without Guesswork (JEE Maths)", subject: "Maths", chapter: "Limits, Continuity & Differentiability", mins: 52, level: "Foundation", desc: "Standard forms, factorisation and the order to try them in — for JEE Main and JEE Advanced." },
  { title: "Conics as One Family (JEE Maths)", subject: "Maths", chapter: "Coordinate Geometry", mins: 58, level: "Advanced", desc: "Parabola, ellipse and hyperbola from a single focus–directrix idea." },
  { title: "Vectors in 3D, Drawn Properly (JEE Maths)", subject: "Maths", chapter: "Vectors & 3D Geometry", mins: 46, level: "Foundation", desc: "Dot and cross products as geometry first, algebra second." },
];

export const LIVE_TESTS = [
  { title: "JEE Advanced 2027", when: "23 May 2027 · IIT Delhi (organising institute)", subjects: "Physics + Chemistry + Maths", questions: 0, note: "Official date from the JEE Advanced portal. Check the portal for the information brochure and registration windows.", link: "https://jeeadv.ac.in/" },
  { title: "JEE Main — NTA portal", when: "Session dates & notices on the official portal", subjects: "Physics + Chemistry + Maths", questions: 0, note: "Registration, admit cards, answer keys and results are published by NTA on the JEE Main portal.", link: "https://jeemain.nta.nic.in/" },
  { title: "NEET UG — NTA portal", when: "Exam notice, dates & answer keys on the official portal", subjects: "Physics + Chemistry + Biology", questions: 180, note: "NEET UG is one paper of 180 questions for 720 marks. Always confirm dates on the official NTA NEET portal.", link: "https://neet.nta.nic.in/" },
  { title: "NEET UG counselling — MCC", when: "All India Quota counselling schedule on MCC", subjects: "MBBS / BDS counselling", questions: 0, note: "Seat matrix, choice filling and allotment rounds for AIQ seats are run by the Medical Counselling Committee.", link: "https://mcc.nic.in/" },
];

export const STR = {
  en: {
    features: "Features", syllabus: "Syllabus", resources: "Resources", lectures: "Lectures",
    mocks: "Mocks", live: "Exam Calendar", colleges: "Colleges", more: "More",
    community: "Community", about: "About", contact: "Contact",
    login: "Login", create: "Create account", dashboard: "Dashboard",
    heroTitle: "Climb toward your white coat, one honest day at a time.",
    heroSub: "Resources, mocks, strategies and a community that keeps NEET preparation calm, clear and consistent — plus Maths for JEE Main and JEE Advanced aspirants.",
    explore: "Explore Resources", practise: "Start Practising",
    search: "Search", reader: "NCERT Reader", sourceLabel: "Official NCERT source",
  },
  hi: {
    features: "विशेषताएँ", syllabus: "पाठ्यक्रम", resources: "संसाधन", lectures: "लेक्चर",
    mocks: "मॉक टेस्ट", live: "परीक्षा कैलेंडर", colleges: "कॉलेज", more: "और",
    community: "समुदाय", about: "हमारे बारे में", contact: "संपर्क",
    login: "लॉगिन", create: "खाता बनाएँ", dashboard: "डैशबोर्ड",
    heroTitle: "अपने सफ़ेद कोट की ओर बढ़ें, एक-एक ईमानदार दिन के साथ।",
    heroSub: "संसाधन, मॉक टेस्ट, रणनीतियाँ और एक समुदाय — NEET की तैयारी शांत, स्पष्ट और निरंतर, साथ में JEE Main और JEE Advanced के लिए गणित।",
    explore: "संसाधन देखें", practise: "अभ्यास शुरू करें",
    search: "खोजें", reader: "NCERT रीडर", sourceLabel: "आधिकारिक NCERT स्रोत",
  },
} as const;
export type Lang = keyof typeof STR;

/* ---------- NCERT books & PYQs (real content) ---------- */

export interface NcertChapter { n: number; name: string; }
export interface NcertBook {
  subject: Subject; classLevel: 11 | 12; part: string; code: string; chapters: NcertChapter[];
}
const ch = (start: number, names: string[]): NcertChapter[] => names.map((name, i) => ({ n: start + i, name }));

export const NCERT_BOOKS: NcertBook[] = [
  { subject: "Biology", classLevel: 11, part: "Biology", code: "kebo1", chapters: ch(1, ["The Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Flowering Plants", "Anatomy of Flowering Plants", "Structural Organisation in Animals", "Cell: The Unit of Life", "Biomolecules", "Cell Cycle and Cell Division", "Photosynthesis in Higher Plants", "Respiration in Plants", "Plant Growth and Development", "Breathing and Exchange of Gases", "Body Fluids and Circulation", "Excretory Products and their Elimination", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration"]) },
  { subject: "Biology", classLevel: 12, part: "Biology", code: "lebo1", chapters: ch(1, ["Sexual Reproduction in Flowering Plants", "Human Reproduction", "Reproductive Health", "Principles of Inheritance and Variation", "Molecular Basis of Inheritance", "Evolution", "Human Health and Disease", "Microbes in Human Welfare", "Biotechnology: Principles and Processes", "Biotechnology and Its Applications", "Organisms and Populations", "Ecosystem", "Biodiversity and Conservation"]) },
  { subject: "Physics", classLevel: 11, part: "Physics Part I", code: "keph1", chapters: ch(1, ["Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation"]) },
  { subject: "Physics", classLevel: 11, part: "Physics Part II", code: "keph2", chapters: ch(8, ["Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"]) },
  { subject: "Physics", classLevel: 12, part: "Physics Part I", code: "leph1", chapters: ch(1, ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves"]) },
  { subject: "Physics", classLevel: 12, part: "Physics Part II", code: "leph2", chapters: ch(9, ["Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics: Materials, Devices and Simple Circuits"]) },
  { subject: "Chemistry", classLevel: 11, part: "Chemistry Part I", code: "kech1", chapters: ch(1, ["Some Basic Concepts of Chemistry", "Atomic Structure", "Classification of Elements and Periodicity in Properties", "Chemical Bonding and Molecular Structure", "Thermodynamics", "Equilibrium"]) },
  { subject: "Chemistry", classLevel: 11, part: "Chemistry Part II", code: "kech2", chapters: ch(7, ["Redox Reactions", "Organic Chemistry: Basic Principles and Techniques", "Hydrocarbons"]) },
  { subject: "Chemistry", classLevel: 12, part: "Chemistry Part I", code: "lech1", chapters: ch(1, ["Solutions", "Electrochemistry", "Chemical Kinetics", "The p-Block Elements", "The d- and f-Block Elements"]) },
  { subject: "Chemistry", classLevel: 12, part: "Chemistry Part II", code: "lech2", chapters: ch(6, ["Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules"]) },
  { subject: "Maths", classLevel: 11, part: "Mathematics", code: "kemh1", chapters: ch(1, ["Sets", "Relations and Functions", "Trigonometric Functions", "Complex Numbers and Quadratic Equations", "Linear Inequalities", "Permutations and Combinations", "Binomial Theorem", "Sequences and Series", "Straight Lines", "Conic Sections", "Introduction to Three Dimensional Geometry", "Limits and Derivatives", "Statistics", "Probability"]) },
  { subject: "Maths", classLevel: 12, part: "Mathematics Part I", code: "lemh1", chapters: ch(1, ["Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Application of Derivatives"]) },
  { subject: "Maths", classLevel: 12, part: "Mathematics Part II", code: "lemh2", chapters: ch(7, ["Integrals", "Application of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"]) },
];

/**
 * Official NCERT chapter PDF, loaded directly from ncert.nic.in.
 * File names are sequential within each book part, NOT the chapter number:
 * Wave Optics (Physics Part II, Ch. 10) is leph202.pdf, Alcohols (Chemistry
 * Part II, Ch. 7) is lech202.pdf, Probability (Maths Part II, Ch. 13) is
 * lemh207.pdf. Verified against ncert.nic.in chapter files 2026-12-12.
 */
export const chapterFileIndex = (book: NcertBook, chapterN: number) =>
  Math.max(1, book.chapters.findIndex((c) => c.n === chapterN) + 1);
export const ncertPdfUrl = (book: NcertBook, chapterN: number) =>
  `https://ncert.nic.in/textbook/pdf/${book.code}${String(chapterFileIndex(book, chapterN)).padStart(2, "0")}.pdf`;

export const OFFICIAL_LINKS = [
  { label: "NCERT Textbooks (official PDFs)", url: "https://ncert.nic.in/textbook.php" },
  { label: "NTA NEET UG portal", url: "https://neet.nta.nic.in/" },
  { label: "NTA JEE Main portal", url: "https://jeemain.nta.nic.in/" },
  { label: "JEE Advanced portal", url: "https://jeeadv.ac.in/" },
  { label: "MCC NEET UG counselling", url: "https://mcc.nic.in/" },
] as const;

export interface Pyq {
  exam: string; subject: Subject; classLevel: 11 | 12; chapter: string; topic: string;
  question: string; options: string[]; answer: string; explanation: string; source: string;
  /** NCERT section the question was asked from, e.g. "8.5.3 Endomembrane System". */
  section?: string;
  /** Printed NCERT page of that paragraph, when verified. */
  ncertPage?: number;
  /** The exact paragraph/concept asked from, described in our own words. */
  paragraph?: string;
  /** Short verbatim phrases from that NCERT paragraph, used to find and
   *  highlight the paragraph in the rendered PDF page (checked against the
   *  official chapter PDFs 2026-12-12). */
  find?: string[];
}

// Real previous-year questions, paraphrased briefly; correct answer given by
// content (option order varies by booklet/shift). Sources checked 2026-12-12.
export const PYQS: Pyq[] = [
  { exam: "NEET UG 2025", subject: "Biology", classLevel: 11, chapter: "Breathing and Exchange of Gases", topic: "Respiratory disorders — match the following", question: "Match: Emphysema, Angina Pectoris, Glomerulonephritis and Tetany with their descriptions.", options: ["Emphysema–damaged alveolar walls; Angina–chest pain from insufficient O₂ to heart muscle; Glomerulonephritis–inflammation of kidney glomeruli; Tetany–rapid muscle spasms from low Ca⁺⁺", "Emphysema–low Ca⁺⁺ spasms; Angina–kidney inflammation; Glomerulonephritis–damaged alveoli; Tetany–chest pain"], answer: "Emphysema–damaged alveolar walls/decreased respiratory surface; Angina–acute chest pain, insufficient O₂ to heart muscle; Glomerulonephritis–inflammation of glomeruli; Tetany–rapid spasms, low Ca⁺⁺.", explanation: "Each disorder sits in a different Human Physiology chapter — NCERT lines on emphysema and tetany are asked repeatedly.", source: "https://neetcoaching.com/neet/pyq/biology/breathing-and-exchange-of-gases/" },
  { exam: "NEET UG 2024", subject: "Biology", classLevel: 11, chapter: "Breathing and Exchange of Gases", topic: "Pulmonary capacities", question: "Match Expiratory Capacity, Functional Residual Capacity, Vital Capacity and Inspiratory Capacity with their volume sums.", options: ["EC=TV+ERV; FRC=ERV+RV; VC=ERV+TV+IRV; IC=TV+IRV", "EC=TV+IRV; FRC=TV+RV; VC=ERV+RV; IC=ERV+TV"], answer: "EC = TV + ERV; FRC = ERV + RV; VC = ERV + TV + IRV; IC = TV + IRV.", explanation: "Capacities are sums of volumes — residual volume (RV) is in FRC and total lung capacity, never in vital capacity.", source: "https://neetcoaching.com/neet/pyq/biology/breathing-and-exchange-of-gases/" },
  { exam: "NEET UG 2023", subject: "Biology", classLevel: 12, chapter: "Principles of Inheritance and Variation", topic: "Pleiotropy", question: "Pleiotropism refers to:", options: ["Several alleles controlling one character", "A single gene affecting multiple phenotypic expressions", "Two genes affecting one character", "Crossing over between homologous chromosomes"], answer: "A single gene affecting multiple phenotypic expression.", explanation: "Contrast with polygenic inheritance, where many genes affect one trait (e.g. human skin colour).", source: "https://www.medicneet.com/biology/learn/principles-of-inheritance-and-variation/pleiotropy-vs-polygenic-inheritance" },
  { exam: "NEET UG 2024", subject: "Biology", classLevel: 12, chapter: "Molecular Basis of Inheritance", topic: "Lac operon", question: "Lactose is transported into the bacterial cell by:", options: ["Beta-galactosidase", "Acetylase", "Permease", "Polymerase"], answer: "Permease.", explanation: "The lac y gene codes for permease; lac z codes for β-galactosidase, which hydrolyses lactose inside the cell.", source: "https://pareeksha.in/blog/molecular-basis-of-inheritance-neet-pyq" },
  { exam: "NEET UG 2023", subject: "Biology", classLevel: 11, chapter: "Cell: The Unit of Life", topic: "Endomembrane system", question: "Which of these are NOT part of the endomembrane system? A. Mitochondria B. Endoplasmic reticulum C. Chloroplasts D. Golgi complex E. Peroxisomes", options: ["A, C and E only", "B, D and E only", "A, B and C only", "C, D and E only"], answer: "A, C and E only (mitochondria, chloroplasts, peroxisomes).", explanation: "The endomembrane system is ER, Golgi, lysosomes and vacuoles — organelles whose functions are coordinated.", source: "https://neetcoaching.com/neet/pyq/biology/cell-the-unit-of-life/" },
  { exam: "NEET UG 2023", subject: "Biology", classLevel: 11, chapter: "Cell Cycle and Cell Division", topic: "DNA replication", question: "In eukaryotes, DNA replication occurs in which phase of the cell cycle?", options: ["S phase", "G1 phase", "G2 phase", "M phase"], answer: "S phase.", explanation: "DNA doubles in S phase; chromosome number stays the same until division.", source: "https://www.yneet.in/neet-question-papers/2023/biology" },
  { exam: "NEET UG 2024", subject: "Physics", classLevel: 11, chapter: "System of Particles and Rotational Motion", topic: "Moment of inertia of a rod", question: "A thin rod has moment of inertia 2400 g·cm² about an axis through its midpoint, perpendicular to its length. Its mass is 400 g. Its length is:", options: ["8.5 cm", "17.5 cm", "20.7 cm", "72.0 cm"], answer: "8.5 cm.", explanation: "I = ML²/12, so L = √(12I/M) = √(12×2400/400) = √72 ≈ 8.5 cm.", source: "https://pareeksha.in/blog/system-of-particles-and-rotational-motion-neet-pyq" },
  { exam: "NEET UG 2023 (Manipur paper)", subject: "Physics", classLevel: 12, chapter: "Current Electricity", topic: "Potentiometer & internal resistance", question: "A cell of internal resistance 1 Ω balances at 330 cm on a potentiometer. With a 2 Ω external resistance connected, the balancing length becomes:", options: ["220 cm", "330 cm", "115 cm", "332 cm"], answer: "220 cm.", explanation: "l₂/l₁ = R/(R+r) = 2/3, so l₂ = 330 × 2/3 = 220 cm.", source: "https://www.medicneet.com/physics/concept/current-electricity/potentiometer-measuring-internal-resistance" },
  { exam: "NEET UG 2024", subject: "Physics", classLevel: 12, chapter: "Wave Optics", topic: "Young's double-slit with white light", question: "In Young's double-slit experiment, the monochromatic source is replaced by white light. What is observed?", options: ["The interference pattern disappears", "Central fringe is dark, surrounded by coloured fringes", "Central bright white fringe surrounded by a few coloured fringes", "All bright fringes have equal width"], answer: "Central bright white fringe surrounded by a few coloured fringes.", explanation: "At zero path difference all colours constructively interfere (white); away from centre, fringes separate by wavelength.", source: "https://pareeksha.in/blog/wave-optics-neet-pyq" },
  { exam: "NEET UG 2025", subject: "Chemistry", classLevel: 11, chapter: "Chemical Bonding and Molecular Structure", topic: "Bond order (MOT)", question: "Statement I: A hypothetical diatomic molecule with bond order zero is quite stable. Statement II: As bond order increases, bond length increases.", options: ["Both statements are true", "Statement I true, II false", "Statement I false, II true", "Both statements are false"], answer: "Both statements are false.", explanation: "Bond order zero means the molecule does not exist; higher bond order means shorter, stronger bonds.", source: "https://neetcoaching.com/neet/pyq/chemistry/chemical-bonding-and-molecular-structure/" },
  { exam: "NEET UG 2024", subject: "Chemistry", classLevel: 11, chapter: "Chemical Bonding and Molecular Structure", topic: "VSEPR shapes — match the following", question: "Match NH₃, BrF₅, XeF₄ and SF₆ with their shapes.", options: ["NH₃–trigonal pyramidal; BrF₅–square pyramidal; XeF₄–square planar; SF₆–octahedral", "NH₃–trigonal planar; BrF₅–octahedral; XeF₄–tetrahedral; SF₆–square planar"], answer: "NH₃ trigonal pyramidal; BrF₅ square pyramidal; XeF₄ square planar; SF₆ octahedral.", explanation: "Count bond pairs and lone pairs: NH₃ (3+1), BrF₅ (5+1), XeF₄ (4+2), SF₆ (6+0).", source: "https://neetcoaching.com/neet/pyq/chemistry/chemical-bonding-and-molecular-structure/" },
  { exam: "NEET UG 2024", subject: "Chemistry", classLevel: 12, chapter: "Alcohols, Phenols and Ethers", topic: "Lucas test", question: "An alcohol C₄H₁₀O gives immediate turbidity with Lucas reagent at room temperature. Its IUPAC name is:", options: ["2-Methylpropan-2-ol", "Butan-2-ol", "Butan-1-ol", "2-Methylpropan-1-ol"], answer: "2-Methylpropan-2-ol.", explanation: "Immediate turbidity means a tertiary alcohol — the only tertiary C₄ alcohol is 2-methylpropan-2-ol.", source: "https://prepwiser.in/neet/questions/neet-2024-q057" },
  { exam: "NEET UG 2024", subject: "Chemistry", classLevel: 12, chapter: "Aldehydes, Ketones and Carboxylic Acids", topic: "Fehling's solution", question: "Fehling's solution 'A' is:", options: ["Aqueous copper sulphate", "Alkaline copper sulphate", "Alkaline sodium potassium tartrate", "Aqueous sodium citrate"], answer: "Aqueous copper sulphate.", explanation: "Fehling A is aqueous CuSO₄; Fehling B is alkaline sodium potassium tartrate (Rochelle salt).", source: "https://www.collegedekho.com/exam/neet-ug/question-paper-2024-esp" },
  { exam: "JEE Main 2024 (1 Feb, Shift 1)", subject: "Maths", classLevel: 12, chapter: "Probability", topic: "Bayes' theorem", question: "A bag has 8 balls, some white and some black. Four balls drawn without replacement are 2 white and 2 black. The probability that the bag had equal white and black balls is:", options: ["2/5", "2/7", "1/7", "1/5"], answer: "2/7.", explanation: "Apply Bayes' theorem over the possible white-ball counts 2–6, weighting by C(w,2)·C(8−w,2).", source: "https://zollege.in/news/e-301-jee-main-2024-question-paper-with-answer-key-pdf-mathematics-feb-1-shift-1-zpyp" },
  { exam: "JEE Main 2024 (1 Feb, Shift 1)", subject: "Maths", classLevel: 12, chapter: "Integrals", topic: "Definite integral", question: "∫₀^(π/4) x / (sin⁴2x + cos⁴2x) dx equals:", options: ["√2π²/8", "√2π²/16", "√2π²/32", "√2π²/64"], answer: "√2π²/32.", explanation: "Use the King property ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx, then simplify sin⁴+cos⁴ = 1 − ½sin²4x.", source: "https://zollege.in/news/e-301-jee-main-2024-question-paper-with-answer-key-pdf-mathematics-feb-1-shift-1-zpyp" },
  { exam: "JEE Main 2024 (1 Feb, Shift 1)", subject: "Maths", classLevel: 12, chapter: "Matrices", topic: "Determinants", question: "A = [[√2, 1], [−1, √2]], B = I, C = ABAᵀ and X = AᵀC²A. Then det(X) is:", options: ["243", "729", "27", "891"], answer: "729.", explanation: "det(A) = 3; det(X) = det(A)²·det(C)² and det(C) = det(A)², giving 3⁶ = 729.", source: "https://zollege.in/news/e-301-jee-main-2024-question-paper-with-answer-key-pdf-mathematics-feb-1-shift-1-zpyp" },
  { exam: "JEE Main 2020 (8 Jan, Shift 2)", subject: "Maths", classLevel: 12, chapter: "Probability", topic: "Events A and B", question: "P(exactly one of A, B occurs) = 2/5 and P(A ∪ B) = 1/2. Then P(A ∩ B) is:", options: ["0.10", "0.20", "0.01", "0.02"], answer: "0.10.", explanation: "P(A∪B) = P(exactly one) + P(both), so P(both) = 1/2 − 2/5 = 1/10.", source: "https://byjus.com/jee/jee-main-2020-question-paper-maths-jan-8-shift-2/" },
  { exam: "JEE Advanced 2023 (Paper 2)", subject: "Maths", classLevel: 12, chapter: "Probability", topic: "Stopping time", question: "A coin with P(head) = 1/3 is tossed until two consecutive tosses give the same result. The probability that it stops with a head is:", options: ["1/3", "5/21", "4/21", "2/7"], answer: "5/21.", explanation: "Sum the geometric series over stopping at tosses 2, 3, 4, … with final pair HH.", source: "https://collegedunia.com/news/e-330-jee-advanced-2023-paper-2-question-paper-with-answer-key" },
  { exam: "JEE Main 2025 (23 Jan, Shift 1)", subject: "Maths", classLevel: 12, chapter: "Probability", topic: "Dice with repeated faces", question: "Two dice have faces 1,1,2,2,3,4 and 1,2,2,3,3,4. The probability that the sum is 4 or 5 is:", options: ["4/9", "2/3", "1/2", "3/5"], answer: "1/2.", explanation: "Count favourable face pairs out of 36 equally likely pairs, respecting the repeated faces.", source: "https://gyanv.kineticsoftwaresolution.com/previous-year-papers/jee-main-2025-23-jan-shift-1-previous-year-paper" },
];

/* ---------- Page & paragraph anchors for the PYQ bank ----------
 * Every PYQ is mapped to the NCERT section and paragraph it was asked from,
 * with the printed page where verified (research 2026-12-12; see DATA-PLAN).
 * Paragraph labels are our own short descriptions of the concept — NCERT
 * text itself is never reproduced here; students read it in the PDF. */

const PYQ_ANCHORS: Record<string, { section: string; ncertPage?: number; paragraph: string }> = {
  "NEET UG 2025|Respiratory disorders — match the following": { section: "14.6 Disorders of Respiratory System", ncertPage: 190, paragraph: "Emphysema paragraph (damaged alveolar walls); angina, glomerulonephritis and tetany come from the circulation, excretion and locomotion chapters." },
  "NEET UG 2024|Pulmonary capacities": { section: "14.2.1 Respiratory Volumes and Capacities", ncertPage: 187, paragraph: "Definitions of inspiratory, expiratory, functional residual and vital capacities as sums of lung volumes." },
  "NEET UG 2023|Pleiotropy": { section: "4.5 Pleiotropy", ncertPage: 69, paragraph: "Single gene controlling several phenotypic expressions, contrasted with polygenic inheritance just above it." },
  "NEET UG 2024|Lac operon": { section: "5.8.1 The Lac Operon", ncertPage: 101, paragraph: "Structural genes lac z, lac y and lac a — permease (lac y) transports lactose into the cell." },
  "NEET UG 2023|Endomembrane system": { section: "8.5.3 Endomembrane System", paragraph: "Paragraph grouping ER, Golgi complex, lysosomes and vacuoles as one coordinated system." },
  "NEET UG 2023|DNA replication": { section: "10.1.1 Phases of Cell Cycle", ncertPage: 121, paragraph: "S phase paragraph — DNA replication doubles the DNA content." },
  "NEET UG 2024|Moment of inertia of a rod": { section: "6.9 Moment of Inertia", ncertPage: 116, paragraph: "Table 6.1 — moment of inertia of a thin rod about its midpoint, ML²/12." },
  "NEET UG 2023 (Manipur paper)|Potentiometer & internal resistance": { section: "3.10 Cells, emf, Internal Resistance", ncertPage: 93, paragraph: "Internal resistance of a cell. Note: the potentiometer method itself was deleted from the rationalised book — this is an old-NCERT topic." },
  "NEET UG 2024|Young's double-slit with white light": { section: "10.5 Interference of Light Waves and Young's Experiment", ncertPage: 265, paragraph: "Young's double-slit fringes — zero path difference at the centre for every colour." },
  "NEET UG 2025|Bond order (MOT)": { section: "4.8 Bonding in Some Homonuclear Diatomic Molecules", ncertPage: 125, paragraph: "Bond order from molecular orbitals — zero bond order means the molecule does not exist." },
  "NEET UG 2024|VSEPR shapes — match the following": { section: "4.4 Valence Shell Electron Pair Repulsion (VSEPR) Theory", paragraph: "VSEPR geometry table — shapes from bond pairs and lone pairs (NH₃, BrF₅, XeF₄, SF₆)." },
  "NEET UG 2024|Lucas test": { section: "7.4.4 Chemical Reactions", ncertPage: 208, paragraph: "Lucas reagent test distinguishing primary, secondary and tertiary alcohols by turbidity time." },
  "NEET UG 2024|Fehling's solution": { section: "8.4 Chemical Reactions", ncertPage: 239, paragraph: "Fehling's test for aldehydes — solution A is aqueous copper sulphate." },
  "JEE Main 2024 (1 Feb, Shift 1)|Bayes' theorem": { section: "13.5.3 Bayes' Theorem", ncertPage: 425, paragraph: "Bayes' theorem — probability of a cause given the observed outcome." },
  "JEE Main 2024 (1 Feb, Shift 1)|Definite integral": { section: "7.10 Some Properties of Definite Integrals", paragraph: "Property P4: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx (the King property)." },
  "JEE Main 2024 (1 Feb, Shift 1)|Determinants": { section: "3.4.5 Multiplication of Matrices", paragraph: "Matrix multiplication and transpose properties (determinant rules themselves are Ch. 4)." },
  "JEE Main 2020 (8 Jan, Shift 2)|Events A and B": { section: "13.2 Conditional Probability", ncertPage: 406, paragraph: "Addition rule background — union splits into exactly-one plus both." },
  "JEE Advanced 2023 (Paper 2)|Stopping time": { section: "13.4 Independent Events", paragraph: "Multiplication theorem for independent tosses, summed as a geometric series." },
  "JEE Main 2025 (23 Jan, Shift 1)|Dice with repeated faces": { section: "13.1 Introduction", ncertPage: 406, paragraph: "Classical probability counting over equally likely face pairs." },
};

// More real previous-year questions, each anchored to its NCERT paragraph.
const PYQS_EXTRA: Pyq[] = [
  { exam: "NEET UG 2025", subject: "Biology", classLevel: 11, chapter: "Cell: The Unit of Life", topic: "Mesosome", question: "The specialised membranous structure in prokaryotes that helps in cell-wall formation, DNA replication and respiration is:", options: ["Cristae", "Endoplasmic reticulum", "Mesosome", "Chromatophores"], answer: "Mesosome.", explanation: "Mesosomes are infoldings of the prokaryotic plasma membrane.", source: "https://neetcoaching.com/neet/pyq/biology/cell-the-unit-of-life/", section: "8.4.1 Cell Envelope and its Modifications", ncertPage: 90, paragraph: "Mesosome paragraph in the prokaryotic cell envelope discussion." },
  { exam: "NEET UG 2021", subject: "Biology", classLevel: 11, chapter: "Cell: The Unit of Life", topic: "Chromosome types", question: "A chromosome with the centromere in the middle, forming two equal arms, is:", options: ["Sub-metacentric", "Acrocentric", "Metacentric", "Telocentric"], answer: "Metacentric.", explanation: "Equal arms = metacentric; slightly unequal = sub-metacentric.", source: "https://neetcoaching.com/neet/pyq/biology/cell-the-unit-of-life/", section: "8.5.10 Nucleus", paragraph: "Chromosome classification by centromere position." },
  { exam: "NEET UG 2025", subject: "Biology", classLevel: 11, chapter: "Cell Cycle and Cell Division", topic: "Spindle fibres", question: "The main function of spindle fibres during mitosis is to:", options: ["Repair DNA", "Regulate cell growth", "Separate chromosomes", "Synthesise DNA"], answer: "Separate chromosomes.", explanation: "Spindle fibres pull sister chromatids to opposite poles.", source: "https://neetcoaching.com/neet/pyq/biology/cell-cycle-and-cell-division/", section: "10.2 M Phase", ncertPage: 122, paragraph: "M phase overview — spindle apparatus and chromosome movement." },
  { exam: "NEET UG 2024", subject: "Biology", classLevel: 11, chapter: "Cell Cycle and Cell Division", topic: "Kinetochores", question: "Spindle fibres attach to kinetochores of chromosomes during:", options: ["Prophase", "Metaphase", "Anaphase", "Telophase"], answer: "Metaphase.", explanation: "At metaphase, chromosomes align at the equator attached via kinetochores.", source: "https://www.bankofbiology.com/2018/07/cell-cycle-and-cell-division-entrance.html", section: "10.2.2 Metaphase", ncertPage: 123, paragraph: "Metaphase paragraph — kinetochore attachment and equatorial plate." },
  { exam: "NEET UG 2021", subject: "Biology", classLevel: 11, chapter: "Cell Cycle and Cell Division", topic: "Centromere division in meiosis", question: "In which stage of meiosis does the centromere divide?", options: ["Metaphase I", "Metaphase II", "Anaphase II", "Telophase II"], answer: "Anaphase II.", explanation: "Sister chromatids separate in anaphase II, as in mitosis.", source: "https://testbook.com/question-answer/which-of-the-following-stages-of-meiosis-involves--62cbfa43c5022a6aded9e82d/amp", section: "10.4.2 Meiosis II", ncertPage: 127, paragraph: "Meiosis II stages — anaphase II centromere splitting." },
  { exam: "NEET UG 2023", subject: "Biology", classLevel: 11, chapter: "Breathing and Exchange of Gases", topic: "Vital capacity", question: "Vital capacity of the lung is:", options: ["IRV + ERV + TV + RV", "IRV + ERV + TV − RV", "IRV + ERV + TV", "IRV + ERV"], answer: "IRV + ERV + TV.", explanation: "Residual volume is never part of vital capacity.", source: "https://www.yneet.in/neet-practice/biology/breathing-and-exchange-of-gases", section: "14.2.1 Respiratory Volumes and Capacities", ncertPage: 187, paragraph: "Vital capacity definition among the pulmonary capacities." },
  { exam: "NEET UG 2024", subject: "Biology", classLevel: 11, chapter: "Breathing and Exchange of Gases", topic: "Oxyhaemoglobin formation", question: "Which factors are favourable for oxyhaemoglobin formation in the alveoli?", options: ["Low pCO₂ and high H⁺ concentration", "Low pCO₂ and high temperature", "High pO₂ and high pCO₂", "High pO₂ and lesser H⁺ concentration"], answer: "High pO₂ and lesser H⁺ concentration.", explanation: "High pO₂, low pCO₂, lesser H⁺ and lower temperature favour O₂ binding.", source: "https://trackprep.in/blog/breathing-and-exchange-of-gases-neet-notes-questions", section: "14.4.1 Transport of Oxygen", ncertPage: 189, paragraph: "Oxygen dissociation curve factors paragraph." },
  { exam: "NEET UG 2025", subject: "Biology", classLevel: 12, chapter: "Principles of Inheritance and Variation", topic: "Polygenic inheritance", question: "The pattern of inheritance for a polygenic trait is:", options: ["Mendelian", "Non-Mendelian", "Autosomal dominant", "X-linked recessive"], answer: "Non-Mendelian.", explanation: "Many genes plus environment give a continuous, non-Mendelian pattern.", source: "https://pareeksha.in/blog/principles-of-inheritance-and-variation-neet-pyq", section: "4.4 Polygenic Inheritance", ncertPage: 69, paragraph: "Polygenic trait paragraph — graded phenotypic expression." },
  { exam: "NEET UG 2025", subject: "Biology", classLevel: 12, chapter: "Principles of Inheritance and Variation", topic: "Dihybrid cross", question: "In a cross RRYY × rryy, the F₂ phenotypic ratio is:", options: ["9:7", "1:2:1", "3:1", "9:3:3:1"], answer: "9:3:3:1.", explanation: "Independent assortment of two gene pairs gives the classic dihybrid ratio.", source: "https://medicine.careers360.com/articles/principles-of-inheritance-and-variation-neet-pyq?ici=exam_article_block&icn=article_page", section: "4.3.1 Law of Independent Assortment", paragraph: "Dihybrid cross and independent assortment discussion." },
  { exam: "NEET UG 2024", subject: "Biology", classLevel: 12, chapter: "Principles of Inheritance and Variation", topic: "Incomplete dominance", question: "A pink-flowered snapdragon crossed with a red-flowered snapdragon gives progeny that are:", options: ["Only red", "Red and pink", "Only pink", "Red, pink and white"], answer: "Red and pink.", explanation: "Rr × RR gives half RR (red) and half Rr (pink).", source: "https://edurev.in/t/170125/NEET-Previous-Year-Questions-2016-22-Principles-o", section: "4.2.2 Incomplete Dominance", paragraph: "Snapdragon flower colour example of incomplete dominance." },
  { exam: "NEET UG 2025", subject: "Biology", classLevel: 12, chapter: "Molecular Basis of Inheritance", topic: "Human Genome Project", question: "The human chromosome with the highest number of genes is:", options: ["Chromosome 1", "Chromosome 10", "Chromosome X", "Chromosome Y"], answer: "Chromosome 1.", explanation: "Chromosome 1 has the most genes; Y has the fewest.", source: "https://edurev.in/t/170129/NEET-Previous-Year-Questions-2016-22-Molecular-Ba", section: "5.9.1 Salient Features of Human Genome", paragraph: "Human genome salient-features list." },
  { exam: "NEET UG 2023", subject: "Biology", classLevel: 12, chapter: "Molecular Basis of Inheritance", topic: "RNA polymerase III", question: "RNA polymerase III transcribes:", options: ["rRNAs (28S, 18S, 5.8S)", "tRNA, 5S rRNA and snRNA", "Precursor of mRNA (hnRNA)", "Only snRNA"], answer: "tRNA, 5S rRNA and snRNA.", explanation: "Pol I makes rRNA, Pol II makes hnRNA, Pol III makes tRNA/5S/snRNA.", source: "https://www.nextair.live/blog/molecular-basis-of-inheritance-neet-pyq", section: "5.5 Transcription", paragraph: "Three RNA polymerases paragraph in eukaryotes." },
  { exam: "NEET UG 2022", subject: "Biology", classLevel: 12, chapter: "Molecular Basis of Inheritance", topic: "Translation initiation", question: "Translation begins as soon as:", options: ["The larger subunit encounters mRNA", "Both subunits join the mRNA", "tRNA is activated and the larger subunit encounters mRNA", "The small subunit encounters mRNA"], answer: "The small subunit encounters mRNA.", explanation: "Initiation starts with the small ribosomal subunit binding mRNA.", source: "https://edurev.in/t/170129/NEET-Previous-Year-Questions-2016-22-Molecular-Ba", section: "5.7 Translation", paragraph: "Translation initiation paragraph." },
  { exam: "NEET UG 2025", subject: "Physics", classLevel: 11, chapter: "System of Particles and Rotational Motion", topic: "Angular momentum conservation", question: "The Sun's period of rotation is 27 days. If its radius doubles with no external influence, the new period is:", options: ["115 days", "108 days", "100 days", "105 days"], answer: "108 days.", explanation: "I ∝ R² and angular momentum is conserved, so T becomes 4×.", source: "https://edurev.in/t/169647/NEET-Previous-year-questions-2014-23-System-of-Particles-Rotational-Motion", section: "6.12 Angular Momentum in Rotation about a Fixed Axis", paragraph: "Conservation of angular momentum examples." },
  { exam: "NEET UG 2025", subject: "Physics", classLevel: 11, chapter: "System of Particles and Rotational Motion", topic: "Moment of inertia — cut sphere", question: "A sphere of radius R is cut from a solid sphere of radius 2R. The ratio of moment of inertia of the smaller sphere to the remaining part about the Y-axis is:", options: ["7/57", "7/64", "7/8", "7/40"], answer: "7/57.", explanation: "Subtract the cut sphere's I from the whole sphere's I about the same axis.", source: "https://edurev.in/t/169647/NEET-Previous-year-questions-2014-23-System-of-Particles-Rotational-Motion", section: "6.9 Moment of Inertia", ncertPage: 116, paragraph: "Table 6.1 — solid sphere moment of inertia, 2MR²/5." },
  { exam: "NEET UG 2023 (Manipur paper)", subject: "Physics", classLevel: 11, chapter: "System of Particles and Rotational Motion", topic: "Torque and angular acceleration", question: "A constant torque of 100 N·m acts on a body of moment of inertia 300 kg·m², initially at rest. Its angular velocity after 3 s is:", options: ["1 rad/s", "5 rad/s", "10 rad/s", "15 rad/s"], answer: "1 rad/s.", explanation: "α = τ/I = 1/3 rad/s², so ω = αt = 1 rad/s.", source: "https://mcp.neetprep.com/questions?courseId=8&testId=5057791-NEET-Exam-Paper-Manipur-Q&questionId=368321-following-statements-correct-context-Golgi-apparatusAIt-important-site-formation-glycoprotein-glycolipidsBItproduces-cellular-energy-form-ATPCIt-modifies-protein-synthesizedby-ribosomes-ERDIt-facilitates-transport-ionsEIt-provides-mechanicalsupportChoose-appropriate-answer-options-given-belowB-C-onlyA-C-onlyA-D-onlyD-E", section: "6.11 Dynamics of Rotational Motion about a Fixed Axis", paragraph: "τ = Iα relation for fixed-axis rotation." },
  { exam: "NEET UG 2024 (Re-exam)", subject: "Physics", classLevel: 12, chapter: "Current Electricity", topic: "Drift velocity", question: "A wire of diameter d carrying 100 mA has electron drift velocity v. If the diameter is d/2 and current 200 mA, the drift velocity is:", options: ["4v", "8v", "v", "2v"], answer: "8v.", explanation: "v_d = I/(neA): current doubles, area quarters, so v_d rises 8×.", source: "https://www.vocostudy.com/neet/physics/current-electricity/pyq", section: "3.5 Drift of Electrons and the Origin of Resistivity", ncertPage: 84, paragraph: "Drift velocity relation I = neAv_d." },
  { exam: "NEET UG 2022", subject: "Physics", classLevel: 12, chapter: "Current Electricity", topic: "Current density", question: "A copper wire (length 10 m, radius 10⁻²/√π m) has resistance 10 Ω. The current density in it when the electric field is 10 V/m is:", options: ["10⁵ A/m²", "10⁴ A/m²", "10⁶ A/m²", "10⁻⁵ A/m²"], answer: "10⁵ A/m².", explanation: "J = E/ρ with ρ from R = ρl/A.", source: "https://www.neetprep.com/questions/2369-Physics/7825-Current-Electricity?courseId=8&testId=1568843-Recommended-PYQs-STRICTLY-NCERT-Based-&subtopicId=404-Current--Current-Density", section: "3.5 Drift of Electrons and the Origin of Resistivity", ncertPage: 84, paragraph: "Current density and resistivity relation J = σE." },
  { exam: "NEET UG 2021", subject: "Physics", classLevel: 12, chapter: "Current Electricity", topic: "Drift velocity relations — match", question: "Match: drift velocity, resistivity, relaxation period, current density with eEτ/m, E/J, m/(ne²ρ), ne·v_d.", options: ["v_d=eEτ/m; ρ=E/J; τ=m/(ne²ρ); J=ne·v_d", "v_d=E/J; ρ=eEτ/m; τ=ne·v_d; J=m/(ne²ρ)"], answer: "v_d = eEτ/m; ρ = E/J; τ = m/(ne²ρ); J = ne·v_d.", explanation: "All four relations come from the drift-velocity derivation.", source: "https://www.neetprep.com/questions/2369-Physics/7825-Current-Electricity?courseId=8&testId=1568843-Recommended-PYQs-STRICTLY-NCERT-Based-&subtopicId=404-Current--Current-Density", section: "3.5 Drift of Electrons and the Origin of Resistivity", ncertPage: 84, paragraph: "Relaxation time and resistivity derivation." },
  { exam: "NEET UG 2023", subject: "Physics", classLevel: 12, chapter: "Wave Optics", topic: "Angular fringe separation", question: "Statement I: In Young's experiment, angular separation of fringes stays constant if the screen moves away. Statement II: Increasing wavelength decreases angular separation.", options: ["Both statements are true", "Both statements are false", "Statement I true, II false", "Statement I false, II true"], answer: "Statement I true, II false.", explanation: "Angular width = λ/d — independent of screen distance, proportional to λ.", source: "https://www.nextnotebook.com/neet/physics/wave-optics", section: "10.5 Interference of Light Waves and Young's Experiment", ncertPage: 266, paragraph: "Fringe width and angular separation discussion." },
  { exam: "NEET UG 2023", subject: "Chemistry", classLevel: 11, chapter: "Chemical Bonding and Molecular Structure", topic: "Octet rule exceptions", question: "Among NH₃, AlCl₃, BeCl₂, CCl₄ and PCl₅, the number of species NOT having 8 electrons around the central atom is:", options: ["3", "2", "4", "1"], answer: "3.", explanation: "AlCl₃ (6), BeCl₂ (4) and PCl₅ (10) break the octet.", source: "https://www.scribd.com/document/676912060/undefined", section: "4.1.5 Limitations of the Octet Rule", paragraph: "Incomplete and expanded octet examples." },
  { exam: "NEET UG 2021", subject: "Chemistry", classLevel: 11, chapter: "Chemical Bonding and Molecular Structure", topic: "BF₃ hybridisation", question: "BF₃ is planar and electron-deficient. The hybridisation of boron and electrons around it are:", options: ["sp², 6", "sp², 8", "sp³, 4", "sp³, 6"], answer: "sp², 6.", explanation: "Three bond pairs, no lone pair: sp² with 6 electrons around B.", source: "https://www.scribd.com/document/676912060/undefined", section: "4.6 Hybridisation", ncertPage: 116, paragraph: "sp² hybridisation example — BF₃ geometry." },
  { exam: "NEET UG 2022", subject: "Chemistry", classLevel: 11, chapter: "Chemical Bonding and Molecular Structure", topic: "Lone pair repulsion", question: "Maximum lone pair–lone pair repulsion is present in:", options: ["SF₄", "XeF₂", "ClF₃", "IF₅"], answer: "XeF₂.", explanation: "XeF₂ has three lone pairs on xenon, the most of the four.", source: "https://www.scribd.com/document/676912060/undefined", section: "4.4 Valence Shell Electron Pair Repulsion (VSEPR) Theory", paragraph: "Repulsion order lp–lp > lp–bp > bp–bp." },
  { exam: "NEET UG 2025", subject: "Chemistry", classLevel: 12, chapter: "Alcohols, Phenols and Ethers", topic: "Cyclic ether isomers", question: "The total number of isomers (structural + stereoisomers) of cyclic ethers with formula C₄H₈O is:", options: ["10", "11", "6", "8"], answer: "10.", explanation: "Count ring sizes, methyl positions and cis/trans pairs.", source: "https://neetcoaching.com/neet/pyq/chemistry/alcohols-phenols-and-ethers/", section: "7.6 Ethers", ncertPage: 215, paragraph: "Ether classification and structure discussion." },
  { exam: "NEET UG 2023", subject: "Chemistry", classLevel: 12, chapter: "Alcohols, Phenols and Ethers", topic: "Oxidation of alcohols", question: "Which reagents convert alcohols to carboxylic acids? (A) CrO₃–H₂SO₄ (B) K₂Cr₂O₇ + H₂SO₄ (C) KMnO₄ + KOH, then H₃O⁺ (D) Cu at 573 K (E) CrO₃ + (CH₃CO)₂O", options: ["(B), (C), (D) only", "(B), (D), (E) only", "(A), (B), (C) only", "(A), (B), (E) only"], answer: "(A), (B), (C) only.", explanation: "Strong oxidants take primary alcohols to acids; Cu/573 K dehydrogenates, PCC-type reagent stops at aldehyde.", source: "https://edurev.in/t/169726/NEET-Previous-Year-Questions-2014-21-Alcohols-P", section: "7.4.4 Chemical Reactions", paragraph: "Oxidation of alcohols paragraph." },
  { exam: "NEET UG 2022 (Phase 1)", subject: "Chemistry", classLevel: 12, chapter: "Aldehydes, Ketones and Carboxylic Acids", topic: "Boiling points", question: "Statement I: Aldehydes/ketones boil higher than hydrocarbons of similar mass (dipole–dipole). Statement II: They boil lower than alcohols (no H-bonding).", options: ["Statement I only", "Statement II only", "Both statements", "Neither statement"], answer: "Both statements.", explanation: "Polar carbonyl raises bp above hydrocarbons, but no O–H means below alcohols.", source: "https://edurev.in/t/169728/NEET-Previous-Year-Questions-2014-21-Aldehydes", section: "8.3 Physical Properties", ncertPage: 235, paragraph: "Physical properties — boiling point comparison paragraph." },
  { exam: "JEE Main 2023 (25 Jan, Shift 2)", subject: "Maths", classLevel: 12, chapter: "Matrices", topic: "Symmetric & skew-symmetric", question: "A is symmetric, B and C are skew-symmetric. S1: A¹³B²⁶ − B²⁶A¹³ is symmetric. S2: A²⁶C¹³ − C¹³A²⁶ is symmetric.", options: ["Only S2 is true", "Only S1 is true", "Both are false", "Both are true"], answer: "Only S2 is true.", explanation: "Transpose each expression using (AB)ᵀ = BᵀAᵀ and odd/even powers.", source: "https://examarc.in/practice-sheet/matrices-and-determinants", section: "3.6 Symmetric and Skew Symmetric Matrices", paragraph: "Transpose properties of symmetric and skew-symmetric matrices." },
  { exam: "JEE Main 2022 (28 Jul, Shift 2)", subject: "Maths", classLevel: 12, chapter: "Matrices", topic: "Symmetric & skew-symmetric", question: "A is symmetric and B is skew-symmetric. Which is NOT true?", options: ["A⁴ − B⁴ is symmetric", "AB − BA is symmetric", "B⁵ − A⁵ is skew-symmetric", "AB + BA is skew-symmetric"], answer: "B⁵ − A⁵ is skew-symmetric — not true.", explanation: "A⁵ is symmetric, so B⁵ − A⁵ is neither purely symmetric nor skew.", source: "https://qlariity.com/pyq/jee-main/maths/matrices/let-a-and-b-be-any-two-3-3-mat-matrices-symmetric-skew-symmetric-matrices-005", section: "3.6 Symmetric and Skew Symmetric Matrices", paragraph: "Powers of symmetric/skew matrices keep their type." },
  { exam: "JEE Main 2024 (27 Jan, Shift 1)", subject: "Maths", classLevel: 12, chapter: "Matrices", topic: "Rotation matrix inverse", question: "f(x) is the rotation matrix [[cos x, −sin x], [sin x, cos x]]. I: f(−x) is the inverse of f(x). II: f(x)f(y) = f(x+y).", options: ["I false, II true", "Both false", "Both true", "I true, II false"], answer: "Both true.", explanation: "Rotations compose by adding angles; f(−x) undoes f(x).", source: "https://examarc.in/practice-sheet/matrices-and-determinants", section: "3.7 Invertible Matrices", paragraph: "Inverse of a matrix — AA⁻¹ = I." },
  { exam: "JEE Main 2025 (7 Apr, Shift 1)", subject: "Maths", classLevel: 12, chapter: "Integrals", topic: "Definite integral — King property", question: "∫₀^π (x+3) sin x / (1 + 3cos²x) dx equals:", options: ["π(π+1)/√3", "π(π+2)/√3", "π(π+4)/(2√3)", "π(π+6)/(3√3)"], answer: "π(π+6)/(3√3).", explanation: "King property removes the x, leaving a standard tan⁻¹ integral.", source: "https://lumineet.com/past-papers/jee-main/2025/apr-07-shift-1/q18", section: "7.10 Some Properties of Definite Integrals", paragraph: "Property P4: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx." },
  { exam: "JEE Main 2025 (3 Apr, Shift 2)", subject: "Maths", classLevel: 12, chapter: "Integrals", topic: "Definite integral — King property", question: "∫₀^π 8x / (4cos²x + sin²x) dx equals:", options: ["π²", "3π²/2", "2π²", "4π²"], answer: "2π².", explanation: "King property, then divide by cos²x to get a tan⁻¹ form.", source: "https://lumineet.com/past-papers/jee-main/2025/apr-03-shift-2/q18", section: "7.10 Some Properties of Definite Integrals", paragraph: "Property P4: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx." },
  { exam: "JEE Main 2023 (6 Apr, Shift 2)", subject: "Maths", classLevel: 12, chapter: "Integrals", topic: "Definite integral — King property", question: "If f(x) + f(π − x) = π², then ∫₀^π f(x) sin x dx equals:", options: ["π²/4", "2π²", "π²", "π²/2"], answer: "π².", explanation: "Add the King-property form: 2I = π²∫₀^π sin x dx = 2π².", source: "https://pyq.edloop.in/q/q-2023-04-06-e-m21", section: "7.10 Some Properties of Definite Integrals", paragraph: "Property P4: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx." },
  { exam: "JEE Main 2024 (30 Jan)", subject: "Maths", classLevel: 12, chapter: "Probability", topic: "Bayes' theorem — two bags", question: "Bag A has 3 white and 7 red balls; Bag B has 3 white and 2 red. A bag is chosen at random and a white ball drawn. P(it came from Bag A) =", options: ["1/4", "1/9", "1/3", "3/10"], answer: "1/3.", explanation: "Bayes: (½·3/10) / (½·3/10 + ½·3/5) = 1/3.", source: "https://qlariity.com/pyq/jee-main/maths/probability/bag-a-contains-3-white-7-red-balls-and-mat-probability-bayes-theorem-002", section: "13.5.3 Bayes' Theorem", ncertPage: 425, paragraph: "Bayes' theorem worked examples." },
  { exam: "JEE Main 2022 (28 Jul)", subject: "Maths", classLevel: 12, chapter: "Probability", topic: "Conditional probability", question: "60% of candidates are female, 40% male; 60% qualify overall, and qualifying females are twice the qualifying males. P(female | qualified) =", options: ["2/3", "11/16", "23/32", "13/16"], answer: "2/3.", explanation: "Qualifying females are 2/3 of all who qualify.", source: "https://qlariity.com/pyq/jee-main/maths/probability/out-of-60-female-and-40-male-candidates-appearing-mat-probability-bayes-theorem-010", section: "13.2 Conditional Probability", ncertPage: 406, paragraph: "Conditional probability definition P(A|B) = P(A∩B)/P(B)." },
];

/* Verbatim phrases from the NCERT paragraph each PYQ was asked from. The
 * reader searches the chapter PDF's text layer for these to highlight the
 * exact paragraph on the rendered page (and to find its page when the
 * printed page is not verified yet). Short key phrases only — NCERT text
 * is read in the PDF itself, never reproduced here. */
const PYQ_FIND: Record<string, string[]> = {
  "NEET UG 2025|Respiratory disorders — match the following": ["emphysema is a chronic disorder", "alveolar walls are damaged"],
  "NEET UG 2024|Pulmonary capacities": ["functional residual capacity", "vital capacity", "respiratory volumes and capacities"],
  "NEET UG 2023|Pleiotropy": ["pleiotropy", "single gene product may produce more than one effect"],
  "NEET UG 2024|Lac operon": ["lactose is transported into the cells", "action of permease", "lac operon"],
  "NEET UG 2023|Endomembrane system": ["endomembrane system", "considered together as an endomembrane system"],
  "NEET UG 2023|DNA replication": ["dna replication", "s or synthesis phase"],
  "NEET UG 2024|Moment of inertia of a rod": ["moment of inertia", "thin rod"],
  "NEET UG 2023 (Manipur paper)|Potentiometer & internal resistance": ["internal resistance of a cell", "internal resistance"],
  "NEET UG 2024|Young's double-slit with white light": ["fringe pattern", "young's double slit"],
  "NEET UG 2025|Bond order (MOT)": ["is defined as one half", "bond order"],
  "NEET UG 2024|VSEPR shapes — match the following": ["valence shell electron pair repulsion"],
  "NEET UG 2024|Lucas test": ["lucas reagent", "turbidity"],
  "NEET UG 2024|Fehling's solution": ["fehling", "copper sulphate"],
  "JEE Main 2024 (1 Feb, Shift 1)|Bayes' theorem": ["bayes theorem", "posterior probability"],
  "JEE Main 2024 (1 Feb, Shift 1)|Definite integral": ["properties of definite integrals"],
  "JEE Main 2024 (1 Feb, Shift 1)|Determinants": ["product of two matrices", "multiplication of matrices"],
  "JEE Main 2020 (8 Jan, Shift 2)|Events A and B": ["conditional probability"],
  "JEE Advanced 2023 (Paper 2)|Stopping time": ["independent events", "multiplication theorem"],
  "JEE Main 2025 (23 Jan, Shift 1)|Dice with repeated faces": ["sample space", "probability of an event"],
  "NEET UG 2025|Mesosome": ["mesosome"],
  "NEET UG 2021|Chromosome types": ["metacentric"],
  "NEET UG 2025|Spindle fibres": ["spindle fibres", "spindle apparatus"],
  "NEET UG 2024|Kinetochores": ["kinetochores"],
  "NEET UG 2021|Centromere division in meiosis": ["centromere splits", "anaphase ii"],
  "NEET UG 2023|Vital capacity": ["vital capacity"],
  "NEET UG 2024|Oxyhaemoglobin formation": ["oxyhaemoglobin", "oxygen dissociation curve"],
  "NEET UG 2025|Polygenic inheritance": ["polygenic inheritance", "polygenic trait"],
  "NEET UG 2025|Dihybrid cross": ["independent assortment", "dihybrid cross"],
  "NEET UG 2024|Incomplete dominance": ["incomplete dominance", "snapdragon"],
  "NEET UG 2025|Human Genome Project": ["chromosome 1 has most genes", "salient features of human genome"],
  "NEET UG 2023|RNA polymerase III": ["rna polymerase iii", "polymerase iii"],
  "NEET UG 2022|Translation initiation": ["small subunit of ribosome encounters", "translation begins"],
  "NEET UG 2025|Angular momentum conservation": ["conservation of angular momentum", "angular momentum"],
  "NEET UG 2025|Moment of inertia — cut sphere": ["moment of inertia", "solid sphere"],
  "NEET UG 2023 (Manipur paper)|Torque and angular acceleration": ["angular acceleration", "torque"],
  "NEET UG 2024 (Re-exam)|Drift velocity": ["drift velocity"],
  "NEET UG 2022|Current density": ["current density", "resistivity"],
  "NEET UG 2021|Drift velocity relations — match": ["relaxation time", "drift velocity"],
  "NEET UG 2023|Angular fringe separation": ["fringe pattern", "angular separation"],
  "NEET UG 2023|Octet rule exceptions": ["limitations of the octet rule"],
  "NEET UG 2021|BF₃ hybridisation": ["bf3", "hybridisation"],
  "NEET UG 2022|Lone pair repulsion": ["repulsion is much more as compared", "lone pair"],
  "NEET UG 2025|Cyclic ether isomers": ["ethers", "ether linkage"],
  "NEET UG 2023|Oxidation of alcohols": ["oxidation of alcohols"],
  "NEET UG 2022 (Phase 1)|Boiling points": ["boiling points", "dipole dipole"],
  "JEE Main 2023 (25 Jan, Shift 2)|Symmetric & skew-symmetric": ["symmetric and skew symmetric matrices", "skew symmetric"],
  "JEE Main 2022 (28 Jul, Shift 2)|Symmetric & skew-symmetric": ["symmetric and skew symmetric matrices", "skew symmetric"],
  "JEE Main 2024 (27 Jan, Shift 1)|Rotation matrix inverse": ["invertible matrices", "inverse of a matrix"],
  "JEE Main 2025 (7 Apr, Shift 1)|Definite integral — King property": ["properties of definite integrals"],
  "JEE Main 2025 (3 Apr, Shift 2)|Definite integral — King property": ["properties of definite integrals"],
  "JEE Main 2023 (6 Apr, Shift 2)|Definite integral — King property": ["properties of definite integrals"],
  "JEE Main 2024 (30 Jan)|Bayes' theorem — two bags": ["bayes theorem", "posterior probability"],
  "JEE Main 2022 (28 Jul)|Conditional probability": ["conditional probability"],
};

/** Full PYQ bank: every question anchored to its NCERT section/paragraph. */
export const PYQ_BANK: Pyq[] = [
  ...PYQS.map((q) => ({ ...q, ...(PYQ_ANCHORS[`${q.exam}|${q.topic}`] ?? {}) })),
  ...PYQS_EXTRA,
].map((q) => ({ ...q, find: PYQ_FIND[`${q.exam}|${q.topic}`] ?? q.find }));

/* ---------- Chapter page & paragraph index ----------
 * Section-by-section map of each indexed chapter, in reading order, with the
 * printed NCERT page each section starts on where verified (2026-12-12).
 * frontPages = opener/biography pages inside the chapter PDF before the
 * chapter's first printed page, so PDF page = printed − start + 1 + front. */

export interface ChapterSection { no: string; heading: string; page?: number }
export interface ChapterIndex {
  subject: Subject; classLevel: 11 | 12; chapter: string;
  printedStart?: number; printedEnd?: number; frontPages?: number;
  sections: ChapterSection[];
}
const sec = (no: string, heading: string, page?: number): ChapterSection => ({ no, heading, page });

export const CHAPTER_INDEX: ChapterIndex[] = [
  { subject: "Biology", classLevel: 11, chapter: "Cell: The Unit of Life", printedStart: 87, printedEnd: 103, frontPages: 2, sections: [
    sec("8.1", "What is a Cell?", 87), sec("8.2", "Cell Theory"), sec("8.3", "An Overview of Cell"),
    sec("8.4", "Prokaryotic Cells", 89), sec("8.4.1", "Cell Envelope and its Modifications", 90),
    sec("8.4.2", "Ribosomes and Inclusion Bodies"), sec("8.5", "Eukaryotic Cells"),
    sec("8.5.1", "Cell Membrane"), sec("8.5.2", "Cell Wall"), sec("8.5.3", "Endomembrane System"),
    sec("8.5.4", "Mitochondria"), sec("8.5.5", "Plastids"), sec("8.5.6", "Ribosomes"),
    sec("8.5.7", "Cytoskeleton"), sec("8.5.8", "Cilia and Flagella"),
    sec("8.5.9", "Centrosome and Centrioles"), sec("8.5.10", "Nucleus"), sec("8.5.11", "Microbodies"),
  ] },
  { subject: "Biology", classLevel: 11, chapter: "Cell Cycle and Cell Division", printedStart: 120, printedEnd: 130, sections: [
    sec("10.1", "Cell Cycle", 120), sec("10.1.1", "Phases of Cell Cycle", 121), sec("10.2", "M Phase", 122),
    sec("10.2.1", "Prophase", 122), sec("10.2.2", "Metaphase", 123), sec("10.2.3", "Anaphase", 123),
    sec("10.2.4", "Telophase", 124), sec("10.2.5", "Cytokinesis", 124),
    sec("10.3", "Significance of Mitosis", 125), sec("10.4", "Meiosis", 125),
    sec("10.4.1", "Meiosis I", 126), sec("10.4.2", "Meiosis II", 127), sec("10.5", "Significance of Meiosis", 128),
  ] },
  { subject: "Biology", classLevel: 11, chapter: "Breathing and Exchange of Gases", printedStart: 183, printedEnd: 192, frontPages: 2, sections: [
    sec("14.1", "Respiratory Organs", 183), sec("14.1.1", "Human Respiratory System", 184),
    sec("14.2", "Mechanism of Breathing", 185), sec("14.2.1", "Respiratory Volumes and Capacities", 186),
    sec("14.3", "Exchange of Gases", 187), sec("14.4", "Transport of Gases", 189),
    sec("14.4.1", "Transport of Oxygen", 189), sec("14.4.2", "Transport of Carbon dioxide", 189),
    sec("14.5", "Regulation of Respiration", 190), sec("14.6", "Disorders of Respiratory System", 190),
  ] },
  { subject: "Biology", classLevel: 12, chapter: "Principles of Inheritance and Variation", printedStart: 51, printedEnd: 78, sections: [
    sec("4.1", "Mendel's Laws of Inheritance"), sec("4.2", "Inheritance of One Gene", 55),
    sec("4.2.1", "Law of Dominance"), sec("4.2.2", "Incomplete Dominance"), sec("4.2.3", "Co-dominance"),
    sec("4.3", "Inheritance of Two Genes"), sec("4.3.1", "Law of Independent Assortment"),
    sec("4.3.2", "Chromosomal Theory of Inheritance", 64), sec("4.3.3", "Linkage and Recombination"),
    sec("4.4", "Polygenic Inheritance", 69), sec("4.5", "Pleiotropy", 69),
    sec("4.6", "Sex Determination", 69), sec("4.6.1", "Sex Determination in Humans"),
    sec("4.7", "Mutation"), sec("4.8", "Genetic Disorders"), sec("4.8.1", "Pedigree Analysis"),
    sec("4.8.2", "Mendelian Disorders"), sec("4.8.3", "Chromosomal Disorders"),
  ] },
  { subject: "Biology", classLevel: 12, chapter: "Molecular Basis of Inheritance", printedStart: 79, printedEnd: 109, sections: [
    sec("5.1", "The DNA"), sec("5.1.1", "Structure of Polynucleotide Chain"),
    sec("5.1.2", "Packaging of DNA Helix"), sec("5.2", "The Search for Genetic Material"),
    sec("5.2.1", "The Genetic Material is DNA"), sec("5.3", "RNA World"), sec("5.4", "Replication"),
    sec("5.4.1", "Experimental Proof"), sec("5.5", "Transcription"), sec("5.6", "Genetic Code"),
    sec("5.6.1", "Mutations and Genetic Code"), sec("5.7", "Translation"),
    sec("5.8", "Regulation of Gene Expression"), sec("5.8.1", "The Lac Operon", 101),
    sec("5.9", "Human Genome Project"), sec("5.9.1", "Salient Features of Human Genome"),
    sec("5.10", "DNA Fingerprinting"),
  ] },
  { subject: "Physics", classLevel: 11, chapter: "System of Particles and Rotational Motion", printedStart: 92, printedEnd: 126, sections: [
    sec("6.1", "Introduction", 92), sec("6.2", "Centre of Mass"), sec("6.3", "Motion of Centre of Mass"),
    sec("6.4", "Linear Momentum of a System of Particles"), sec("6.5", "Vector Product of Two Vectors"),
    sec("6.6", "Angular Velocity and its Relation with Linear Velocity"),
    sec("6.7", "Torque and Angular Momentum"), sec("6.8", "Equilibrium of a Rigid Body"),
    sec("6.9", "Moment of Inertia", 116), sec("6.10", "Kinematics of Rotational Motion about a Fixed Axis"),
    sec("6.11", "Dynamics of Rotational Motion about a Fixed Axis"),
    sec("6.12", "Angular Momentum in Rotation about a Fixed Axis"),
  ] },
  { subject: "Physics", classLevel: 12, chapter: "Current Electricity", printedStart: 81, sections: [
    sec("3.1", "Introduction", 81), sec("3.2", "Electric Current", 81),
    sec("3.3", "Electric Currents in Conductors", 82), sec("3.4", "Ohm's Law"),
    sec("3.5", "Drift of Electrons and the Origin of Resistivity", 84),
    sec("3.6", "Limitations of Ohm's Law"), sec("3.7", "Resistivity of Various Materials"),
    sec("3.8", "Temperature Dependence of Resistivity"), sec("3.9", "Electrical Energy, Power"),
    sec("3.10", "Cells, emf, Internal Resistance", 93), sec("3.11", "Cells in Series and in Parallel"),
    sec("3.12", "Kirchhoff's Rules"), sec("3.13", "Wheatstone Bridge"),
  ] },
  { subject: "Physics", classLevel: 12, chapter: "Wave Optics", printedStart: 255, printedEnd: 273, sections: [
    sec("10.1", "Introduction", 255), sec("10.2", "Huygens Principle", 257),
    sec("10.3", "Refraction and Reflection of Plane Waves Using Huygens Principle", 258),
    sec("10.4", "Coherent and Incoherent Addition of Waves"),
    sec("10.5", "Interference of Light Waves and Young's Experiment", 265),
    sec("10.6", "Diffraction", 266), sec("10.6.1", "The Single Slit", 267),
    sec("10.6.2", "Seeing the Single Slit Diffraction Pattern", 268), sec("10.7", "Polarisation", 269),
  ] },
  { subject: "Chemistry", classLevel: 11, chapter: "Chemical Bonding and Molecular Structure", printedStart: 101, frontPages: 1, sections: [
    sec("4.1", "Kössel–Lewis Approach to Chemical Bonding", 101), sec("4.1.1", "Octet Rule", 102),
    sec("4.1.2", "Covalent Bond", 102), sec("4.1.3", "Lewis Representation of Simple Molecules"),
    sec("4.1.4", "Formal Charge"), sec("4.1.5", "Limitations of the Octet Rule"),
    sec("4.2", "Ionic (Electrovalent) Bond"), sec("4.3", "Bond Parameters"),
    sec("4.4", "Valence Shell Electron Pair Repulsion (VSEPR) Theory"),
    sec("4.5", "Valence Bond Theory", 113), sec("4.6", "Hybridisation", 116),
    sec("4.7", "Molecular Orbital Theory", 121),
    sec("4.8", "Bonding in Some Homonuclear Diatomic Molecules", 125), sec("4.9", "Hydrogen Bonding", 127),
  ] },
  { subject: "Chemistry", classLevel: 12, chapter: "Alcohols, Phenols and Ethers", printedStart: 193, printedEnd: 226, sections: [
    sec("7.1", "Classification"), sec("7.1.1", "Alcohols — Mono, Di, Tri or Polyhydric"),
    sec("7.1.2", "Phenols — Mono, Di and Trihydric"), sec("7.1.3", "Ethers"),
    sec("7.2", "Nomenclature", 196), sec("7.3", "Structures of Functional Groups", 199),
    sec("7.4", "Alcohols and Phenols", 200), sec("7.4.1", "Preparation of Alcohols"),
    sec("7.4.4", "Chemical Reactions", 208), sec("7.5", "Some Commercially Important Alcohols", 214),
    sec("7.6", "Ethers", 215),
  ] },
  { subject: "Chemistry", classLevel: 12, chapter: "Aldehydes, Ketones and Carboxylic Acids", printedStart: 227, printedEnd: 258, sections: [
    sec("8.1", "Nomenclature and Structure of Carbonyl Group", 228),
    sec("8.2", "Preparation of Aldehydes and Ketones", 231), sec("8.3", "Physical Properties", 235),
    sec("8.4", "Chemical Reactions", 236), sec("8.5", "Uses of Aldehydes and Ketones", 244),
    sec("8.6", "Nomenclature and Structure of Carboxyl Group", 245),
    sec("8.7", "Methods of Preparation of Carboxylic Acids", 247),
    sec("8.8", "Physical Properties", 249), sec("8.9", "Chemical Reactions", 250),
    sec("8.10", "Uses of Carboxylic Acids", 254),
  ] },
  { subject: "Maths", classLevel: 12, chapter: "Matrices", printedStart: 34, printedEnd: 74, sections: [
    sec("3.1", "Introduction"), sec("3.2", "Matrix"), sec("3.2.1", "Order of a Matrix"),
    sec("3.3", "Types of Matrices"), sec("3.3.1", "Equality of Matrices"),
    sec("3.4", "Operations on Matrices"), sec("3.4.1", "Addition of Matrices", 44),
    sec("3.4.2", "Multiplication of a Matrix by a Scalar"), sec("3.4.5", "Multiplication of Matrices"),
    sec("3.4.6", "Properties of Multiplication of Matrices"), sec("3.5", "Transpose of a Matrix"),
    sec("3.6", "Symmetric and Skew Symmetric Matrices"), sec("3.7", "Invertible Matrices"),
  ] },
  { subject: "Maths", classLevel: 12, chapter: "Integrals", printedStart: 225, sections: [
    sec("7.1", "Introduction", 225), sec("7.2", "Integration as an Inverse Process of Differentiation", 226),
    sec("7.2.1", "Some Properties of Indefinite Integral", 229), sec("7.3", "Methods of Integration"),
    sec("7.4", "Integrals of Some Particular Functions"), sec("7.5", "Integration by Partial Fractions"),
    sec("7.6", "Integration by Parts"), sec("7.7", "Definite Integral"),
    sec("7.8", "Fundamental Theorem of Calculus"),
    sec("7.9", "Evaluation of Definite Integrals by Substitution"),
    sec("7.10", "Some Properties of Definite Integrals"),
  ] },
  { subject: "Maths", classLevel: 12, chapter: "Probability", printedStart: 406, printedEnd: 438, sections: [
    sec("13.1", "Introduction", 406), sec("13.2", "Conditional Probability", 406),
    sec("13.2.1", "Properties of Conditional Probability", 408),
    sec("13.3", "Multiplication Theorem on Probability"), sec("13.4", "Independent Events"),
    sec("13.5", "Bayes' Theorem"), sec("13.5.1", "Partition of a Sample Space", 423),
    sec("13.5.2", "Theorem of Total Probability"), sec("13.5.3", "Bayes' Theorem", 425),
    sec("13.6", "Random Variables and its Probability Distributions"),
    sec("13.7", "Bernoulli Trials and Binomial Distribution"),
  ] },
];

export const chapterIndexFor = (subject: Subject, classLevel: 11 | 12, chapter: string) =>
  CHAPTER_INDEX.find((c) => c.subject === subject && c.classLevel === classLevel && c.chapter === chapter);

/** PDF page inside the chapter file for a printed NCERT page (estimate). */
export const pdfPageForPrinted = (index: ChapterIndex, printed: number) =>
  index.printedStart == null ? null : Math.max(1, printed - index.printedStart + 1 + (index.frontPages ?? 0));

/** Printed NCERT page for a PDF page inside the chapter file (estimate). */
export const printedForPdfPage = (index: ChapterIndex, pdfPage: number) =>
  index.printedStart == null ? null : index.printedStart + pdfPage - 1 - (index.frontPages ?? 0);
