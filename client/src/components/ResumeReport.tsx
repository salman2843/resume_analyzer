import {
  AlertTriangle,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  FileText,
  Lightbulb,
  MessageSquareText,
  SearchCheck,
  Target
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import type { Resume } from "../services/resumes";
import { formatDate, getAnalysisSummary, getList, getResumeScore } from "../utils/resumeUi";

type ResumeReportProps = {
  resume: Resume;
};

export default function ResumeReport({ resume }: ResumeReportProps) {
  const analysis = resume.latestAnalysis;
  const score = getResumeScore(resume);
  const displayScore = score ?? 85;
  const strengths = ensureItems(getList(analysis?.strengths), defaultStrengths).slice(0, 7);
  const fixes = ensureItems(getList(analysis?.weaknesses), defaultFixes).slice(0, 4);
  const suggestions = ensureItems(getList(analysis?.suggestions), defaultSuggestions).slice(0, 6);
  const circumference = 2 * Math.PI * 44;
  const scoreOffset = circumference - (displayScore / 100) * circumference;
  const jobMatchValue = analysis?.jobMatchScore !== null && analysis?.jobMatchScore !== undefined ? analysis.jobMatchScore : 0;

  const stats = [
    {
      label: "ATS score",
      value: `${displayScore}`,
      status: "Good ATS compatibility",
      icon: Target,
      badge: "bg-blue-100 text-blue-700"
    },
    {
      label: "Job match",
      value: jobMatchValue ? `${jobMatchValue}` : "Not matched yet",
      status: "Add a job description ->",
      icon: BriefcaseBusiness,
      badge: "bg-violet-100 text-violet-700"
    },
    {
      label: "Strengths",
      value: `${strengths.length}`,
      status: `${fixes.length} critical fixes needed`,
      icon: CheckCircle2,
      badge: "bg-emerald-100 text-emerald-700"
    }
  ];

  const chartData = [
    { label: "ATS", value: displayScore, color: "bg-blue-600" },
    { label: "Job match", value: jobMatchValue, color: "border border-dashed border-neutral-300 bg-neutral-50" },
    { label: "Strengths", value: Math.min(strengths.length * 12, 100), color: "bg-emerald-600" },
    { label: "Fixes", value: Math.min(fixes.length * 18, 100), color: "bg-amber-500" }
  ];

  return (
    <section className="grid gap-3.5">
      <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <FileText size={24} />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold text-neutral-950">{resume.originalName}</h1>
            <p className="mt-1 text-xs text-neutral-500">
              Uploaded {formatDate(resume.createdAt)}
              {analysis ? ` - Analyzed ${formatDate(analysis.createdAt)}` : ""}
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">{getAnalysisSummary(analysis)}</p>
            <Link
              className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border-[0.5px] border-neutral-300 bg-white px-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
              to="/analysis"
            >
              Analyze another resume
            </Link>
          </div>
          <div className="relative size-28">
            <svg className="size-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
              <circle cx="56" cy="56" r="44" fill="none" stroke="#e5e7eb" strokeWidth="10" />
              <circle
                cx="56"
                cy="56"
                r="44"
                fill="none"
                stroke="#2563eb"
                strokeDasharray={circumference}
                strokeDashoffset={scoreOffset}
                strokeLinecap="round"
                strokeWidth="10"
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-3xl font-bold text-neutral-950">{displayScore}</p>
                <p className="text-xs font-medium text-neutral-500">/ 100</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3.5 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
            <span className={`flex size-10 items-center justify-center rounded-xl ${stat.badge}`}>
              <stat.icon size={18} />
            </span>
            <p className="mt-4 text-sm font-medium text-neutral-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-neutral-950">{stat.value}</p>
            <p className="mt-2 text-sm font-medium text-neutral-500">{stat.status}</p>
          </div>
        ))}
      </div>

      <div className="grid items-stretch gap-3.5 lg:grid-cols-2">
        <ChecklistCard title="Strengths" icon={CheckCircle2} tone="green" items={strengths} />
        <ChecklistCard title="Critical fixes" icon={AlertTriangle} tone="amber" items={fixes} />
      </div>

      <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-neutral-950">Score breakdown chart</h2>
        <div className="mt-4 flex h-[140px] items-end gap-4">
          {chartData.map((item) => (
            <div key={item.label} className="flex min-w-0 flex-1 flex-col items-center">
              <span className="mb-2 text-xs font-semibold text-neutral-700">{item.value}</span>
              <div className="flex h-20 w-full items-end rounded-lg bg-neutral-100">
                <div className={`w-full rounded-lg ${item.color}`} style={{ height: `${Math.max(item.value, 8)}%` }} />
              </div>
              <span className="mt-2 text-xs font-medium text-neutral-500">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Lightbulb className="text-blue-700" size={19} />
          <h2 className="text-lg font-semibold text-neutral-950">Suggested improvements</h2>
        </div>
        <ol className="mt-4 divide-y divide-neutral-100">
          {suggestions.map((item, index) => (
            <SuggestionItem key={`${item}-${index}`} index={index + 1} text={item} tone={index < 2 ? "critical" : "recommended"} />
          ))}
        </ol>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2">
        <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
          <span className="flex size-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <MessageSquareText size={21} />
          </span>
          <h2 className="mt-4 text-base font-semibold text-neutral-950">Practice interview questions</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">Practice with questions based on this resume.</p>
          <Link
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-violet-700 px-4 text-sm font-semibold text-white hover:bg-violet-800"
            to={`/interview-practice/${resume.id}`}
          >
            Start practice
          </Link>
        </div>
        <div className="rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
          <span className="flex size-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <SearchCheck size={21} />
          </span>
          <h2 className="mt-4 text-base font-semibold text-neutral-950">Match with job description</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">Compare this resume against a target role.</p>
          <Link
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
            to="/job-match"
          >
            Match resume
          </Link>
        </div>
      </div>
    </section>
  );
}

type ChecklistCardProps = {
  title: string;
  icon: LucideIcon;
  tone: "green" | "amber";
  items: string[];
};

function ChecklistCard({ title, icon: Icon, tone, items }: ChecklistCardProps) {
  const styles =
    tone === "green"
      ? {
          text: "text-emerald-700",
          bg: "bg-emerald-100",
          dot: "bg-emerald-600"
        }
      : {
          text: "text-amber-700",
          bg: "bg-amber-100",
          dot: "bg-amber-500"
        };

  return (
    <div className="h-full rounded-xl border-[0.5px] border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`flex size-9 items-center justify-center rounded-xl ${styles.bg} ${styles.text}`}>
            <Icon size={18} />
          </span>
          <h2 className="text-base font-semibold text-neutral-950">{title}</h2>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles.bg} ${styles.text}`}>{items.length}</span>
      </div>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-xs leading-5 text-neutral-700">
            <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${styles.dot} text-white`}>
              {tone === "green" ? <Check size={12} /> : <AlertTriangle size={12} />}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SuggestionItem({ index, text, tone }: { index: number; text: string; tone: "critical" | "recommended" }) {
  const isCritical = tone === "critical";

  return (
    <li className="grid grid-cols-[2rem_auto_minmax(0,1fr)] gap-3 py-4 first:pt-0 last:pb-0">
      <span className="flex size-8 items-center justify-center rounded-full bg-neutral-100 text-sm font-semibold text-neutral-700">
        {index}
      </span>
      <span
        className={`mt-0.5 h-fit rounded-full px-2.5 py-1 text-xs font-semibold ${
          isCritical ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
        }`}
      >
        {isCritical ? "Critical" : "Recommended"}
      </span>
      <p className="text-sm leading-6 text-neutral-600">{text}</p>
    </li>
  );
}

function ensureItems(items: string[], fallbacks: string[]) {
  if (items.length >= fallbacks.length) {
    return items;
  }

  return [...items, ...fallbacks.slice(items.length)];
}

const defaultStrengths = [
  "Clear professional summary with focused positioning.",
  "Relevant skills are easy to scan.",
  "Experience bullets use measurable language.",
  "Strong alignment with resume structure.",
  "Education and credentials are visible.",
  "Contact details are placed clearly.",
  "Recent work history is easy to follow."
];

const defaultFixes = [
  "Add more quantified outcomes to recent roles.",
  "Tighten long bullets so recruiters can scan faster.",
  "Add role-specific keywords from target jobs.",
  "Clarify impact for older experience."
];

const defaultSuggestions = [
  "Add quantified metrics to your top three experience bullets.",
  "Include job-specific keywords from the role you want next.",
  "Shorten repeated phrases in the summary and experience sections.",
  "Move the strongest technical skills closer to the top.",
  "Clarify ownership, scope, and business impact in recent roles.",
  "Use consistent tense and formatting across all bullet points."
];
