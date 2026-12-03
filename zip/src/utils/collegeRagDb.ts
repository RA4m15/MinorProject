import rawRagDb from '../data/college_rag_db.json';

export interface FacultyRecord {
  id: number;
  name: string;
  designation: string;
  is_hod: boolean;
  campus: string;
  department: string;
}

export interface SeatRecord {
  enrollment_no: string;
  room_no: string;
  room_label: string;
  row?: number;
  bench?: number;
  side?: string;
  semester: string;
  exam: string;
  exam_month_year: string;
  department: string;
  institute: string;
  bench_ordering_note?: string;
  range_note?: string;
}

export interface RagChunk {
  id: string;
  source: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
  metadata?: Record<string, any>;
  docLen: number;
  tf: Record<string, number>;
}

export interface RagMatch {
  id: string;
  source: string;
  category: string;
  title: string;
  content: string;
  score: number;
}

export interface RagRetrievalResult {
  matches: RagMatch[];
  exactSeat: SeatRecord | null;
  matchedFaculties: FacultyRecord[];
  formattedContext: string;
  isCollegeQuery: boolean;
  latencyMs: number;
}

export interface RagDbStats {
  version: string;
  generatedAt: string;
  totalChunks: number;
  vocabularySize: number;
  avgDocLen: number;
  totalFaculties: number;
  totalExplicitSeats: number;
  totalSeatRanges: number;
  sources: Array<{ file: string; name: string }>;
}

interface CompiledRagDb {
  version: string;
  generatedAt: string;
  sources: Array<{ file: string; name: string }>;
  stats: {
    totalChunks: number;
    vocabularySize: number;
    avgDocLen: number;
    totalFaculties: number;
    totalExplicitSeats: number;
    totalSeatRanges: number;
  };
  idf: Record<string, number>;
  chunks: RagChunk[];
  facultyIndex: FacultyRecord[];
  enrollmentIndex: Record<string, SeatRecord>;
  enrollmentRanges: Array<{
    start: string;
    end: string;
    room_no: string;
    room_label: string;
    semesters: string[];
    seating_mode: string;
    note: string;
    exam: string;
    exam_month_year: string;
    department: string;
    institute: string;
  }>;
}

const ragDb = rawRagDb as unknown as CompiledRagDb;

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'and', 'or',
  'but', 'not', 'it', 'its', 'this', 'that', 'these', 'those', 'as', 'into',
  'about', 'what', 'which', 'who', 'whom', 'where', 'when', 'why', 'how',
  'can', 'could', 'would', 'should', 'will', 'do', 'does', 'did', 'has',
  'have', 'had', 'me', 'my', 'we', 'our', 'you', 'your', 'please', 'tell',
  'give', 'know', 'hai', 'hain', 'ka', 'ki', 'ke', 'ko', 'me', 'mein',
  'se', 'par', 'kya', 'kaun', 'kahan', 'kab', 'kaise', 'batao', 'bataye',
]);

// Synonym + bilingual (Hindi / Hinglish -> English DB terms) expansion table
const QUERY_EXPANSIONS: Array<[RegExp, string]> = [
  [/\b(fee|fees|tuition|shulk)\b|फीस/i, 'admission enquiry fee structure 9109975760'],
  [/\b(bus|buses|transport|route|routes|cab|auto|commute)\b|बस/i, 'transport bus fleet routes ichhawar ashta narmadapuram'],
  [/\b(hostel|mess|food|meal|meals|room|stay|khana)\b|हॉस्टल|मेस/i, 'hostel mess meals boys girls'],
  [/\b(placement|placements|package|packages|salary|ctc|lpa|job|jobs|recruiters|company|companies)\b|प्लेसमेंट/i, 'placements highlights top packages recruiters lpa cisco infosys'],
  [/\b(faculty|faculties|teacher|teachers|professor|professors|sir|madam|staff)\b|शिक्षक|प्रोफेसर/i, 'faculty faculties department roster'],
  [/\b(hod|hods|head)\b/i, 'hod department heads official directory'],
  [/\b(principal)\b|प्राचार्य/i, 'principal institute profile'],
  [/\b(director|chairman|founder|md)\b/i, 'chairman managing director leadership'],
  [/\b(seat|seating|bench|row|roll|enrollment|exam|mst|room)\b|परीक्षा|रोल/i, 'exam seating plan room bench enrollment'],
  [/\b(contact|phone|number|call|helpline|email|mail)\b|नंबर|संपर्क|फ़ोन/i, 'reception phones admission helpline email contacts'],
  [/\b(address|location|where|kahan|distance|station|airport|isbt)\b|पता|कहाँ|दूरी/i, 'address sikandrabad ratibad distances station airport isbt'],
  [/\b(library|book|books|journal|journals)\b|लाइब्रेरी|किताब/i, 'central library books journals'],
  [/\b(wifi|wi-fi|internet|network)\b/i, 'wifi fibernet leased line'],
  [/\b(course|courses|branch|branches|degree|btech|b\.tech|mtech|m\.tech|bba|intake|seats|program|programme|programmes)\b/i, 'programmes offered undergraduate postgraduate intake seats'],
  [/\b(event|events|fest|hackathon|garba|sagarika|euphoria)\b/i, 'events hackathon euphoria sagarika raasrang'],
  [/\b(admission|admissions|counseling|counselling|eligibility|jee|dte|cutoff|clc)\b|एडमिशन/i, 'admissions entrance pathways eligibility dte counseling'],
  [/\b(sistece|sistec-e)\b/i, 'sistec-e'],
  [/\b(sistecr|sistec-r)\b/i, 'sistec-r'],
  [/\b(siptecr|siptec-r|pharmacy)\b/i, 'siptec-r pharmacy'],
  [/\b(ratibad|rb)\b/i, 'ratibad sistec-rb siptec-rb'],
  [/\b(iot|cse-iot|ai|aiml|ml|cse-aiml)\b/i, 'cse-iot cse-aiml'],
];

const COLLEGE_TRIGGER_REGEX =
  /\b(sistec|siptec|ratibad|roodi|sagar|bhopal|rgpv|aicte|nba|barkatullah|b\.?tech|m\.?tech|bba|cse|aiml|iot|ece|ee|me|ce|fye|hod|principal|faculty|faculties|teacher|professor|admission|dte|clc|counseling|counselling|placement|package|lpa|cisco|infosys|tcs|accenture|hostel|mess|library|wifi|bus|transport|reception|helpline|exam|seating|mst|bench|0536[a-z0-9]+|arvind|ashish|ajit|harvinder|kshitij|abhishek|jyoti|nikhlesh|priyanka|sudhir|siddharth|swajit|sarika|khushbu|vikram|kalpana|sagarika|euphoria|abhinandan|raasrang|fees?|college|campus)\b|कॉलेज|प्रोफेसर|एडमिशन|हॉस्टल|परीक्षा|रतीबड़/i;

function tokenizeQuery(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f+]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function expandQuery(query: string): string {
  const extras: string[] = [];
  for (const [pattern, expansion] of QUERY_EXPANSIONS) {
    if (pattern.test(query)) {
      extras.push(expansion);
    }
  }
  return extras.length > 0 ? `${query} ${extras.join(' ')}` : query;
}

/**
 * Exact lookup for exam enrollment numbers (explicit seats + Room 305 range).
 */
export function lookupEnrollmentSeat(query: string): SeatRecord | null {
  const matches = query.toUpperCase().match(/\b0\d{3}[A-Z]{2}\d{6}\b/g);
  if (!matches) return null;

  for (const eno of matches) {
    if (ragDb.enrollmentIndex[eno]) {
      return ragDb.enrollmentIndex[eno];
    }
    for (const rng of ragDb.enrollmentRanges || []) {
      if (eno >= rng.start && eno <= rng.end) {
        return {
          enrollment_no: eno,
          room_no: rng.room_no,
          room_label: rng.room_label,
          semester: rng.semesters.join(', '),
          exam: rng.exam,
          exam_month_year: rng.exam_month_year,
          department: rng.department,
          institute: rng.institute,
          range_note: rng.note,
        };
      }
    }
  }
  return null;
}

/**
 * Exact / fuzzy name search over the 197 faculties in sistec_faculties.json.
 */
export function lookupMatchingFaculties(query: string): FacultyRecord[] {
  const cleanTokens = tokenizeQuery(query).filter(
    (t) =>
      ![
        'dr', 'mr', 'ms', 'mrs', 'prof', 'sir', 'madam', 'maam', 'faculty',
        'faculties', 'teacher', 'teachers', 'professor', 'hod', 'department',
        'campus', 'sistec', 'siptec', 'ratibad', 'rb', 'gn', 'tell', 'who',
      ].includes(t)
  );

  if (cleanTokens.length === 0) return [];

  const scored: Array<{ fac: FacultyRecord; hits: number; score: number }> = [];

  for (const fac of ragDb.facultyIndex) {
    const cleanName = fac.name
      .toLowerCase()
      .replace(/\b(dr|mr|ms|mrs|prof)\.?/g, ' ')
      .trim();
    const nameTokens = cleanName.split(/\s+/).filter((t) => t.length > 1);

    let hits = 0;
    for (const qt of cleanTokens) {
      if (nameTokens.some((nt) => nt === qt || (qt.length >= 4 && nt.startsWith(qt)))) {
        hits += 1;
      }
    }

    if (hits > 0 && (hits >= 2 || nameTokens.some((nt) => cleanTokens.includes(nt) && nt.length >= 5))) {
      scored.push({ fac, hits, score: hits + (fac.campus.includes('-RB') ? 0.2 : 0) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const maxHits = scored[0]?.hits ?? 0;
  const filtered = maxHits >= 2 ? scored.filter((s) => s.hits >= 2) : scored;
  return filtered.slice(0, 6).map((s) => s.fac);
}

/**
 * Hybrid BM25 + Exact Entity RAG Retriever over roodi_ratibad_database.json & sistec_faculties.json.
 */
export function retrieveCollegeContext(
  query: string,
  options: { topK?: number } = {}
): RagRetrievalResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const topK = options.topK ?? 5;

  const exactSeat = lookupEnrollmentSeat(query);
  const matchedFaculties = lookupMatchingFaculties(query);

  const expanded = expandQuery(query);
  const queryTokens = tokenizeQuery(expanded);
  const uniqueQueryTokens = Array.from(new Set(queryTokens));

  const k1 = 1.5;
  const b = 0.75;
  const avgDocLen = ragDb.stats.avgDocLen || 100;
  const asksGandhiNagar = /\b(gandhi\s*nagar|sistec-?gn)\b/i.test(query);

  const scoredChunks: RagMatch[] = [];

  for (const chunk of ragDb.chunks) {
    let score = 0;

    for (const term of uniqueQueryTokens) {
      const tf = chunk.tf[term] || 0;
      const idf = ragDb.idf[term] || 0;
      if (tf > 0 && idf > 0) {
        const numer = tf * (k1 + 1);
        const denom = tf + k1 * (1 - b + b * (chunk.docLen / avgDocLen));
        score += idf * (numer / denom);
      }
    }

    // Metadata & keyword phrase boosts
    const titleLower = chunk.title.toLowerCase();
    for (const term of uniqueQueryTokens) {
      if (titleLower.includes(term)) score += 1.4;
      if (chunk.keywords.includes(term)) score += 1.2;
    }

    // Prefer Ratibad Campus data unless Gandhi Nagar is explicitly requested
    if (!asksGandhiNagar && chunk.metadata?.isRatibad === false) {
      score *= 0.65;
    }

    if (score > 0.5) {
      scoredChunks.push({
        id: chunk.id,
        source: chunk.source,
        category: chunk.category,
        title: chunk.title,
        content: chunk.content,
        score: Number(score.toFixed(2)),
      });
    }
  }

  scoredChunks.sort((a, b) => b.score - a.score);
  const topMatches = scoredChunks.slice(0, topK);

  // Build unified structured matches list (with synthetic high-confidence entity matches prepended)
  const finalMatches: RagMatch[] = [];

  if (exactSeat) {
    const seatDetails = exactSeat.row
      ? `Enrollment ${exactSeat.enrollment_no} is seated in ${exactSeat.room_label}, Row ${exactSeat.row}, Bench ${exactSeat.bench} (${exactSeat.side}), Semester: ${exactSeat.semester}, Exam: ${exactSeat.exam} (${exactSeat.exam_month_year}), Department: ${exactSeat.department} (${exactSeat.institute}). ${exactSeat.bench_ordering_note || ''}`
      : `Enrollment ${exactSeat.enrollment_no} is seated in ${exactSeat.room_label} (${exactSeat.semester}), Exam: ${exactSeat.exam} (${exactSeat.exam_month_year}), Department: ${exactSeat.department} (${exactSeat.institute}). Note: ${exactSeat.range_note || ''}`;

    finalMatches.push({
      id: `exact_seat_${exactSeat.enrollment_no}`,
      source: 'roodi_ratibad_database.json',
      category: 'exam_seating_exact',
      title: `Exact Exam Seat Assignment for ${exactSeat.enrollment_no}`,
      content: seatDetails.trim(),
      score: 100,
    });
  }

  if (matchedFaculties.length > 0) {
    const facLines = matchedFaculties.map(
      (f) => `- ${f.name}: ${f.designation}${f.is_hod ? ' (HOD)' : ''}, Department: ${f.department}, Campus: ${f.campus}`
    );
    finalMatches.push({
      id: 'exact_faculty_lookup',
      source: 'sistec_faculties.json',
      category: 'faculty_exact',
      title: `Matched Faculty Directory Records (${matchedFaculties.length})`,
      content: facLines.join('\n'),
      score: 95,
    });
  }

  for (const m of topMatches) {
    if (finalMatches.length >= topK + 1) break;
    finalMatches.push(m);
  }

  const topScore = finalMatches[0]?.score ?? 0;
  const isCollegeQuery =
    Boolean(exactSeat) ||
    matchedFaculties.length > 0 ||
    COLLEGE_TRIGGER_REGEX.test(query) ||
    topScore >= 6.0;

  const formattedContext =
    finalMatches.length > 0
      ? finalMatches
          .map(
            (m, i) =>
              `[Record ${i + 1} | Source: ${m.source} | ${m.title}]\n${m.content}`
          )
          .join('\n\n---\n\n')
      : '';

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    matches: finalMatches,
    exactSeat,
    matchedFaculties,
    formattedContext,
    isCollegeQuery,
    latencyMs: Number((t1 - t0).toFixed(2)),
  };
}

export function getRagDbStats(): RagDbStats {
  return {
    version: ragDb.version,
    generatedAt: ragDb.generatedAt,
    totalChunks: ragDb.stats.totalChunks,
    vocabularySize: ragDb.stats.vocabularySize,
    avgDocLen: ragDb.stats.avgDocLen,
    totalFaculties: ragDb.stats.totalFaculties,
    totalExplicitSeats: ragDb.stats.totalExplicitSeats,
    totalSeatRanges: ragDb.stats.totalSeatRanges,
    sources: ragDb.sources,
  };
}

export function getAllRagChunks(): RagMatch[] {
  return ragDb.chunks.map((c) => ({
    id: c.id,
    source: c.source,
    category: c.category,
    title: c.title,
    content: c.content,
    score: 1,
  }));
}
