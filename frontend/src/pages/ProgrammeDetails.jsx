import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  BookOpen,
  Award,
  ShieldCheck,
  Cpu,
  ArrowLeft,
  Briefcase,
  Layers,
  HelpCircle,
  CheckCircle,
  Building,
  GraduationCap
} from 'lucide-react';
import Button from '../components/Button';
import Loading from '../components/Loading';
import { publicContentService } from '../services/publicContentService';

const ProgrammeDetails = () => {
  const { id } = useParams();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await publicContentService.getPublicContent();
        setContent(data);
      } catch (err) {
        console.error('Error fetching programme details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  if (loading) {
    return <Loading fullScreen message="Loading programme details..." />;
  }

  // Fallbacks if backend doesn't serve it yet
  const programmes = [
    {
      id: "btech-computer-science",
      title: "B.Tech Computer Science",
      duration: "4 Years",
      qualification: "Bachelor of Technology",
      shortDesc: "A premium four-year program focusing on advanced software engineering, computational algorithms, cloud solutions, and databases.",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800",
      overview: "The Bachelor of Technology (B.Tech) in Computer Science is Kumasi Technical University's flagship computing curriculum. It delivers high-grade competencies in data structures, compiler design, software engineering methodologies, artificial intelligence algorithms, and relational database systems.",
      entryRequirements: [
        "WASSCE / SSSCE Applicants: Passes in English, Mathematics, and Integrated Science plus passes in Elective Mathematics, Physics, and Chemistry or Computer Science.",
        "HND Top-up: HND Computer Science graduates join at Level 300.",
        "Diploma Graduates: Diploma in Information Technology or Network Hardware graduates join at Level 200."
      ],
      careers: ["Senior Systems Engineer", "Full Stack Developer", "Cloud Solutions Architect", "Database Developer"],
      skills: ["Compiler Optimization", "Relational Database Architecture", "Advanced Algorithms", "Cloud Architecture & DevOps"],
      semesterStructure: [
        { "semester": "Year 1, Semester 1", "courses": ["Introduction to Computer Science", "Algebra and Calculus", "Programming in C++", "Communication Skills"] },
        { "semester": "Year 1, Semester 2", "courses": ["Data Structures & Algorithms", "Digital Electronics", "Object Oriented Programming", "Technical Writing"] },
        { "semester": "Year 2, Semester 1", "courses": ["Database Management Systems", "Software Engineering", "Systems Analysis & Design", "Linear Algebra"] },
        { "semester": "Year 2, Semester 2", "courses": ["Operating Systems", "Web Technology", "Computer Networks", "Quantitative Methods"] }
      ],
      sampleCourses: ["Programming in C++", "Database Systems", "Software Engineering", "Algorithms Design"],
      certifications: ["Oracle Certified Associate", "CompTIA A+"],
      internship: "A mandatory 8-week industrial internship at the end of the second year to provide students with practical industry experience.",
      facilities: ["Main Computer Science Lab", "Software Engineering Lab"],
      faqs: [
        { "question": "Can I progress to a Master's degree after this?", "answer": "Yes, our B.Tech degree is fully accredited and recognized globally, enabling direct entry into MSc/MTech programs." }
      ],
      published: true
    },
    {
      id: "hnd-computer-science",
      title: "HND Computer Science",
      duration: "3 Years",
      qualification: "Higher National Diploma",
      shortDesc: "A comprehensive three-year program focusing on computational theory, programming foundations, databases, and practical IT applications.",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800",
      overview: "The Higher National Diploma (HND) in Computer Science is designed to produce middle-level IT professionals with solid knowledge and hands-on skills in computer systems, programming, and database design. Students are exposed to intensive lab sessions and real-world projects to prepare them for both immediate employment and further academic pursuits.",
      entryRequirements: [
        "WASSCE / SSSCE Applicants: Passes in three core subjects (English, Mathematics, Integrated Science) plus passes in elective subjects (including Elective Mathematics, Physics, Chemistry, or Applied Electricity).",
        "GCE 'O' and 'A' Level Applicants: Five 'O' Level passes plus two 'A' Level passes in relevant subjects.",
        "Mature Applicants: Must be 25 years or older and pass a departmental entrance exam."
      ],
      careers: ["Database Administrator", "Software Developer", "IT Support Engineer", "Network Administrator"],
      skills: ["Procedural & OOP Programming", "Relational Database Management", "Web Development", "Computer Troubleshooting"],
      semesterStructure: [
        { "semester": "Year 1, Semester 1", "courses": ["Introduction to Computer Science", "Algebra and Calculus", "Programming in C", "Communication Skills"] },
        { "semester": "Year 1, Semester 2", "courses": ["Data Structures & Algorithms", "Digital Electronics", "Object Oriented Programming", "Technical Writing"] },
        { "semester": "Year 2, Semester 1", "courses": ["Database Management Systems", "Software Engineering", "Systems Analysis & Design", "Linear Algebra"] },
        { "semester": "Year 2, Semester 2", "courses": ["Operating Systems", "Web Technology", "Computer Networks", "Quantitative Methods"] }
      ],
      sampleCourses: ["Programming in C", "Data Structures", "Database Management Systems", "System Analysis and Design"],
      certifications: ["Oracle Certified Associate", "CompTIA A+"],
      internship: "A mandatory 8-week industrial internship at the end of the second year to provide students with practical industry experience.",
      facilities: ["Main Computer Science Lab", "Software Engineering Lab"],
      faqs: [
        { "question": "Can I top up to a BTech after this program?", "answer": "Yes, graduates of the HND Computer Science program are eligible for a 1-year top-up to BTech in Computer Science or Software Engineering." },
        { "question": "What software will we learn?", "answer": "You will gain proficiency in C, Java, HTML/CSS/JS, MySQL, and systems modeling tools." }
      ],
      published: true
    },
    {
      id: "diploma-hardware-networking",
      title: "Diploma in Hardware & Networking",
      duration: "2 Years",
      qualification: "Diploma",
      shortDesc: "A practical program specialized in computer hardware diagnostics, repair, network design, routing, and network administration.",
      image: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&q=80&w=800",
      overview: "This program focuses on the physical components of computer systems and the infrastructure that connects them. Students learn how to assemble, configure, troubleshoot, and maintain computer systems, as well as how to design and manage local and wide-area networks.",
      entryRequirements: [
        "WASSCE / SSSCE Applicants: Passes in English, Mathematics, and Integrated Science plus passes in three elective subjects.",
        "Technical / Vocational School Graduates: Relevant certificates in electricals, electronics, or ICT."
      ],
      careers: ["Network Technician", "Hardware Support Specialist", "System Administrator", "IT Helpdesk Supervisor"],
      skills: ["PC Repair & Maintenance", "Network Infrastructure & Design", "Cisco Routing & Switching", "Network Security Protocols"],
      semesterStructure: [
        { "semester": "Year 1, Semester 1", "courses": ["Computer Systems & Hardware", "Basic Electronics", "Introduction to Networking", "Algebra"] },
        { "semester": "Year 1, Semester 2", "courses": ["Network Protocols", "Microcomputer Repair", "Operating Systems Administration", "Communications"] }
      ],
      sampleCourses: ["Microprocessors", "Cisco Network Academy CCNA 1 & 2", "Network Administration", "Server OS Configuration"],
      certifications: ["CompTIA Network+", "Cisco CCNA", "CompTIA Security+"],
      internship: "A mandatory industrial internship focusing on hardware repairs and network maintenance in local tech and corporate institutions.",
      facilities: ["Computer Hardware Workshop", "Cisco Networking Lab"],
      faqs: [
        { "question": "Is this course mostly theoretical?", "answer": "No, this program is 70% hands-on and practical, with extensive time spent in our hardware workshop and networking labs." }
      ],
      published: true
    },
    {
      id: "diploma-information-technology",
      title: "Diploma in Information Technology",
      duration: "2 Years",
      qualification: "Diploma",
      shortDesc: "Focuses on computer hardware, software applications, systems administration, web tech, and database systems.",
      image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800",
      overview: "The Diploma in Information Technology program delivers solid software and hardware support qualifications. Designed for fast-track tech careers, it teaches basic databases, systems support, and modern web application development.",
      entryRequirements: [
        "WASSCE / SSSCE Candidates: Credits in English, Mathematics, and Integrated Science plus credits in three elective subjects."
      ],
      careers: ["IT Support Technician", "Web Master", "Database Associate", "Helpdesk Representative"],
      skills: ["Web Design (HTML/CSS/JS)", "Hardware Maintenance", "Database Querying (SQL)", "Systems Installation"],
      semesterStructure: [
        { "semester": "Year 1, Semester 1", "courses": ["Information Technology Tools", "Discrete Mathematics", "Structured Programming", "Management Principles"] }
      ],
      sampleCourses: ["Web Programming", "Enterprise Systems", "Project Management", "Cybersecurity Basics"],
      certifications: ["CompTIA A+", "Microsoft Office Specialist"],
      internship: "Includes a 6-week industrial internship focusing on IT support and system diagnostics in local organizations.",
      facilities: ["General Purpose Computer Lab", "Networking Workshop"],
      faqs: [
        { "question": "Can I top up to a BTech after this?", "answer": "Yes, Diploma graduates can gain direct entry into Level 200 of the B.Tech Computer Science program." }
      ],
      published: true
    },
    {
      id: "artificial-intelligence",
      title: "Artificial Intelligence",
      duration: "4 Years",
      qualification: "Bachelor of Technology",
      shortDesc: "A cutting-edge program covering machine learning, deep learning, natural language processing, computer vision, and data science.",
      image: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&q=80&w=800",
      overview: "This program introduces students to the foundations of intelligence in machines. Through mathematical modeling, data structures, and advanced programming languages (such as Python), students learn how to train machine learning models, implement computer vision solutions, and build smart agents.",
      entryRequirements: [
        "WASSCE / SSSCE Candidates: Credit passes in English, Mathematics, Integrated Science, and three elective subjects (including Elective Mathematics and Physics)."
      ],
      careers: ["Machine Learning Engineer", "Data Scientist", "AI Research Analyst", "NLP Engineer"],
      skills: ["Python Data Science Stack", "Machine Learning & Deep Learning", "Natural Language Processing", "Computer Vision"],
      semesterStructure: [
        { "semester": "Year 1, Semester 1", "courses": ["Calculus & Linear Algebra", "Python Programming", "Introduction to AI", "Physics for Computing"] }
      ],
      sampleCourses: ["Machine Learning Algorithms", "Neural Networks & Deep Learning", "Big Data Analytics", "Computer Vision"],
      certifications: ["Google Professional Data Engineer", "Microsoft Certified: Azure AI Engineer"],
      internship: "An internship focused on data analysis, machine learning research, or smart automation in tech hubs and research labs.",
      facilities: ["Artificial Intelligence and Data Science Lab", "GPU Computing Infrastructure"],
      faqs: [
        { "question": "Do I need a strong math background?", "answer": "Yes, Artificial Intelligence involves statistics, probability, linear algebra, and calculus, which are core parts of the curriculum." }
      ],
      published: true
    }
  ];

  const fetchedProg = content?.programmes?.find(p => p.id === id);
  const prog = fetchedProg || programmes.find(p => p.id === id);

  if (!prog) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <GraduationCap size={64} className="mx-auto text-slate-300" />
        <h2 className="text-2xl font-bold text-primary">Programme Not Found</h2>
        <p className="text-slate-500">The page you are looking for does not exist or has been removed.</p>
        <Link to="/programs">
          <Button variant="primary">Back to Programmes</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary text-white py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.2),rgba(255,255,255,0))]"></div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1 space-y-6 text-center md:text-left">
            <Link to="/programs" className="inline-flex items-center gap-1.5 text-accent hover:text-accent-light text-sm font-semibold mb-2">
              <ArrowLeft size={16} /> Back to Programmes
            </Link>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">{prog.title}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-slate-300">
              <span className="bg-white/10 px-3 py-1 rounded-full text-white font-medium">{prog.qualification}</span>
              <span className="bg-white/10 px-3 py-1 rounded-full text-white font-medium flex items-center gap-1">
                <Clock size={14} className="text-accent" /> {prog.duration}
              </span>
            </div>
            <p className="text-slate-300 text-base leading-relaxed max-w-2xl">{prog.shortDesc}</p>
            <div className="pt-2">
              <a href="https://admissions.kstu.edu.gh/" target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" size="lg" className="shadow-lg shadow-accent/15">
                  Apply through KsTU Admission
                </Button>
              </a>
            </div>
          </div>
          {prog.image && (
            <div className="w-full md:w-96 h-60 md:h-80 rounded-2xl overflow-hidden shadow-2xl relative">
              <img src={prog.image} alt={prog.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent"></div>
            </div>
          )}
        </div>
      </section>

      {/* Main content sections */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Navigation Tabs */}
        <div className="lg:col-span-3 space-y-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'overview'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            Overview & Requirements
          </button>
          <button
            onClick={() => setActiveTab('syllabus')}
            className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'syllabus'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            Syllabus & Modules
          </button>
          <button
            onClick={() => setActiveTab('careers')}
            className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'careers'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            Careers & Certs
          </button>
          <button
            onClick={() => setActiveTab('faqs')}
            className={`w-full text-left px-5 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'faqs'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-100'
            }`}
          >
            FAQs & Resources
          </button>
        </div>

        {/* Tab Panels */}
        <div className="lg:col-span-9 bg-white border border-slate-100 rounded-3xl p-6 md:p-10 shadow-sm space-y-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-primary">Programme Overview</h3>
                <p className="text-slate-600 text-sm leading-relaxed md:text-base">{prog.overview}</p>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h3 className="text-xl font-bold text-primary">Entry Requirements</h3>
                <ul className="space-y-3">
                  {prog.entryRequirements?.map((req, idx) => (
                    <li key={idx} className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                      <CheckCircle size={18} className="text-accent flex-shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'syllabus' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-primary">Semester Structure</h3>
                <p className="text-slate-500 text-xs">Note: Listed below are core modules of study in the initial semesters.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {prog.semesterStructure?.map((sem, idx) => (
                    <div key={idx} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-3">
                      <span className="inline-block px-2.5 py-1 bg-primary/10 rounded-lg text-primary text-[11px] font-bold uppercase tracking-wider">
                        {sem.semester}
                      </span>
                      <ul className="space-y-2 text-slate-600 text-xs font-semibold">
                        {sem.courses?.map((c, cIdx) => (
                          <li key={cIdx} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 bg-accent rounded-full"></span>
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h3 className="text-xl font-bold text-primary">Sample Courses/Modules</h3>
                <div className="flex flex-wrap gap-2">
                  {prog.sampleCourses?.map((mod, idx) => (
                    <span key={idx} className="px-3 py-1.5 bg-slate-100 rounded-lg text-slate-700 text-xs font-medium">
                      {mod}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'careers' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-primary flex items-center gap-2">
                  <Briefcase className="text-accent" size={24} /> Career Opportunities
                </h3>
                <p className="text-slate-500 text-xs">Graduates are equipped for diverse, high-demand positions, including:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {prog.careers?.map((c, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <CheckCircle size={16} className="text-accent" />
                      <span className="text-slate-700 text-sm font-semibold">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                  <Award className="text-accent" size={22} /> Professional Certifications
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  We integrate industry certifications into our courses, helping students prep for exams like:
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {prog.certifications?.map((cert, idx) => (
                    <span key={idx} className="px-3 py-1 bg-accent/15 text-accent-dark rounded-full text-xs font-extrabold uppercase tracking-wide">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                  <ShieldCheck className="text-accent" size={22} /> Internship Opportunities
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{prog.internship}</p>
              </div>
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-primary flex items-center gap-2">
                  <Building className="text-accent" size={24} /> Teaching Facilities
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {prog.facilities?.map((fac, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 text-sm font-semibold">
                      {fac}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-6 space-y-4">
                <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                  <HelpCircle className="text-accent" size={22} /> Frequently Asked Questions
                </h3>
                <div className="space-y-4 pt-2">
                  {prog.faqs?.map((faq, idx) => (
                    <div key={idx} className="space-y-1.5 border-b border-slate-50 pb-4 last:border-0">
                      <h4 className="font-bold text-primary text-sm">Q: {faq.question}</h4>
                      <p className="text-slate-500 text-xs leading-relaxed">A: {faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgrammeDetails;
