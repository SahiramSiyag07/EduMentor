import React from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiSend, FiMessageCircle, FiArrowLeft } from 'react-icons/fi';

const Contact = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Thank you for contacting us! We will get back to you soon.');
  };

const SimpleNav = () => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-dark-surface/95 backdrop-blur-xl border-b border-dark-border">
    <div className="container mx-auto px-4 h-16 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">E</div>
        <span className="text-xl font-bold text-dark-text">EduMentor</span>
      </Link>
      <div className="flex items-center gap-4">
        <Link to="/login" className="text-dark-textMuted hover:text-dark-text">Login</Link>
        <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg">Sign Up</Link>
      </div>
    </div>
  </nav>
);

  return (
    <div className="min-h-screen bg-dark-surface">
      <SimpleNav />
      <div className="container mx-auto px-6 pt-28 pb-16">
        <Link to="/" className="inline-flex items-center gap-2 text-dark-textMuted hover:text-dark-text mb-8 transition-colors">
          <FiArrowLeft size={18} />
          <span>Back to Home</span>
        </Link>

        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="font-display text-heading-1 text-dark-text mb-4">Get in Touch</h1>
            <p className="text-dark-textMuted text-lg max-w-xl mx-auto">
              Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="card p-8">
              <h2 className="font-display text-heading-3 text-dark-text mb-6">Contact Information</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <FiMail className="text-primary-400" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-dark-text">Email</p>
                    <p className="text-dark-textMuted">support@edumentor.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <FiPhone className="text-primary-400" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-dark-text">Phone</p>
                    <p className="text-dark-textMuted">+1 (555) 123-4567</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <FiMapPin className="text-primary-400" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-dark-text">Office</p>
                    <p className="text-dark-textMuted">123 Learning Street<br />Education City, ED 12345</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <FiMessageCircle className="text-primary-400" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-dark-text">Live Chat</p>
                    <p className="text-dark-textMuted">Available 24/7 for instant support</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-8">
              <h2 className="font-display text-heading-3 text-dark-text mb-6">Send us a Message</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-small font-medium text-dark-text mb-2">Your Name</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-lg bg-dark-surface border border-dark-border text-dark-text focus:outline-none focus:border-primary-500"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-small font-medium text-dark-text mb-2">Email Address</label>
                  <input 
                    type="email" 
                    required
                    className="w-full px-4 py-3 rounded-lg bg-dark-surface border border-dark-border text-dark-text focus:outline-none focus:border-primary-500"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-small font-medium text-dark-text mb-2">Subject</label>
                  <select className="w-full px-4 py-3 rounded-lg bg-dark-surface border border-dark-border text-dark-text focus:outline-none focus:border-primary-500">
                    <option value="">Select a topic</option>
                    <option value="general">General Inquiry</option>
                    <option value="support">Technical Support</option>
                    <option value="billing">Billing Question</option>
                    <option value="partnership">Partnership</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-small font-medium text-dark-text mb-2">Message</label>
                  <textarea 
                    rows={4}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-dark-surface border border-dark-border text-dark-text focus:outline-none focus:border-primary-500 resize-none"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <FiSend size={18} />
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;