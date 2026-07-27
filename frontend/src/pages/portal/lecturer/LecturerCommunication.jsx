import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, User, HelpCircle, MessageCircle, Info } from 'lucide-react';
import Button from '../../../components/Button';

const LecturerCommunication = () => {
  const [selectedCourse, setSelectedCourse] = useState('CS-301');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Q&A Boards State
  const [qaList, setQaList] = useState([
    {
      id: 1,
      studentName: 'Mabel Darko',
      studentId: 'COMP-2026-001',
      question: 'How do we differentiate UML Composition from Aggregation when sketching our class diagrams for Assignment 2?',
      replies: [
        { author: 'Dr. Clement (Lecturer)', text: 'Composition implies ownership. If parent is destroyed, child dies too (filled diamond). Aggregation means child survives independent of parent (empty diamond).', date: '2026-06-25' }
      ],
      courseCode: 'CS-301'
    },
    {
      id: 2,
      studentName: 'Emmanuel Asare',
      studentId: 'COMP-2026-002',
      question: 'Is the final exam project presentation going to be done individually or in groups of three?',
      replies: [],
      courseCode: 'CS-301'
    },
    {
      id: 3,
      studentName: 'Stephen Osei',
      studentId: 'COMP-2026-005',
      question: 'Will there be practical programming socket implementation exercises in Python on the final network written exams paper?',
      replies: [
        { author: 'Dr. Clement (Lecturer)', text: 'Yes, expects basic TCP socket connection codes writing. Make sure to review socket.accept() workflows.', date: '2026-06-26' }
      ],
      courseCode: 'CS-303'
    }
  ]);

  // Reply state
  const [activeQuestionId, setActiveQuestionId] = useState(1);
  const [replyText, setReplyText] = useState('');

  // Forum Threads
  const mockThreads = [
    { title: 'Lecture 1: Software Engineering overview', replies: 8, courseCode: 'CS-301' },
    { title: 'Assignment 2: UML patterns support thread', replies: 14, courseCode: 'CS-301' },
    { title: 'OSI Physical layer data coding discussions', replies: 5, courseCode: 'CS-303' }
  ];

  const handlePostReply = (e) => {
    e.preventDefault();
    if (!replyText) return;

    setQaList(qaList.map(qa => {
      if (qa.id === activeQuestionId) {
        return {
          ...qa,
          replies: [...qa.replies, {
            author: 'Dr. Clement (Lecturer)',
            text: replyText,
            date: new Date().toISOString().split('T')[0]
          }]
        };
      }
      return qa;
    }));

    setReplyText('');
    setSuccessMsg('Answer published successfully to class Q&A board!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const filteredQa = qaList.filter(qa => qa.courseCode === selectedCourse);
  const filteredThreads = mockThreads.filter(t => t.courseCode === selectedCourse);
  const activeQuestion = qaList.find(qa => qa.id === activeQuestionId);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Class Q&A & Forums</h1>
        <p className="text-slate-500 text-sm">
          Resolve student academic inquiries, monitor group discussion forums, and answer course specific homework questions.
        </p>
      </div>

      {/* Control Bar */}
      <div className="flex border-b border-slate-100 justify-between items-center flex-wrap gap-4">
        <div className="flex">
          {['CS-301', 'CS-303'].map(code => (
            <button
              key={code}
              onClick={() => {
                setSelectedCourse(code);
                // Set active question to the first found question of that course
                const firstQa = qaList.find(q => q.courseCode === code);
                if (firstQa) setActiveQuestionId(firstQa.id);
              }}
              className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
                selectedCourse === code
                  ? 'border-accent text-accent'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {code} Forum
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 text-[10px] font-bold">
          <Info size={14} className="text-amber-600" />
          <span>Real-time Chat Socket servers are disabled (Phase 4 placeholder scope).</span>
        </div>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Question thread listings (1/3 column) */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <h3 className="font-bold text-primary text-base pb-2 border-b border-slate-50 flex items-center gap-2">
              <HelpCircle size={18} className="text-accent" />
              <span>Pending Questions</span>
            </h3>

            <div className="space-y-3">
              {filteredQa.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">No questions posted for this course.</p>
              ) : (
                filteredQa.map((qa) => {
                  const isActive = activeQuestionId === qa.id;
                  const hasAnswer = qa.replies.length > 0;
                  return (
                    <div
                      key={qa.id}
                      onClick={() => setActiveQuestionId(qa.id)}
                      className={`p-4 border rounded-2xl cursor-pointer transition-all text-left space-y-2 ${
                        isActive
                          ? 'border-accent bg-accent/5'
                          : 'border-slate-50 bg-slate-50/20 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 truncate">{qa.studentName}</span>
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${
                          hasAnswer ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                        }`}>
                          {hasAnswer ? 'Resolved' : 'Unread'}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-700 leading-snug line-clamp-2">
                        {qa.question}
                      </h4>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Group Discussion boards */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <h3 className="font-bold text-primary text-base pb-2 border-b border-slate-50 flex items-center gap-2">
              <MessageCircle size={18} className="text-accent" />
              <span>Discussion Topics</span>
            </h3>
            <div className="divide-y divide-slate-50 text-xs">
              {filteredThreads.map((t, idx) => (
                <div key={idx} className="py-3 flex justify-between items-center cursor-pointer hover:text-accent">
                  <span className="font-bold text-slate-600 truncate max-w-[180px]">{t.title}</span>
                  <span className="text-[10px] font-black text-slate-400 font-mono bg-slate-50 px-2 py-0.5 rounded-lg">
                    {t.replies} replies
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Active Question Responder (2/3 columns) */}
        <div className="lg:col-span-2">
          {activeQuestion ? (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left">
              {/* Question card */}
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-3xl space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                    <User size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-primary">{activeQuestion.studentName}</h4>
                    <span className="text-[9px] text-slate-400 font-bold block">{activeQuestion.studentId}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                  "{activeQuestion.question}"
                </p>
              </div>

              {/* Replies History */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">Answer Thread Log</h4>
                
                {activeQuestion.replies.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No answers submitted yet. Type a response below to help this student.</p>
                ) : (
                  activeQuestion.replies.map((reply, idx) => (
                    <div key={idx} className="p-4 border border-slate-100 rounded-2xl bg-white space-y-2 relative ml-4">
                      <div className="absolute left-[-16px] top-4 w-3 h-3 rounded-full border-2 border-white bg-accent shadow-sm"></div>
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                        <span>{reply.author}</span>
                        <span>{reply.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 font-semibold leading-relaxed">{reply.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Write Response Form */}
              {successMsg && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-bold">
                  <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
                  <p>{successMsg}</p>
                </div>
              )}

              <form onSubmit={handlePostReply} className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type professional response answer..."
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-grow px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent focus:bg-white text-slate-600 font-semibold"
                  />
                  <Button type="submit" variant="primary" className="p-2.5 rounded-2xl flex items-center justify-center">
                    <Send size={16} />
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-3xl p-16 shadow-sm text-center">
              <MessageSquare className="mx-auto text-slate-300 mb-4" size={48} />
              <h3 className="font-bold text-slate-700 text-base">Select a question</h3>
              <p className="text-slate-400 text-xs mt-1">Select a student question from the left sidebar to answer.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default LecturerCommunication;
