import React, { useState, useEffect } from 'react';
import { Camera, Heart, Eye, Calendar, User, Tag, Award } from 'lucide-react';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Loading from '../components/Loading';
import { publicContentService } from '../services/publicContentService';

const Gallery = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Track liked items in local storage
  const [likedItems, setLikedItems] = useState(() => {
    const saved = localStorage.getItem('compssa_liked_gallery');
    return saved ? JSON.parse(saved) : {};
  });

  const fetchContent = async () => {
    try {
      const data = await publicContentService.getPublicContent();
      setContent(data);
    } catch (err) {
      console.error('Error fetching gallery content:', err);
    } finally {
      setContent(prev => prev || { gallery: [] });
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const defaultGallery = [
    {
      id: "gallery-1",
      title: "COMPSSA Hackathon 2026",
      category: "Academic",
      image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800",
      likes: 42,
      description: "Students collaborating in real-time on coding solutions during the 24-hour COMPSSA Annual Hackathon held at ICT Lab A.",
      photographer: "Kofi Agyei (PRO)",
      date: "2026-04-12",
      event: "Annual Hackathon",
      published: true
    },
    {
      id: "gallery-2",
      title: "Hardware Networking Practicals",
      category: "Practical Labs",
      image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800",
      likes: 28,
      description: "Second-year Diploma students configuring Cisco routers and terminating network cables in the Cisco Networking Lab.",
      photographer: "Dr. Sarah Boateng",
      date: "2026-05-18",
      event: "Hardware Practicals Session",
      published: true
    },
    {
      id: "gallery-3",
      title: "Inaugural AI Seminar",
      category: "Seminars",
      image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800",
      likes: 35,
      description: "Guest lecturers discussing the impact of AI and Cyber Defense systems in West Africa, hosted in the KsTU Great Hall.",
      photographer: "Bright Studio",
      date: "2026-06-02",
      event: "Tech Seminar Series",
      published: true
    }
  ];

  const galleryItems = content?.gallery || defaultGallery;

  const handleLike = async (id, e) => {
    e.stopPropagation(); // Avoid triggering card details
    
    // Toggle like state
    const isLiked = likedItems[id];
    const updatedLikes = {
      ...likedItems,
      [id]: !isLiked
    };
    setLikedItems(updatedLikes);
    localStorage.setItem('compssa_liked_gallery', JSON.stringify(updatedLikes));

    try {
      // Optimistically update, but call API
      if (!isLiked) {
        const newLikes = await publicContentService.likeGalleryItem(id);
        // Refresh local count in UI by calling fetch or merging
        setContent(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            gallery: prev.gallery.map(item => item.id === id ? { ...item, likes: newLikes } : item)
          };
        });
      }
    } catch (err) {
      console.error('Failed to register like on server:', err);
    }
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  if (loading) {
    return <Loading fullScreen message="Loading gallery photos..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-12 bg-slate-50/50">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Department Gallery</h1>
        <p className="text-slate-500 text-base">
          Visual glimpses into the vibrant student activities, cutting-edge labs, and tech tournaments inside COMPSSA.
        </p>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {galleryItems.map((img) => {
          const isLiked = likedItems[img.id];
          return (
            <div
              key={img.id}
              className="group relative bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              {/* Photo Area */}
              <div className="aspect-video w-full overflow-hidden relative bg-slate-100">
                <img
                  src={img.image}
                  alt={img.title}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-primary/80 backdrop-blur-md text-accent px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider">
                  {img.category}
                </span>
              </div>

              {/* Photo Metadata */}
              <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-primary leading-snug">{img.title}</h3>
                  <p className="text-slate-500 text-xs font-semibold">{img.date}</p>
                </div>

                <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <button
                    onClick={(e) => handleLike(img.id, e)}
                    className={`flex items-center gap-1.5 font-bold transition-colors ${
                      isLiked ? 'text-rose-500' : 'hover:text-rose-500'
                    }`}
                  >
                    <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} className="transition-transform active:scale-125" />
                    <span>{img.likes || 0} Likes</span>
                  </button>
                  <button
                    onClick={() => handleViewDetails(img)}
                    className="flex items-center gap-1.5 hover:text-primary transition-colors font-bold"
                  >
                    <Eye size={16} /> View Details
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {galleryItems.length === 0 && (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl bg-white">
          <p className="text-slate-400 text-sm">No gallery photos uploaded yet.</p>
        </div>
      )}

      {/* Details Modal */}
      {selectedItem && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedItem.title}
          size="lg"
        >
          <div className="space-y-6">
            <div className="w-full max-h-96 rounded-2xl overflow-hidden relative bg-slate-100">
              <img
                src={selectedItem.image}
                alt={selectedItem.title}
                className="w-full h-full object-contain mx-auto"
              />
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent/15 text-accent-dark">
                  <Tag size={12} /> {selectedItem.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  <Calendar size={12} /> {selectedItem.date}
                </span>
                {selectedItem.event && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary-light">
                    <Award size={12} /> Event: {selectedItem.event}
                  </span>
                )}
                {selectedItem.photographer && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                    <User size={12} /> Photographer: {selectedItem.photographer}
                  </span>
                )}
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">{selectedItem.description}</p>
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

export default Gallery;
