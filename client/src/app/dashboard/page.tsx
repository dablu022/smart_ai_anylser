"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  Target,
  Briefcase,
  GraduationCap,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  MessageSquare,
  Send,
  Loader2
} from "lucide-react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import { useRouter } from "next/navigation";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { role: "ai", content: "Hi! I'm your AI Resume Assistant. How can I help you improve your resume today?" }
  ]);
  
  const [resumeData, setResumeData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  const [jobDescription, setJobDescription] = useState("");
  const [isJobMatching, setIsJobMatching] = useState(false);
  const [jobMatchResult, setJobMatchResult] = useState<any>(null);

  const router = useRouter();

  useEffect(() => {
    const fetchResume = async () => {

      try {
        const resumeId = localStorage.getItem("current_resume_id");
        let url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/resume/history`;
        
        const res = await fetch(url);
        const data = await res.json();
        
        if (data && data.length > 0) {
          // If a specific ID was just uploaded, find it, else use most recent
          const current = resumeId ? data.find((r: any) => r._id === resumeId) || data[0] : data[0];
          setResumeData(current);
          if (current.jobMatchResult) {
             setJobMatchResult(current.jobMatchResult);
          }
        } else {
           // No resumes uploaded yet
           router.push("/dashboard/upload");
        }
      } catch (err) {
        console.error("Failed to fetch resume data", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResume();
  }, [router]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !resumeData) return;

    const userMsg = chatMessage;
    setChatHistory([...chatHistory, { role: "user", content: userMsg }]);
    setChatMessage("");
    setIsChatLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ resumeId: resumeData._id, message: userMsg })
      });
      const data = await res.json();
      
      if (res.ok) {
         setChatHistory(prev => [...prev, { role: "ai", content: data.response }]);
      } else {
         setChatHistory(prev => [...prev, { role: "ai", content: "Sorry, I encountered an error." }]);
      }
    } catch (err) {
       setChatHistory(prev => [...prev, { role: "ai", content: "Network error occurred." }]);
    } finally {
       setIsChatLoading(false);
    }
  };

  const handleJobMatch = async () => {
     if(!jobDescription.trim() || !resumeData) return;
     setIsJobMatching(true);
     
     try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/resume/match-job`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ resumeId: resumeData._id, jobDescription })
      });
      const data = await res.json();
      
      if (res.ok) {
         setJobMatchResult(data.jobMatchResult);
         setResumeData(data); // update resume with job matching result
      } else {
         alert(data.message || "Match failed");
      }
    } catch (err) {
       alert("Network error occurred.");
    } finally {
       setIsJobMatching(false);
    }
  }

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">
       <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
    </div>;
  }

  if (!resumeData) return null;

  const analysis = resumeData.analysisResult || {};
  const score = analysis.score || 0;

  const chartData = {
    labels: ['Score', 'Remaining'],
    datasets: [
      {
        data: [score, 100 - score],
        backgroundColor: [
          score > 75 ? 'rgba(16, 185, 129, 0.8)' : score > 50 ? 'rgba(245, 158, 11, 0.8)' : 'rgba(239, 68, 68, 0.8)',
          'rgba(30, 41, 59, 0.8)'
        ],
        borderColor: [
          score > 75 ? 'rgba(16, 185, 129, 1)' : score > 50 ? 'rgba(245, 158, 11, 1)' : 'rgba(239, 68, 68, 1)',
          'rgba(30, 41, 59, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar / Score Overview */}
        <div className="w-full md:w-1/3 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-400" />
              Resume Score
            </h2>
            
            <div className="relative w-48 h-48 mx-auto mb-6">
              <Doughnut 
                data={chartData} 
                options={{ 
                  cutout: '80%',
                  plugins: { legend: { display: false } }
                }} 
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-black ${score > 75 ? 'text-green-400' : score > 50 ? 'text-orange-400' : 'text-red-400'}`}>
                  {score}
                </span>
                <span className="text-sm text-slate-400 font-medium">out of 100</span>
              </div>
            </div>

            <p className="text-slate-300 text-sm text-center leading-relaxed">
              {analysis.scoreExplanation || "AI analysis completed."}
            </p>
          </div>

          {/* AI Chat Assistant Widget */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[400px] shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-400" />
              <h3 className="font-semibold">AI Resume Coach</h3>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
              {chatHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-lg text-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-slate-800 text-slate-200 rounded-bl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] p-3 rounded-lg text-sm bg-slate-800 text-slate-200 rounded-bl-none flex items-center gap-2">
                       <Loader2 className="w-4 h-4 animate-spin" /> Thinking...
                    </div>
                  </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-900 flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Ask how to improve..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
              <button type="submit" disabled={isChatLoading} className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 rounded-lg text-white transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="w-full md:w-2/3 flex flex-col gap-6">
          {/* Navigation Tabs */}
          <div className="flex gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            {['overview', 'skills', 'improvements', 'job-match'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-lg capitalize whitespace-nowrap transition-all ${
                  activeTab === tab 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.replace('-', ' ')}
              </button>
            ))}
          </div>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-6"
          >
            {activeTab === 'overview' && (
              <>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-green-400">
                      <CheckCircle2 className="w-5 h-5" />
                      Strengths
                    </h3>
                    <ul className="space-y-3">
                      {(analysis.strengths || []).map((s: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-green-500 flex-shrink-0" />
                          {s}
                        </li>
                      ))}
                      {(!analysis.strengths || analysis.strengths.length === 0) && (
                          <p className="text-slate-500 text-sm">No strengths detected.</p>
                      )}
                    </ul>
                  </div>
                  
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-orange-400">
                      <AlertTriangle className="w-5 h-5" />
                      Weaknesses
                    </h3>
                    <ul className="space-y-3">
                      {(analysis.weaknesses || []).map((w: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <ChevronRight className="w-4 h-4 mt-0.5 text-orange-500 flex-shrink-0" />
                          {w}
                        </li>
                      ))}
                       {(!analysis.weaknesses || analysis.weaknesses.length === 0) && (
                          <p className="text-slate-500 text-sm">No weaknesses detected.</p>
                      )}
                    </ul>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'skills' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h3 className="text-lg font-bold mb-6">Skills Analysis</h3>
                
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Detected Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {(analysis.skills || []).map((skill: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                    {(!analysis.skills || analysis.skills.length === 0) && (
                          <p className="text-slate-500 text-sm">No skills detected.</p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Recommended Skills to Add
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(analysis.missingSkills || []).map((skill: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full text-sm">
                        + {skill}
                      </span>
                    ))}
                     {(!analysis.missingSkills || analysis.missingSkills.length === 0) && (
                          <p className="text-slate-500 text-sm">No missing skills detected.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'improvements' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-blue-400">
                  <Sparkles className="w-5 h-5" />
                  Smart Suggestions
                </h3>
                
                <div className="space-y-6">
                  {(analysis.vagueSentences || []).map((item: any, i: number) => (
                    <div key={i} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-400 to-green-400"></div>
                      <div className="mb-3">
                        <p className="text-xs text-orange-400 font-semibold mb-1 uppercase tracking-wider">Original</p>
                        <p className="text-sm text-slate-300 line-through decoration-orange-500/50">{item.original}</p>
                      </div>
                      <div className="pt-3 border-t border-slate-700/50">
                        <p className="text-xs text-green-400 font-semibold mb-1 uppercase tracking-wider flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> AI Suggestion
                        </p>
                        <p className="text-sm text-white font-medium">{item.suggestion}</p>
                      </div>
                    </div>
                  ))}
                  {(!analysis.vagueSentences || analysis.vagueSentences.length === 0) && (
                      <p className="text-slate-500 text-sm">No specific sentence improvements suggested.</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'job-match' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                 <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-indigo-400" />
                    Job Description Matcher
                  </h3>
                  <p className="text-sm text-slate-400 mb-6">
                    Paste a job description below to see how well your resume matches the role.
                  </p>
                  
                  <textarea 
                    className="w-full h-40 bg-slate-800 border border-slate-700 rounded-xl p-4 text-sm focus:outline-none focus:border-blue-500 mb-4"
                    placeholder="Paste job description here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                  
                  <button 
                    onClick={handleJobMatch}
                    disabled={isJobMatching || !jobDescription.trim()}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white rounded-xl font-medium transition-colors"
                  >
                    {isJobMatching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Target className="w-5 h-5" />}
                    Analyze Match
                  </button>

                  {jobMatchResult && (
                      <div className="mt-8 p-6 bg-slate-800/50 rounded-xl border border-slate-700">
                         <div className="flex items-center justify-between mb-4">
                            <h4 className="font-bold text-lg">Match Results</h4>
                            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 font-bold rounded-full">
                               {jobMatchResult.matchPercentage}% Match
                            </span>
                         </div>
                         
                         <div className="space-y-4">
                            <div>
                                <h5 className="text-sm font-semibold text-slate-400 uppercase mb-2">Gap Analysis</h5>
                                <p className="text-sm text-slate-300">{jobMatchResult.gapAnalysis}</p>
                            </div>

                            <div>
                                <h5 className="text-sm font-semibold text-slate-400 uppercase mb-2">Missing Required Skills</h5>
                                <div className="flex flex-wrap gap-2">
                                  {(jobMatchResult.missingSkills || []).map((skill: string, i: number) => (
                                    <span key={i} className="px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md text-xs">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                            </div>

                            <div>
                                <h5 className="text-sm font-semibold text-slate-400 uppercase mb-2">Suggestions to Improve</h5>
                                <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
                                  {(jobMatchResult.suggestions || []).map((s: string, i: number) => (
                                      <li key={i}>{s}</li>
                                  ))}
                                </ul>
                            </div>
                         </div>
                      </div>
                  )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// Add Sparkles icon manually here since we need it in the component
function Sparkles(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
