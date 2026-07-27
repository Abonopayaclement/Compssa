import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Mock inquiry sent! Thank you, ${formData.name}. We will get back to you shortly.`);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Contact COMPSSA</h1>
        <p className="text-slate-500 text-base">
          Have an inquiry, sponsorship proposal, or feedback? Get in touch with the department or association.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Contact Info */}
        <div className="space-y-8 bg-primary text-white rounded-3xl p-8 md:p-12 shadow-sm">
          <h2 className="text-2xl font-bold">Office Information</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            The COMPSSA student office is located on the main campus inside the Computer Science Building. Stop by during working hours to consult department officials or lecturers.
          </p>

          <div className="space-y-6 pt-4 text-sm font-semibold">
            <div className="flex items-start gap-4">
              <MapPin className="text-accent flex-shrink-0 mt-1" />
              <div>
                <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">Location</span>
                <span className="text-white">Computer Science Block, Main Campus, Kumasi Technical University, Ghana.</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Phone className="text-accent flex-shrink-0" />
              <div>
                <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">Call Us</span>
                <span className="text-white">+233 (0) 50 123 4567</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Mail className="text-accent flex-shrink-0" />
              <div>
                <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">Email Support</span>
                <span className="text-white">compssa@kstu.edu.gh</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Clock className="text-accent flex-shrink-0" />
              <div>
                <span className="text-slate-400 block font-semibold uppercase tracking-wider text-[10px]">Office Hours</span>
                <span className="text-white">Mon - Fri: 8:00 AM - 5:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white border border-slate-100 rounded-3xl p-8 md:p-12 shadow-sm space-y-6">
          <h2 className="text-2xl font-bold text-primary">Send an Inquiry</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter your name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="e.g., student@kstu.edu.gh"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Subject"
              placeholder="What are you writing about?"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
            <Input
              label="Message"
              type="textarea"
              placeholder="Write your details here..."
              required
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            />
            <Button type="submit" variant="primary" className="w-full gap-2">
              <Send size={16} /> Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
