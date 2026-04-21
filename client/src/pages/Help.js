import React from 'react';
import { Link } from 'react-router-dom';
import { FiHelpCircle, FiBook, FiMessageCircle, FiMail, FiArrowLeft, FiChevronRight, FiSearch } from 'react-icons/fi';

const Help = () => {
  const categories = [
    { icon: FiBook, title: 'Getting Started', desc: 'Learn the basics of using EduMentor', link: '/help/getting-started' },
    { icon: FiMessageCircle, title: 'Account & Billing', desc: 'Manage your account and subscriptions', link: '/help/account' },
    { icon: FiHelpCircle, title: 'Technical Support', desc: 'Troubleshoot issues and get help', link: '/help/technical' },
    { icon: FiMail, title: 'Contact Us', desc: 'Still need help? Reach out to our team', link: '/contact' },
  ];

  const popularArticles = [
    'How to book a session with a tutor',
    'Setting up your profile',
    'Understanding pricing and payments',
    'How video sessions work',
    'Changing or canceling bookings',
  ];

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
            <h1 className="font-display text-heading-1 text-dark-text mb-4">Help Center</h1>
            <p className="text-dark-textMuted text-lg max-w-xl mx-auto mb-8">
              Find answers to common questions and learn how to get the most out of EduMentor
            </p>

            <div className="relative max-w-xl mx-auto">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-textMuted" size={20} />
              <input 
                type="text" 
                placeholder="Search for help..."
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-dark-card border border-dark-border text-dark-text focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {categories.map((cat, idx) => (
              <Link key={idx} to={cat.link} className="card p-6 hover:shadow-elevated transition-all group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-900/30 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-600 transition-colors">
                    <cat.icon className="text-primary-400 group-hover:text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-dark-text mb-1">{cat.title}</h3>
                    <p className="text-dark-textMuted text-sm">{cat.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="card p-8">
            <h2 className="font-display text-heading-3 text-dark-text mb-6">Popular Articles</h2>
            <div className="space-y-3">
              {popularArticles.map((article, idx) => (
                <Link 
                  key={idx} 
                  to="/help/article"
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-dark-border transition-colors group"
                >
                  <span className="text-dark-textMuted group-hover:text-dark-text">{article}</span>
                  <FiChevronRight className="text-dark-textMuted group-hover:text-dark-text" size={18} />
                </Link>
              ))}
            </div>
          </div>

          <div className="card p-8 mt-8 text-center bg-primary-900/20 border-primary-500/30">
            <h3 className="font-display text-heading-3 text-dark-text mb-2">Can't find what you're looking for?</h3>
            <p className="text-dark-textMuted mb-6">Our support team is here to help</p>
            <Link 
              to="/contact" 
              className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;