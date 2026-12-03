import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const ROODI_PATH = path.join(ROOT_DIR, 'roodi_ratibad_database.json');
const FACULTIES_PATH = path.join(ROOT_DIR, 'sistec_faculties.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'college_rag_db.json');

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

export function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f+]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function buildChunks() {
  if (!fs.existsSync(ROODI_PATH)) {
    throw new Error(`Missing source JSON: ${ROODI_PATH}`);
  }
  if (!fs.existsSync(FACULTIES_PATH)) {
    throw new Error(`Missing source JSON: ${FACULTIES_PATH}`);
  }

  const roodi = JSON.parse(fs.readFileSync(ROODI_PATH, 'utf-8'));
  const facultiesData = JSON.parse(fs.readFileSync(FACULTIES_PATH, 'utf-8'));

  const chunks = [];
  const enrollmentIndex = {};
  const enrollmentRanges = [];

  const addChunk = ({ id, source, category, title, content, keywords = [], metadata = {} }) => {
    chunks.push({
      id,
      source,
      category,
      title,
      content: content.trim(),
      keywords,
      metadata,
    });
  };

  // =========================================================================
  // PART 1: ROODI RATIBAD DATABASE (roodi_ratibad_database.json)
  // =========================================================================
  const cp = roodi.campus_profile || {};
  addChunk({
    id: 'campus_profile_overview',
    source: 'roodi_ratibad_database.json',
    category: 'campus_profile',
    title: 'SISTec Ratibad Campus Overview, Address & Scope',
    content: [
      `Database: ${roodi.database_name}. Scope: ${roodi.campus_scope}.`,
      `Campus Name: ${cp.campus_name}. Parent Group: ${cp.parent_group} (established ${cp.group_established_year}, managed by ${cp.managing_society}).`,
      `Colleges on Ratibad Campus: ${(cp.colleges_on_campus || []).join('; ')}.`,
      `Address: ${cp.address}.`,
      `Vision: ${cp.vision}`,
      `Mission: ${cp.mission}`,
      `Sagar Group Enterprises: ${(cp.sagar_group_enterprises || []).join(', ')}.`,
    ].join('\n'),
    keywords: ['ratibad', 'campus', 'address', 'sagar group', 'sistec-e', 'sistec-r', 'siptec-r', 'bhopal', '462044', 'vision', 'mission', 'established'],
  });

  if (cp.distances_and_connectivity) {
    const dc = cp.distances_and_connectivity;
    addChunk({
      id: 'campus_distances_connectivity',
      source: 'roodi_ratibad_database.json',
      category: 'connectivity',
      title: 'Distances, Railway Station, Airport & Transport to Ratibad Campus',
      content: [
        `Distances from ${cp.campus_name} (${cp.address}):`,
        `- Rani Kamlapati (Habibganj) Railway Station: ${dc.rani_kamlapati_habibganj_railway_station_km} km`,
        `- ISBT Rani Kamlapati: ${dc.isbt_rani_kamlapati_km} km (${dc.isbt_travel_time_note})`,
        `- Bhopal Junction Railway Station: ${dc.bhopal_junction_km} km`,
        `- Raja Bhoj Airport: ${dc.raja_bhoj_airport_km} km`,
        `Local Transport & Buses: ${dc.local_transport}`,
      ].join('\n'),
      keywords: ['distance', 'km', 'railway', 'station', 'habibganj', 'rani kamlapati', 'isbt', 'bhopal junction', 'airport', 'raja bhoj', 'bus', 'transport', 'ola', 'uber', 'rapido', 'ichhawar', 'ashta', 'narmadapuram', 'hoshangabad'],
    });
  }

  const sc = cp.shared_contacts || {};
  const cd = roodi.contact_and_admission_directory || {};
  addChunk({
    id: 'campus_contacts_leadership',
    source: 'roodi_ratibad_database.json',
    category: 'contacts_leadership',
    title: 'Official Leadership, Reception & Admission Phone Numbers and Emails',
    content: [
      `Sagar Group Shared Leadership:`,
      ...(cp.shared_leadership || []).map((l) => `- ${l.name}: ${l.designation}`),
      ``,
      `Official Contact Directory (${cp.campus_name}, ${cd.address || cp.address}):`,
      `- Reception Phone Numbers / Helplines: ${(sc.reception_phones || []).join(', ')}`,
      `- Admission & Placement Helpline: ${sc.admission_and_placement_phone || cd.admission_helpline}`,
      `- Admission Enquiry Note: ${sc.admission_enquiry_note || ''}`,
      `- Admissions Email: ${sc.admissions_email}`,
      `- Placements Email: ${sc.placements_email}`,
      `- SISTec-E Exam Cell & Verification Email: ${sc.sistece_exam_cell_email}`,
      `- SISTec-R Exam Cell & Verification Email: ${sc.sistecr_exam_cell_email}`,
      `- Official Websites: ${(cp.source_urls || []).join(', ')}`,
    ].join('\n'),
    keywords: ['contact', 'phone', 'number', 'helpline', 'reception', 'call', 'email', 'admission', 'placement', 'exam cell', 'chairman', 'managing director', 'sudhir agrawal', 'siddharth agrawal', '8871999122', '7389609155', '9109975760', 'fees'],
  });

  // Institutes (SISTec-E, SISTec-R, SIPTec-R)
  const institutes = roodi.institutes || {};
  for (const [instKey, inst] of Object.entries(institutes)) {
    const principalText = inst.principal
      ? `Principal: ${inst.principal.name} (${inst.principal.designation})${inst.principal.official_email ? `, Email: ${inst.principal.official_email}` : ''}.`
      : '';
    const affText = Array.isArray(inst.affiliation)
      ? inst.affiliation.join('; ')
      : inst.affiliation || '';
    const apprText = Array.isArray(inst.approval_and_accreditation)
      ? inst.approval_and_accreditation.join(', ')
      : inst.approval || '';

    addChunk({
      id: `institute_${instKey.toLowerCase()}_profile`,
      source: 'roodi_ratibad_database.json',
      category: 'institute',
      title: `${inst.short_name} (${inst.full_name}) Profile & Principal`,
      content: [
        `Institute: ${inst.full_name} (${inst.short_name}) at SISTec Ratibad Campus.`,
        inst.established ? `Established: ${inst.established}. Campus Area: ${inst.campus_area || 'Ratibad, Bhopal'}.` : '',
        inst.website ? `Website: ${inst.website}` : '',
        affText ? `Affiliation: ${affText}` : '',
        apprText ? `Approval & Accreditation: ${apprText}` : '',
        principalText,
        inst.exam_cell_email ? `Exam Cell Email: ${inst.exam_cell_email}` : '',
        `Overview: ${inst.overview || ''}`,
      ].filter(Boolean).join('\n'),
      keywords: [instKey.toLowerCase(), inst.full_name.toLowerCase(), 'principal', 'affiliation', 'rgpv', 'aicte', 'nba', 'barkatullah', 'exam cell', inst.principal?.name?.toLowerCase() || ''].filter(Boolean),
    });

    if (inst.programmes_offered) {
      const ug = (inst.programmes_offered.undergraduate || []).map(
        (p) => `- ${p.degree} ${p.department} (Code: ${p.code}, Duration: ${p.duration_years} years, Intake: ${p.intake} seats)`
      );
      const pg = (inst.programmes_offered.postgraduate || []).map(
        (p) => `- ${p.degree} ${p.specialization} (Code: ${p.code}, Duration: ${p.duration_years} years, Intake: ${p.intake} seats)`
      );
      addChunk({
        id: `institute_${instKey.toLowerCase()}_programmes`,
        source: 'roodi_ratibad_database.json',
        category: 'programmes',
        title: `Programmes, Branches, Courses & Seat Intake at ${inst.short_name}`,
        content: [
          `Courses and Programmes Offered at ${inst.full_name} (${inst.short_name}):`,
          ug.length ? `Undergraduate Programmes:\n${ug.join('\n')}` : '',
          pg.length ? `Postgraduate Programmes:\n${pg.join('\n')}` : '',
        ].filter(Boolean).join('\n\n'),
        keywords: [instKey.toLowerCase(), 'courses', 'branches', 'programmes', 'btech', 'b.tech', 'mtech', 'm.tech', 'bba', 'intake', 'seats', 'duration', 'cse', 'aiml', 'iot', 'ece', 'ee', 'me', 'ce'],
      });
    }

    if (Array.isArray(inst.department_heads_official_directory)) {
      const hodLines = inst.department_heads_official_directory.map((h) => {
        return `- ${h.name} — ${h.designation} (Department: ${h.department})${h.official_email ? `, Email: ${h.official_email}` : ''}${h.qualifications_and_experience ? `, Qualifications/Experience: ${h.qualifications_and_experience}` : ''}`;
      });
      addChunk({
        id: `institute_${instKey.toLowerCase()}_hods`,
        source: 'roodi_ratibad_database.json',
        category: 'hod_directory',
        title: `Official Department Heads (HODs) Directory for ${inst.short_name}`,
        content: `Official Department Heads (HODs) at ${inst.short_name} (${inst.full_name}):\n${hodLines.join('\n')}`,
        keywords: [instKey.toLowerCase(), 'hod', 'head of department', 'department heads', ...inst.department_heads_official_directory.map((h) => h.name.toLowerCase())],
      });
    }
  }

  // Admissions
  if (roodi.admissions) {
    const adm = roodi.admissions;
    const el = adm.btech_eligibility || {};
    addChunk({
      id: 'admissions_eligibility_counseling',
      source: 'roodi_ratibad_database.json',
      category: 'admissions',
      title: 'Admissions, Entrance Pathways, B.Tech Eligibility & DTE Counseling Steps',
      content: [
        `Admissions at SISTec Ratibad Campus (SISTec-E & SISTec-R):`,
        `Counseling Authority: ${adm.counseling_authority}`,
        `Entrance Pathways:\n${(adm.entrance_pathways || []).map((p) => `- ${p}`).join('\n')}`,
        `B.Tech Eligibility: ${el.subjects}. Minimum marks: MP General ${el.mp_general_min_percent}%, MP SC/ST ${el.mp_sc_st_min_percent}%, Other State ${el.other_state_min_percent}%.`,
        `DTE Counseling Steps:\n${(adm.dte_counseling_steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
        `Admission Enquiry Contact: ${sc.admission_and_placement_phone || '+91 9109975760'} | ${sc.admissions_email || 'admissions@sistec.ac.in'}.`,
      ].join('\n\n'),
      keywords: ['admission', 'admissions', 'dte', 'counseling', 'counselling', 'jee', 'clc', 'lateral entry', 'eligibility', 'percentage', '45%', '40%', 'gate', 'bba', 'btech', 'mtech', 'documents', 'fees'],
    });
  }

  // Facilities
  if (Array.isArray(roodi.ratibad_campus_facilities)) {
    const summaryLines = roodi.ratibad_campus_facilities.map((f) => `- ${f.name}: ${f.summary}`);
    addChunk({
      id: 'facilities_overview_all',
      source: 'roodi_ratibad_database.json',
      category: 'facilities',
      title: 'Overview of All Facilities at SISTec Ratibad Campus',
      content: `Facilities available at SISTec Ratibad Campus:\n${summaryLines.join('\n')}`,
      keywords: ['facilities', 'campus facilities', 'infrastructure', 'library', 'hostel', 'mess', 'wifi', 'bus', 'transport', 'coe', 'clubs'],
    });

    for (const fac of roodi.ratibad_campus_facilities) {
      addChunk({
        id: `facility_${fac.id}`,
        source: 'roodi_ratibad_database.json',
        category: 'facilities',
        title: `Campus Facility: ${fac.name}`,
        content: `${fac.name} at SISTec Ratibad Campus: ${fac.summary}${fac.source_url ? ` (Source: ${fac.source_url})` : ''}`,
        keywords: [fac.name.toLowerCase(), 'facility', 'ratibad'],
      });
    }
  }

  // Placements & Training
  if (roodi.placements_and_training) {
    const pt = roodi.placements_and_training;
    const hl = pt.highlights || {};
    const topPkgs = (pt.top_packages_2026_batch || []).map((p) => `- ${p.company}: ${p.package_lpa} LPA`).join('\n');
    addChunk({
      id: 'placements_and_packages',
      source: 'roodi_ratibad_database.json',
      category: 'placements',
      title: 'Placements Highlights, Highest Packages, Top Packages (2026 Batch) & Recruiters',
      content: [
        `SISTec Ratibad Placements & Training Highlights:`,
        `- Job Offers (2025 Batch): ${hl.job_offers_2025_batch}`,
        `- Placement Rate: ${hl.placement_rate}`,
        `- Highest Package (Infosys): ${hl.highest_package_infosys}`,
        `- Internships: ${hl.internships} | Industry MoUs: ${hl.industry_mous} | Campus Opportunities: ${hl.campus_opportunities}`,
        ``,
        `Top Packages (2026 Batch):\n${topPkgs}`,
        ``,
        `Key Recruiters: ${(pt.key_recruiters || []).join(', ')}.`,
        `Training Programmes: ${(pt.training_programmes || []).join('; ')}.`,
        `Placements Contact Email: ${sc.placements_email || 'grouphead.crm@sistec.ac.in'}.`,
      ].join('\n'),
      keywords: ['placement', 'placements', 'package', 'highest package', 'salary', 'lpa', 'ctc', 'recruiters', 'companies', 'cisco', 'infosys', 'tcs', 'accenture', 'amazon', 'wipro', 'training', 'crt', 'internship', '1095'],
    });
  }

  // Campus Events
  if (Array.isArray(roodi.ratibad_campus_events) && roodi.ratibad_campus_events.length > 0) {
    addChunk({
      id: 'ratibad_campus_events',
      source: 'roodi_ratibad_database.json',
      category: 'events',
      title: 'Events & Celebrations at SISTec Ratibad Campus',
      content: `Major Campus Events at SISTec Ratibad Campus:\n${roodi.ratibad_campus_events.map((e) => `- ${e}`).join('\n')}`,
      keywords: ['events', 'hackathon', 'sagarika', 'euphoria', 'abhinandan', 'garba', 'raasrang', 'ieee', 'salesforce', 'fest', 'cultural'],
    });
  }

  // Custom Entries (if populated later)
  if (Array.isArray(roodi.custom_entries) && roodi.custom_entries.length > 0) {
    roodi.custom_entries.forEach((entry, idx) => {
      addChunk({
        id: `custom_entry_${idx + 1}`,
        source: 'roodi_ratibad_database.json',
        category: 'custom',
        title: entry.title || `Custom Campus Entry ${idx + 1}`,
        content: typeof entry === 'string' ? entry : JSON.stringify(entry, null, 2),
        keywords: ['custom', 'notice', 'update'],
      });
    });
  }

  // Exam Seating Plans + Exact Enrollment Index
  if (Array.isArray(roodi.exam_seating_plans)) {
    for (const plan of roodi.exam_seating_plans) {
      const roomSummaries = [];

      for (const room of plan.rooms || []) {
        if (Array.isArray(room.rows)) {
          const allEnrolls = [];
          for (const rowObj of room.rows) {
            for (const benchObj of rowObj.benches || []) {
              for (const sideKey of ['left_seat', 'right_seat']) {
                const seat = benchObj[sideKey];
                if (seat && seat.enrollment_no) {
                  const eno = String(seat.enrollment_no).toUpperCase().trim();
                  allEnrolls.push(eno);
                  enrollmentIndex[eno] = {
                    enrollment_no: eno,
                    room_no: room.room_no,
                    room_label: room.room_label,
                    row: rowObj.row,
                    bench: benchObj.bench,
                    side: sideKey === 'left_seat' ? 'Left Seat' : 'Right Seat',
                    semester: seat.semester,
                    exam: plan.exam,
                    exam_month_year: plan.exam_month_year,
                    department: plan.department,
                    institute: plan.institute,
                    bench_ordering_note: plan.bench_ordering_note,
                  };
                }
              }
            }
          }
          const sorted = [...allEnrolls].sort();
          roomSummaries.push(
            `${room.room_label}: Semesters ${(room.semesters || []).join(' & ')}, ${room.student_count} students seated across ${room.rows.length} rows (Enrollments include ${sorted[0] || ''} to ${sorted[sorted.length - 1] || ''}).`
          );
        } else if (room.enrollment_range) {
          enrollmentRanges.push({
            start: String(room.enrollment_range.start).toUpperCase(),
            end: String(room.enrollment_range.end).toUpperCase(),
            room_no: room.room_no,
            room_label: room.room_label,
            semesters: room.semesters || [],
            seating_mode: room.seating_mode,
            note: room.note,
            exam: plan.exam,
            exam_month_year: plan.exam_month_year,
            department: plan.department,
            institute: plan.institute,
          });
          roomSummaries.push(
            `${room.room_label}: Semesters ${(room.semesters || []).join(' & ')}, Enrollment range ${room.enrollment_range.start} to ${room.enrollment_range.end} (${room.note}).`
          );
        }
      }

      addChunk({
        id: `exam_seating_${plan.id}`,
        source: 'roodi_ratibad_database.json',
        category: 'exam_seating',
        title: `Exam Seating Plan: ${plan.exam} (${plan.exam_month_year}) - ${plan.department}, ${plan.institute}`,
        content: [
          `Exam Seating Plan for ${plan.exam} (${plan.exam_month_year}) — ${plan.department}, ${plan.institute}:`,
          `Source File: ${plan.source_file}.`,
          `Bench Ordering Rule: ${plan.bench_ordering_note}`,
          `Rooms:\n${roomSummaries.map((s) => `- ${s}`).join('\n')}`,
        ].join('\n'),
        keywords: ['exam', 'seating', 'plan', 'mst', 'mst 1', 'october 2026', 'room 304', 'room 212', 'room 305', 'bench', 'enrollment', 'roll number', 'iot', 'cse-iot'],
      });
    }
  }

  // =========================================================================
  // PART 2: SISTEC FACULTIES DATABASE (sistec_faculties.json)
  // =========================================================================
  const facultiesList = facultiesData.faculties || [];
  addChunk({
    id: 'faculties_directory_summary',
    source: 'sistec_faculties.json',
    category: 'faculty_summary',
    title: 'SISTec Faculty Directory Summary (Total Faculties, HODs, Campuses & Departments)',
    content: [
      `Institution: ${facultiesData.institution} (Source: ${facultiesData.source_url}).`,
      `Total Faculties Listed: ${facultiesData.total_faculties}. Total HODs: ${facultiesData.total_hods}.`,
      `Campuses Covered: ${(facultiesData.campuses || []).join(', ')} (Note: SISTec-RB and SIPTec-RB are Ratibad Campus; SISTec-GN is Gandhi Nagar Campus).`,
      `Departments Covered: ${(facultiesData.departments || []).join(', ')}.`,
    ].join('\n'),
    keywords: ['faculty', 'faculties', 'teachers', 'professors', 'total faculties', '197', '17 hods', 'departments', 'campuses'],
  });

  // All HODs from sistec_faculties.json
  const allHods = facultiesList.filter((f) => f.is_hod);
  addChunk({
    id: 'faculties_all_hods_list',
    source: 'sistec_faculties.json',
    category: 'faculty_hods',
    title: 'Complete List of All 17 HODs Across SISTec & SIPTec Campuses',
    content: [
      `All ${allHods.length} Heads of Department (HODs) in the SISTec Faculty Directory:`,
      ...allHods.map((h) => `- ${h.name} (${h.designation}) — Department: ${h.department}, Campus: ${h.campus}`),
    ].join('\n'),
    keywords: ['hod', 'hods', 'head of department', 'all hods', ...allHods.map((h) => h.name.toLowerCase())],
  });

  // Group faculties by campus + department so department queries retrieve the full roster cleanly
  const groupedByCampusDept = new Map();
  for (const f of facultiesList) {
    const key = `${f.campus}__${f.department}`;
    if (!groupedByCampusDept.has(key)) {
      groupedByCampusDept.set(key, { campus: f.campus, department: f.department, members: [] });
    }
    groupedByCampusDept.get(key).members.push(f);
  }

  for (const [key, grp] of groupedByCampusDept.entries()) {
    const isRatibad = grp.campus.includes('-RB');
    const campusLabel = isRatibad ? `${grp.campus} (Ratibad Campus)` : grp.campus;
    const memberLines = grp.members.map(
      (m) => `- ${m.name} — ${m.designation}${m.is_hod ? ' [HOD]' : ''}`
    );

    addChunk({
      id: `faculty_group_${key.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      source: 'sistec_faculties.json',
      category: 'faculty_department_roster',
      title: `${campusLabel} — ${grp.department} Department Faculty (${grp.members.length} members)`,
      content: [
        `Faculty Roster for Department ${grp.department} at ${campusLabel} (${grp.members.length} faculty members):`,
        ...memberLines,
      ].join('\n'),
      keywords: [
        'faculty',
        'teacher',
        'professor',
        'department',
        grp.campus.toLowerCase(),
        grp.department.toLowerCase(),
        isRatibad ? 'ratibad' : 'gandhi nagar',
        ...grp.members.map((m) => m.name.toLowerCase()),
      ],
      metadata: {
        campus: grp.campus,
        department: grp.department,
        isRatibad,
        count: grp.members.length,
      },
    });
  }

  // =========================================================================
  // BUILD BM25 / INVERTED INDEX OVER ALL CHUNKS
  // =========================================================================
  const docTokensList = [];
  const docFreq = {};
  let totalDocLen = 0;

  for (const chunk of chunks) {
    const fullText = `${chunk.title} ${chunk.keywords.join(' ')} ${chunk.content}`;
    const tokens = tokenize(fullText);
    totalDocLen += tokens.length;

    const tf = {};
    const seen = new Set();
    for (const tok of tokens) {
      tf[tok] = (tf[tok] || 0) + 1;
      if (!seen.has(tok)) {
        seen.add(tok);
        docFreq[tok] = (docFreq[tok] || 0) + 1;
      }
    }
    docTokensList.push({ length: tokens.length, tf });
  }

  const N = chunks.length;
  const avgDocLen = N > 0 ? totalDocLen / N : 1;
  const idf = {};
  for (const [term, df] of Object.entries(docFreq)) {
    // Standard BM25 IDF
    idf[term] = Number(Math.log(1 + (N - df + 0.5) / (df + 0.5)).toFixed(4));
  }

  const indexedChunks = chunks.map((chunk, i) => ({
    ...chunk,
    docLen: docTokensList[i].length,
    tf: docTokensList[i].tf,
  }));

  const dbPayload = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    sources: [
      {
        file: 'roodi_ratibad_database.json',
        name: roodi.database_name,
        last_updated: roodi.last_updated,
        campus_scope: roodi.campus_scope,
      },
      {
        file: 'sistec_faculties.json',
        name: facultiesData.institution,
        total_faculties: facultiesData.total_faculties,
        total_hods: facultiesData.total_hods,
      },
    ],
    stats: {
      totalChunks: indexedChunks.length,
      vocabularySize: Object.keys(idf).length,
      avgDocLen: Number(avgDocLen.toFixed(2)),
      totalFaculties: facultiesList.length,
      totalExplicitSeats: Object.keys(enrollmentIndex).length,
      totalSeatRanges: enrollmentRanges.length,
    },
    idf,
    chunks: indexedChunks,
    facultyIndex: facultiesList,
    enrollmentIndex,
    enrollmentRanges,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(dbPayload, null, 2), 'utf-8');

  console.log('✅ College RAG Database built successfully!');
  console.log(`   Output: ${OUTPUT_PATH}`);
  console.log(`   Stats:`, dbPayload.stats);
}

buildChunks();
