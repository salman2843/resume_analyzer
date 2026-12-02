import { AxiosError } from "axios";
import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, FileSearch, Loader2, SearchCheck, Sparkles, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getResumes, matchResumeJobs } from "../services/resumes";
import type { JobMatchResult, MatchProfile, Resume } from "../services/resumes";
import { getAnalyzedResumes } from "../utils/resumeUi";

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || "Something went wrong";
  }

  return "Something went wrong";
}

export default function JobMatchPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [matches, setMatches] = useState<JobMatchResult[]>([]);
  const [profile, setProfile] = useState<MatchProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMatching, setIsMatching] = useState(false);
  const [error, setError] = useState("");

  const analyzedResumes = useMemo(() => getAnalyzedResumes(resumes), [resumes]);
  const selectedResume = useMemo(() => resumes.find((resume) => resume.id === selectedId) || null, [resumes, selectedId]);
  const selectedIsAnalyzed = Boolean(selectedResume?.latestAnalysis);

  useEffect(() => {
    getResumes()
      .then((items) => {
        setResumes(items);
        const firstAnalyzed = getAnalyzedResumes(items)[0];
        setSelectedId(firstAnalyzed?.id || items[0]?.id || "");
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleMatch() {
    if (!selectedId) {
      return;
    }

    setError("");
    setIsMatching(true);

    try {
      const result = await matchResumeJobs(selectedId, jobDescription);
      setProfile(result.profile);
      setMatches(result.matches);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsMatching(false);
    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#f5f5f3]">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-col justify-between gap-5 border-b border-neutral-200 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold text-amber-700">Job match workspace</p>
            <h1 className="mt-2 text-3xl font-bold text-neutral-950">Find roles from saved resume insight</h1>
            <p className="mt-2 max-w-2xl text-neutral-600">
              Match against a compact profile saved from your report, so the app avoids re-reading or re-analyzing the resume.
            </p>
          </div>
          <div className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
            Token-saving match profile
          </div>
        </div>

        {error ? <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p> : null}

        {isLoading ? (
          <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border-[0.5px] border-neutral-200 bg-white px-5 py-12 text-sm font-medium text-neutral-500 shadow-sm">
            <Loader2 size={16} className="animate-spin" />
            Loading resumes...
          </div>
        ) : resumes.length === 0 ? (
          <div className="mt-6 rounded-xl border-[0.5px] border-neutral-200 bg-white px-5 py-12 text-center shadow-sm">
            <FileSearch className="mx-auto text-amber-700" size={28} />
            <h2 className="mt-3 text-xl font-bold text-neutral-950">Upload a resume first</h2>
            <p className="mt-2 text-sm text-neutral-500">Job matching needs a saved resume and analysis report.</p>
            <Link className="mt-5 inline-flex h-10 items-center rounded-lg bg-neutral-950 px-4 text-sm font-semibold text-white" to="/dashboard">
              Upload resume
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="grid gap-3.5">
              <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <SearchCheck className="text-amber-700" size={22} />
                  <h2 className="text-xl font-bold text-neutral-950">Match setup</h2>
                </div>

                <label className="mt-5 block text-sm font-semibold text-neutral-700" htmlFor="resume-select">
                  Resume
                </label>
                <select
                  id="resume-select"
                  className="mt-2 h-11 w-full rounded-lg border-[0.5px] border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 outline-none focus:border-amber-500"
                  value={selectedId}
                  onChange={(event) => {
                    setSelectedId(event.target.value);
                    setMatches([]);
                    setProfile(null);
                  }}
                >
                  {resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.originalName}
                      {resume.latestAnalysis ? " - analyzed" : " - needs analysis"}
                    </option>
                  ))}
                </select>

                <label className="mt-5 block text-sm font-semibold text-neutral-700" htmlFor="job-description">
                  Job description
                </label>
                <textarea
                  id="job-description"
                  className="mt-2 min-h-44 w-full resize-y rounded-lg border-[0.5px] border-neutral-300 bg-white px-3 py-3 text-sm leading-6 text-neutral-800 outline-none focus:border-amber-500"
                  placeholder="Optional: paste a job description to compare with one target role. Leave empty to see similar recommended jobs."
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                />

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
                    type="button"
                    onClick={handleMatch}
                    disabled={!selectedIsAnalyzed || isMatching}
                  >
                    {isMatching ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    Find matches
                  </button>
                  {!selectedIsAnalyzed ? (
                    <Link
                      className="inline-flex h-10 items-center justify-center rounded-lg border-[0.5px] border-neutral-300 bg-white px-4 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                      to="/analysis"
                    >
                      Analyze resume first
                    </Link>
                  ) : null}
                </div>
              </div>

              {matches.length > 0 ? (
                <div className="grid gap-3.5">
                  {matches.map((match) => (
                    <article key={match.id} className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                              <BriefcaseBusiness size={18} />
                            </span>
                            <div>
                              <h3 className="text-lg font-bold text-neutral-950">{match.title}</h3>
                              <p className="text-sm text-neutral-500">
                                {match.company} - {match.location}
                              </p>
                            </div>
                          </div>
                          <p className="mt-4 text-sm leading-6 text-neutral-600">{match.description}</p>
                        </div>
                        <div className="shrink-0 rounded-xl bg-amber-50 px-4 py-3 text-center ring-1 ring-amber-100">
                          <p className="text-2xl font-bold text-amber-700">{match.matchScore}%</p>
                          <p className="text-xs font-semibold text-amber-700">match</p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm font-medium text-neutral-700">{match.fitSummary}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {match.matchedKeywords.slice(0, 6).map((keyword) => (
                          <span key={keyword} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                            {keyword}
                          </span>
                        ))}
                        {match.missingKeywords.slice(0, 4).map((keyword) => (
                          <span key={keyword} className="rounded-full bg-neutral-50 px-2.5 py-1 text-xs font-semibold text-neutral-500 ring-1 ring-neutral-200">
                            missing {keyword}
                          </span>
                        ))}
                      </div>
                      <a
                        className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
                        href={match.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Apply
                        <ArrowUpRight size={16} />
                      </a>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white px-5 py-10 text-center shadow-sm">
                  <Target className="mx-auto text-amber-700" size={28} />
                  <h2 className="mt-3 text-lg font-bold text-neutral-950">No matches yet</h2>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-neutral-500">
                    Pick an analyzed resume and run matching. The app will use saved report data instead of another resume analysis call.
                  </p>
                </div>
              )}
            </div>

            <aside className="grid content-start gap-3.5">
              <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
                <Target className="text-amber-700" size={22} />
                <h3 className="mt-3 text-base font-bold text-neutral-950">Saved match profile</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Built from the latest analysis report, strengths, weaknesses, suggestions, and extracted keywords.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(profile?.keywords || selectedResume?.latestAnalysis?.matchProfile?.keywords || []).slice(0, 12).map((keyword) => (
                    <span key={keyword} className="rounded-full bg-neutral-50 px-2.5 py-1 text-xs font-semibold text-neutral-600 ring-1 ring-neutral-200">
                      {keyword}
                    </span>
                  ))}
                  {!profile && !selectedResume?.latestAnalysis?.matchProfile?.keywords?.length ? (
                    <span className="text-sm text-neutral-500">Run matching once to build the profile for older reports.</span>
                  ) : null}
                </div>
              </div>

              <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
                <CheckCircle2 className="text-emerald-700" size={22} />
                <h3 className="mt-3 text-base font-bold text-neutral-950">How tokens are saved</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  Analysis creates one compact profile. Job matching reuses that profile and local scoring, so repeated searches do not call AI.
                </p>
                <p className="mt-3 text-xs font-semibold text-emerald-700">{analyzedResumes.length} analyzed resume(s) ready</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
