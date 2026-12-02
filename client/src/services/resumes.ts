import api from "./api";

export type ResumeAnalysis = {
  id: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  matchProfile?: MatchProfile | null;
  jobMatchScore: number | null;
  createdAt: string;
};

export type MatchProfile = {
  keywords: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  summary: string;
};

export type JobMatchResult = {
  id: string;
  title: string;
  company: string;
  location: string;
  applyUrl: string;
  description: string;
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  fitSummary: string;
};

export type Resume = {
  id: string;
  fileUrl: string;
  originalName: string;
  extractedText: string | null;
  atsScore: number | null;
  createdAt: string;
  latestAnalysis: ResumeAnalysis | null;
};

export type InterviewQuestion = {
  question: string;
  sampleAnswer: string;
};

export type InterviewSessionQuestions = {
  jobRole: string;
  questions: InterviewQuestion[];
};

export type InterviewSession = {
  id: string;
  questions: InterviewSessionQuestions;
  feedback: unknown;
  createdAt: string;
};

export async function getResumes() {
  const response = await api.get<{ resumes: Resume[] }>("/resumes");
  return response.data.resumes;
}

export async function uploadResume(file: File) {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post<{ resume: Resume }>("/resumes", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return response.data.resume;
}

export async function downloadResume(resume: Resume) {
  const response = await api.get<Blob>(`/resumes/${resume.id}/download`, {
    responseType: "blob"
  });
  const url = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");

  link.href = url;
  link.download = resume.originalName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function deleteResume(id: string) {
  await api.delete(`/resumes/${id}`);
}

export async function analyzeResume(id: string) {
  const response = await api.post<{ resume: Resume; analysis: ResumeAnalysis }>(`/resumes/${id}/analyze`);
  return response.data;
}

export async function getInterviewSessions(id: string) {
  const response = await api.get<{ sessions: InterviewSession[] }>(`/resumes/${id}/interview-sessions`);
  return response.data.sessions;
}

export async function generateInterviewQuestions(id: string) {
  const response = await api.post<{ session: InterviewSession }>(`/resumes/${id}/interview-questions`);
  return response.data.session;
}

export async function matchResumeJobs(id: string, jobDescription: string) {
  const response = await api.post<{ profile: MatchProfile; matches: JobMatchResult[] }>(`/resumes/${id}/job-matches`, {
    jobDescription
  });
  return response.data;
}

export function getResumeFileUrl(fileUrl: string) {
  const baseUrl = (api.defaults.baseURL || "").replace(/\/api\/?$/, "");
  return `${baseUrl}${fileUrl}`;
}
