import React, { useState, useEffect } from 'react';
import { Award, Star, Flame, Trophy, ExternalLink, Calendar, Users, Target, ArrowRight } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import { publicContentService } from '../services/publicContentService';

const Achievements = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await publicContentService.getPublicContent();
        setContent(data);
      } catch (err) {
        console.error('Error fetching achievements:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const defaultAchievements = [
    {
      id: "achievement-1",
      title: "1st Place at National Hackathon 2026",
      date: "2026-03-15",
      image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=600",
      summary: "KsTU Computer Science students outperformed 15 other universities to win the national programming trophy.",
      fullStory: "A team of three final-year BTech Computer Science students representing Kumasi Technical University won the national tech innovation hackathon. Their project, a smart agricultural water conservation system powered by IoT sensors and machine learning, was praised for its feasibility and relevance to local farmers. The team received a grand prize of GHS 20,000, internship opportunities, and incubation support from leading tech companies in Ghana.",
      eventDetails: "Ghana National Tertiary Programming Contest held at Accra Digital Centre.",
      peopleInvolved: "Emmanuel Kwaku Mensah, Blessing Opare-Addo, Bright Osei",
      outcome: "Grand Trophy, GHS 20,000 cash, and 3-month incubation project support.",
      related: "Tech Innovation Award, Department Incubation Launch",
      published: true
    },
    {
      id: "achievement-2",
      title: "Establishment of the State-of-the-Art AI Lab",
      date: "2026-02-10",
      image: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=600",
      summary: "The department partnered with international technology firms to open a modern GPU-powered AI laboratory.",
      fullStory: "In a bid to support the newly introduced Bachelor of Technology in Artificial Intelligence program, the department collaborated with international partners to build and resource a state-of-the-art AI Lab. Equipped with high-end NVIDIA GPU units, high-speed data servers, and smart boards, the lab will support deep learning model training, computer vision research, and undergraduate practicals.",
      eventDetails: "Official Commissioning by the Vice-Chancellor of KsTU.",
      peopleInvolved: "Dr. Ebenezer Asante, Faculty Board, External Donors",
      outcome: "Modern Research Lab operational for students and lecturers.",
      related: "Launch of BTech Artificial Intelligence",
      published: true
    }
  ];

  const achievements = content?.achievements || defaultAchievements;

  const handleReadMore = (ach) => {
    setSelectedAchievement(ach);
    setIsModalOpen(true);
  };

  if (loading) {
    return <Loading fullScreen message="Loading achievements..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-16 bg-slate-50/50">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Departmental Achievements</h1>
        <p className="text-slate-500 text-base">
          Celebrating student innovation, team hackathon victories, and excellence in professional software engineering.
        </p>
      </div>

      {/* Grid of accomplishments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {ach.image && (
                <div className="w-full h-48 overflow-hidden relative">
                  <img
                    src={ach.image}
                    alt={ach.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-primary/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-accent flex items-center gap-1">
                    <Trophy size={12} /> Winner
                  </div>
                </div>
              )}

              <div className="p-6 space-y-3">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">{ach.date}</span>
                <h3 className="text-lg font-bold text-primary leading-snug">{ach.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{ach.summary || ach.description}</p>
              </div>
            </div>

            <div className="p-6 pt-0 border-t border-slate-50 mt-4 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold">COMPSSA KsTU</span>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 font-bold"
                onClick={() => handleReadMore(ach)}
              >
                Read More <ArrowRight size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Spotlighting alumni */}
      <section className="space-y-8 border-t border-slate-200 pt-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-bold text-primary">Alumni Spotlights</h2>
          <p className="text-slate-500 text-sm">Where our computer science graduates work and innovate.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { name: 'Dr. Albert Asamoah', company: 'Google Cloud, USA', role: 'Staff Security Engineer' },
            { name: 'Bernice Yeboah', company: 'Safaricom, Kenya', role: 'Lead DevOps Specialist' },
            { name: 'Isaac K. Boadu', company: 'Hubtel Ghana', role: 'Senior Backend Developer' },
          ].map((alumnus, idx) => (
            <Card key={idx} title={alumnus.name} subtitle={alumnus.role} hoverable={false}>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 font-semibold border-t border-slate-50 pt-4">
                <span>Company: <span className="text-primary font-bold">{alumnus.company}</span></span>
                <ExternalLink size={14} className="text-slate-400" />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Detail Modal */}
      {selectedAchievement && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedAchievement.title}
          size="lg"
        >
          <div className="space-y-6">
            {selectedAchievement.image && (
              <div className="w-full max-h-80 rounded-2xl overflow-hidden bg-slate-100">
                <img
                  src={selectedAchievement.image}
                  alt={selectedAchievement.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-700">
                  <Calendar size={13} /> Date: {selectedAchievement.date}
                </span>
                {selectedAchievement.peopleInvolved && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 rounded-full text-xs font-semibold text-primary-light">
                    <Users size={13} /> {selectedAchievement.peopleInvolved}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-primary text-base">The Story</h4>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                  {selectedAchievement.fullStory || selectedAchievement.summary}
                </p>
              </div>

              {selectedAchievement.eventDetails && (
                <div className="border-t border-slate-100 pt-4">
                  <h4 className="font-bold text-primary text-xs uppercase tracking-wider">Event Details</h4>
                  <p className="text-slate-500 text-xs mt-1">{selectedAchievement.eventDetails}</p>
                </div>
              )}

              {selectedAchievement.outcome && (
                <div className="bg-accent/15 border border-accent/20 rounded-2xl p-4 flex gap-3">
                  <Target size={20} className="text-accent-dark flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-accent-dark text-xs uppercase tracking-wider">Outcome & Impact</h4>
                    <p className="text-slate-700 text-xs mt-1 font-semibold">{selectedAchievement.outcome}</p>
                  </div>
                </div>
              )}

              {selectedAchievement.related && (
                <div className="border-t border-slate-100 pt-4">
                  <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider">Related Achievements</h4>
                  <p className="text-slate-600 text-xs mt-1">{selectedAchievement.related}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Achievements;
