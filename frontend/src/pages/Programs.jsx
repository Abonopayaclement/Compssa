import React, { useState, useEffect } from 'react';
import { Clock, ArrowRight, Award, ShieldCheck, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import { publicContentService } from '../services/publicContentService';

const Programs = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await publicContentService.getPublicContent();
        setContent(data);
      } catch (err) {
        console.error('Error fetching programs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const fallbackPrograms = [
    {
      id: "btech-computer-science",
      title: "B.Tech Computer Science",
      duration: "4 Years",
      qualification: "Bachelor of Technology",
      shortDesc: "A premium four-year program focusing on advanced software engineering, computational algorithms, cloud solutions, and databases.",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
      published: true
    },
    {
      id: "hnd-computer-science",
      title: "HND Computer Science",
      duration: "3 Years",
      qualification: "Higher National Diploma",
      shortDesc: "A comprehensive three-year program focusing on computational theory, programming foundations, databases, and practical IT applications.",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
      published: true
    },
    {
      id: "diploma-hardware-networking",
      title: "Diploma in Hardware & Networking",
      duration: "2 Years",
      qualification: "Diploma",
      shortDesc: "A practical program specialized in computer hardware diagnostics, repair, network design, routing, and network administration.",
      image: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&q=80&w=600",
      published: true
    },
    {
      id: "diploma-information-technology",
      title: "Diploma in Information Technology",
      duration: "2 Years",
      qualification: "Diploma",
      shortDesc: "Focuses on computer hardware, software applications, systems administration, web tech, and database systems.",
      image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=600",
      published: true
    },
    {
      id: "artificial-intelligence",
      title: "Artificial Intelligence",
      duration: "4 Years",
      qualification: "Bachelor of Technology",
      shortDesc: "A cutting-edge program covering machine learning, deep learning, natural language processing, computer vision, and data science.",
      image: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&q=80&w=600",
      published: true
    }
  ];

  const programs = (content && content.programmes && content.programmes.length > 0) ? content.programmes : fallbackPrograms;

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-16 bg-slate-50/50">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Academic Programmes</h1>
        <p className="text-slate-500 text-base">
          Browse through our modern curricula designed to equip you with the practical skills required by leading tech firms.
        </p>
      </div>

      {/* Program Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {programs.map((prog) => (
          <Card
            key={prog.id}
            title={prog.title}
            subtitle={prog.qualification}
            hoverable={true}
            className="flex flex-col h-full bg-white overflow-hidden rounded-2xl border border-slate-100 hover:shadow-lg transition-all duration-300"
          >
            {prog.image && (
              <div className="w-full h-48 overflow-hidden relative -mt-6 mb-4">
                <img
                  src={prog.image}
                  alt={prog.title}
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 bg-primary/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-accent">
                  {prog.duration}
                </div>
              </div>
            )}
            
            <div className="flex-grow space-y-4">
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Clock size={16} className="text-accent" />
                <span className="font-medium">Duration: {prog.duration}</span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">{prog.shortDesc || prog.desc}</p>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">KsTU Admission Portal</span>
              <Link to={`/programmes/${prog.id}`}>
                <Button variant="outline" size="sm" className="gap-1.5 hover:bg-primary hover:text-white transition-colors duration-200">
                  Learn More <ArrowRight size={14} />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Curriculum Advisory section */}
      <section className="bg-white border border-slate-100 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto space-y-4 shadow-sm">
        <Award size={36} className="text-accent mx-auto" />
        <h3 className="text-xl font-bold text-primary">Industry-Aligned Curricula</h3>
        <p className="text-slate-500 text-sm leading-relaxed max-w-2xl mx-auto">
          Our curricula are regularly reviewed in collaboration with local tech industries, Ghana IT Board, and international partners to ensure students graduate with actual, relevant computing skill sets.
        </p>
      </section>
    </div>
  );
};

export default Programs;
