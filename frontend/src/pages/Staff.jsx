import React, { useState, useEffect } from 'react';
import { Mail, Briefcase, GraduationCap, MapPin, Search } from 'lucide-react';
import Card from '../components/Card';
import { publicContentService } from '../services/publicContentService';

const Staff = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await publicContentService.getPublicContent();
        setContent(data);
      } catch (err) {
        console.error('Error fetching staff list:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const defaultStaff = [
    {
      id: "staff-1",
      name: "Dr. Ebenezer Asante",
      category: "Head of Department",
      position: "Senior Lecturer & HOD",
      qualification: "PhD in Computer Science, MSc in Software Engineering",
      specialization: "Software Architecture, Machine Learning",
      email: "easante@kstu.edu.gh",
      office: "CS Department Block B, Room 102",
      photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300",
      published: true
    },
    {
      id: "staff-2",
      name: "Prof. Kingsley Owusu-Agyemang",
      category: "Professors",
      position: "Professor of Computing",
      qualification: "PhD in Network Security, MSc in Telecommunication",
      specialization: "Cryptography, Distributed Networks",
      email: "kowusu@kstu.edu.gh",
      office: "Academic Office Block C, Room 204",
      photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300",
      published: true
    },
    {
      id: "staff-3",
      name: "Dr. Sarah Boateng",
      category: "Senior Lecturers",
      position: "Senior Lecturer",
      qualification: "PhD in Information Technology, MSc in Computer Engineering",
      specialization: "Human-Computer Interaction, Cloud Systems",
      email: "sboateng@kstu.edu.gh",
      office: "CS Department Block B, Room 105",
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300",
      published: true
    },
    {
      id: "staff-4",
      name: "Mr. Joseph Kwame Mensah",
      category: "Lecturers",
      position: "Lecturer",
      qualification: "MSc in Network Security, BSc in Computer Science",
      specialization: "Computer Networks, Database Systems",
      email: "jmensah@kstu.edu.gh",
      office: "ICT Lab Complex, Room 3",
      photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300",
      published: true
    },
    {
      id: "staff-5",
      name: "Mrs. Abena Dufie",
      category: "Administrative Staff",
      position: "Department Secretary",
      qualification: "BBA in Secretaryship & Management",
      specialization: "Office Administration, Student Relations",
      email: "adufie@kstu.edu.gh",
      office: "Department Reception, Block B",
      photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300",
      published: true
    }
  ];

  const staff = content?.staff || defaultStaff;

  const categories = [
    'All',
    'Head of Department',
    'Professors',
    'Associate Professors',
    'Senior Lecturers',
    'Lecturers',
    'Assistant Lecturers',
    'Department Coordinators',
    'Administrative Staff'
  ];

  // Filtering logic
  const filteredStaff = staff.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.position.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || member.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-12 bg-slate-50/50">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Department Faculty & Staff</h1>
        <p className="text-slate-500 text-base">
          Meet our dedicated professors, lecturers, and administrators committed to academic and professional excellence.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
        {/* Category Selector */}
        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search staff directory..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Redesigned Staff Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredStaff.map((member) => (
          <div
            key={member.id}
            className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
          >
            <div className="space-y-6">
              {/* Profile Image & Name Header */}
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 md:h-20 md:w-20 rounded-full overflow-hidden border-2 border-accent/20 flex-shrink-0">
                  <img
                    src={member.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-accent/15 text-accent-dark tracking-wider mb-1">
                    {member.category}
                  </span>
                  <h3 className="font-bold text-primary text-base md:text-lg leading-snug">{member.name}</h3>
                  <p className="text-slate-400 text-xs font-semibold">{member.position}</p>
                </div>
              </div>

              {/* Staff Details Section */}
              <div className="space-y-3.5 text-xs text-slate-600 border-t border-slate-50 pt-4 font-semibold">
                <div className="flex items-start gap-2.5">
                  <GraduationCap size={16} className="text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase tracking-wider">Qualification</span>
                    <span className="text-slate-700">{member.qualification}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Briefcase size={16} className="text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase tracking-wider">Specialization</span>
                    <span className="text-slate-700">{member.specialization}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin size={16} className="text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase tracking-wider">Office</span>
                    <span className="text-slate-700">{member.office}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Footer */}
            <div className="flex items-center gap-2.5 pt-4 mt-6 border-t border-slate-100">
              <Mail size={16} className="text-accent flex-shrink-0" />
              <a href={`mailto:${member.email}`} className="text-accent-dark font-bold hover:underline text-xs">
                {member.email}
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredStaff.length === 0 && (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl bg-white">
          <p className="text-slate-400 text-sm">No faculty or staff members found matching your filters.</p>
        </div>
      )}

      {/* STUDENT LEADERSHIP SECTION */}
      <section className="border-t border-slate-200 pt-16 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-accent">Student Executives</span>
          <h2 className="text-3xl font-extrabold text-primary tracking-tight">COMPSSA Student Leadership</h2>
          <p className="text-slate-500 text-sm">
            Meet the elected student executives steering COMPSSA activities, academic support, and student welfare.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {(content?.leaders || [
            {
              id: "leader-1",
              name: "Emmanuel Kwaku Mensah",
              position: "President",
              level: "L-400",
              profile: "Emmanuel is a software enthusiast who aims to leverage digital tools to make departmental interactions seamless. He oversees all COMPSSA activities and operations.",
              photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=300"
            },
            {
              id: "leader-2",
              name: "Blessing Opare-Addo",
              position: "Vice President",
              level: "L-300",
              profile: "Blessing is passionate about women in technology and data science. She coordinates the academic committees and assists the President in executive decisions.",
              photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"
            },
            {
              id: "leader-3",
              name: "Prince Boamah",
              position: "General Secretary",
              level: "L-300",
              profile: "Prince handles all departmental records, meeting minutes, and official correspondence between students and the faculty.",
              photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300"
            },
            {
              id: "leader-4",
              name: "Anita Serwaa Prempeh",
              position: "Treasurer",
              level: "L-300",
              profile: "Anita manages the association's finances, budgets, and ensures transparency in all COMPSSA financial transactions.",
              photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300"
            },
            {
              id: "leader-5",
              name: "Isaac Boateng",
              position: "Organizer",
              level: "L-300",
              profile: "Isaac is in charge of organizing departmental events, hackathons, and sports activities. He ensures student engagement is high.",
              photo: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=300"
            },
            {
              id: "leader-6",
              name: "Kofi Agyei",
              position: "PRO",
              level: "L-200",
              profile: "Kofi is the voice of the association. He manages the noticeboards, social media channels, and public relations.",
              photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300"
            }
          ]).filter(l => l.published !== false).map((leader) => (
            <div
              key={leader.id}
              className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center text-center space-y-4"
            >
              <div className="relative h-24 w-24 rounded-full overflow-hidden border-4 border-accent/20">
                <img
                  src={leader.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'}
                  alt={leader.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-primary text-accent-light tracking-wide">
                  {leader.position}
                </span>
                <h3 className="font-bold text-primary text-base md:text-lg">{leader.name}</h3>
                <span className="text-slate-400 text-xs font-semibold block">{leader.level}</span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed italic">
                "{leader.profile}"
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Staff;
