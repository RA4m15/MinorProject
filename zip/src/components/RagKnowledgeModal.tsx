import React, { memo, useMemo, useState } from 'react';
import {
  getRagDbStats,
  retrieveCollegeContext,
  RagMatch,
} from '../utils/collegeRagDb';

interface RagKnowledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAskLumi: (question: string) => void;
  lastMatchedSources?: RagMatch[];
}

const SAMPLE_QUERIES = [
  'Who is the Principal of SISTec-R and SISTec-E?',
  'Find exam seat for enrollment 0536IO241001',
  'Who is the HOD of CSE-AIML at Ratibad?',
  'What is the highest placement package in 2026 batch?',
  'What are the reception phone numbers and admission helpline?',
  'Tell me about hostel, mess and college bus transport',
];

export const RagKnowledgeModal: React.FC<RagKnowledgeModalProps> = memo(
  function RagKnowledgeModal({ isOpen, onClose, onAskLumi, lastMatchedSources }) {
    const [testQuery, setTestQuery] = useState('');
    const stats = useMemo(() => getRagDbStats(), []);

    const searchResult = useMemo(() => {
      const q = testQuery.trim();
      if (!q) return null;
      return retrieveCollegeContext(q, { topK: 5 });
    }, [testQuery]);

    if (!isOpen) return null;

    const displayedMatches = searchResult
      ? searchResult.matches
      : lastMatchedSources && lastMatchedSources.length > 0
      ? lastMatchedSources
      : [];

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      >
        <div
          className="bg-surface-container-lowest border border-primary/15 rounded-3xl p-6 w-full max-w-2xl shadow-2xl flex flex-col gap-4 max-h-[88vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">database</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-on-surface">
                  SISTec College RAG Database
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Indexed from roodi_ratibad_database.json &amp; sistec_faculties.json
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* Database Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-2xl bg-surface-container-low border border-outline-variant/25">
              <div className="text-[11px] text-on-surface-variant">Knowledge Chunks</div>
              <div className="text-base font-bold text-primary">{stats.totalChunks}</div>
            </div>
            <div className="p-3 rounded-2xl bg-surface-container-low border border-outline-variant/25">
              <div className="text-[11px] text-on-surface-variant">Faculties Indexed</div>
              <div className="text-base font-bold text-secondary">{stats.totalFaculties}</div>
            </div>
            <div className="p-3 rounded-2xl bg-surface-container-low border border-outline-variant/25">
              <div className="text-[11px] text-on-surface-variant">Exam Seats Indexed</div>
              <div className="text-base font-bold text-on-surface">
                {stats.totalExplicitSeats} + Range
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-surface-container-low border border-outline-variant/25">
              <div className="text-[11px] text-on-surface-variant">BM25 Vocab Terms</div>
              <div className="text-base font-bold text-on-surface">{stats.vocabularySize}</div>
            </div>
          </div>

          {/* Search / Test Retrieval Box */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-on-surface-variant">
              Test RAG Retrieval (BM25 + Exact Faculty &amp; Enrollment Seat Lookup)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                placeholder="Search faculty name, enrollment no (e.g. 0536IO241001), placements, buses..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface text-xs focus:outline-none focus:border-primary"
              />
              {testQuery.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const q = testQuery.trim();
                    onClose();
                    onAskLumi(q);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition cursor-pointer whitespace-nowrap"
                >
                  Ask Lumi
                </button>
              )}
            </div>

            {/* Quick Sample Query Pills */}
            <div className="flex flex-wrap gap-1.5 mt-1">
              {SAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setTestQuery(q)}
                  className="px-2.5 py-1 rounded-full bg-surface-container text-[11px] text-on-surface-variant hover:text-primary hover:bg-primary-fixed/40 transition cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Retrieval Results */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-on-surface-variant uppercase tracking-wider">
                {searchResult
                  ? `Retrieved Records (${displayedMatches.length} matches in ${searchResult.latencyMs}ms)`
                  : lastMatchedSources && lastMatchedSources.length > 0
                  ? `Last Answer Sources (${lastMatchedSources.length} records)`
                  : 'Enter a query above or click a sample to inspect retrieved records'}
              </span>
            </div>

            {displayedMatches.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-2xl bg-surface-container-low/80 border border-outline-variant/30 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-primary">{m.title}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-container text-on-surface-variant">
                      {m.source}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary-container/40 text-secondary">
                      Score {m.score}
                    </span>
                  </div>
                </div>
                <pre className="text-[11px] text-on-surface-variant whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">
                  {m.content}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
);
