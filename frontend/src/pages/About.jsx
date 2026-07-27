import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Compass,
  Award,
  BookOpen,
  TrendingUp,
  Briefcase,
  Users,
  Building,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import Button from '../components/Button';
import { publicContentService } from '../services/publicContentService';

const About = () => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await publicContentService.getPublicContent();
        setContent(data);
      } catch (err) {
        console.error('Error fetching public content for About page:', err);
      }
    };
    fetchContent();
  }, []);

  const deptInfo = content?.departmentInfo || {
    history: "Established in 2004, the Computer Science Department at Kumasi Technical University (KsTU) has been at the forefront of technological education in Ghana. What started as a small department with a handful of computers has grown into a leading hub of computing excellence, equipping students with practical skills to solve real-world problems. Over the past two decades, we have continuously adapted our curricula to reflect industrial trends and global standards, training thousands of industry leaders who drive tech innovation globally.",
    vision: "To be a world-class center of excellence in computer science education, research, and innovation, producing graduates who are technically competent and ethically responsible.",
    mission: "To provide high-quality, hands-on tertiary education and training in computer science, software engineering, networks, and artificial intelligence, fostering research and industry collaboration to address national and global challenges."
  };

  return (
    <div className="space-y-24 pb-24 bg-slate-50/50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">About Our Department</h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Delivering high-quality practical education in computer science, networking, systems integration, and artificial intelligence.
          </p>
          <div className="pt-2">
            {/* The Discover More button correctly links to the Home page's department introduction section */}
            <Link to="/#department-introduction">
              <Button variant="secondary" size="md" className="gap-2">
                Discover More <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Overview & History */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-extrabold uppercase tracking-wider text-accent">Our Journey</span>
            <h2 className="text-3xl font-extrabold text-primary tracking-tight">Department Overview & History</h2>
            <p className="text-slate-600 text-sm leading-relaxed md:text-base">
              The Department of Computer Science at Kumasi Technical University was established in 2004 to spearhead information and communication technology training in the Ashanti Region and beyond.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              {deptInfo.history}
            </p>
          </div>
          <div>
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=600"
              alt="Students in ICT Laboratory"
              className="rounded-3xl object-cover shadow-xl w-full h-80 md:h-96"
            />
          </div>
        </div>
      </section>

      {/* Vision, Mission & Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-shadow duration-300">
            <div className="p-3 bg-accent/15 rounded-xl w-fit text-accent">
              <Target size={24} className="text-accent-dark" />
            </div>
            <h3 className="text-xl font-bold text-primary">Our Mission</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {deptInfo.mission}
            </p>
          </div>

          <div className="bg-white border border-slate-100 p-8 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-shadow duration-300">
            <div className="p-3 bg-primary/10 rounded-xl w-fit text-primary">
              <Compass size={24} className="text-primary-light" />
            </div>
            <h3 className="text-xl font-bold text-primary">Our Vision</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {deptInfo.vision}
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-primary text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.25),transparent)]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-accent">What Drives Us</span>
            <h2 className="text-3xl font-bold tracking-tight">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-accent text-lg">Innovation</h3>
              <p className="text-slate-300 text-xs leading-relaxed">
                We push boundaries, embrace modern technological frameworks, and think creatively to build software systems that address local issues.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-accent text-lg">Integrity</h3>
              <p className="text-slate-300 text-xs leading-relaxed">
                We adhere to strict academic honesty, professional computing standards, and transparent, ethical codes of conduct.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
              <h3 className="font-bold text-accent text-lg">Collaboration</h3>
              <p className="text-slate-300 text-xs leading-relaxed">
                We foster cooperative networks, team development, student peer tutoring, and robust industry internships to achieve synergy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Study Here & Academic Excellence */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="lg:order-2 space-y-6">
            <span className="text-xs font-extrabold uppercase tracking-wider text-accent">Academic Excellence</span>
            <h2 className="text-3xl font-extrabold text-primary tracking-tight">Why Study Here?</h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              KsTU's Computer Science Department has been recognized for its focus on hands-on practice. We don't just teach code; we teach software engineering principles, system analysis, network topology setup, and advanced artificial intelligence algorithms.
            </p>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="mt-1 p-1 bg-accent/25 rounded-lg h-7 w-7 flex items-center justify-center flex-shrink-0 text-accent-dark">
                  <Cpu size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-primary text-sm">GPU Computing & Modern Labs</h4>
                  <p className="text-slate-500 text-xs mt-1">Our labs are fitted with modern systems capable of model training, cloud computation, and hardware virtualization.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="mt-1 p-1 bg-accent/25 rounded-lg h-7 w-7 flex items-center justify-center flex-shrink-0 text-accent-dark">
                  <BookOpen size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-primary text-sm">Cisco Network Academy Integration</h4>
                  <p className="text-slate-500 text-xs mt-1">Students pursuing hardware and networking get direct exposure to Cisco curricula and certifications inside our dedicated CCNA lab.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:order-1">
            <img
              src="https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=600"
              alt="Academic Excellence"
              className="rounded-3xl object-cover shadow-xl w-full h-80 md:h-96"
            />
          </div>
        </div>
      </section>

      {/* Career Opportunities, Industry Partnerships & Student Experience */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-primary w-fit">
            <Briefcase size={22} className="text-accent" />
          </div>
          <h3 className="font-bold text-primary text-lg">Career Opportunities</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            Our graduates are highly sought after by banks, software companies, telecommunication corporations, and government agencies. Key roles include Software Engineers, Cybersecurity Analysts, Data Scientists, and Network Architects.
          </p>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-primary w-fit">
            <Building size={22} className="text-accent" />
          </div>
          <h3 className="font-bold text-primary text-lg">Industry Partnerships</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            We collaborate with local and international tech firms (such as Ghana Telecom, Accra Digital Center, and various fintech startups) to align our training with industry demands, facilitating direct student placements.
          </p>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-primary w-fit">
            <Users size={22} className="text-accent" />
          </div>
          <h3 className="font-bold text-primary text-lg">Student Experience</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            Through the Computer Science Students' Association (COMPSSA), students participate in hackathons, programming bootcamps, industrial visits, tech seminars, and social gatherings, building networks for a lifetime.
          </p>
        </div>
      </section>
    </div>
  );
};

export default About;
