import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SimpleNav from '../components/layout/SimpleNav';
import { Footer } from '../components/common/Footer';
import { FiBook, FiUsers, FiVideo, FiAward, FiClock, FiArrowRight, FiStar, FiCheck } from 'react-icons/fi';

const Welcome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentFeature, setCurrentFeature] = useState(0);

  const features = [
    { icon: FiVideo, title: "Live Sessions", desc: "HD video calls with screen sharing" },
    { icon: FiBook, title: "Expert Tutors", desc: "Qualified educators across subjects" },
    { icon: FiClock, title: "Flexible Time", desc: "Book sessions that fit your schedule" },
    { icon: FiAward, title: "Verified Pros", desc: "All tutors are background-checked" },
  ];

  const stats = [
    { value: "10,000+", label: "Students" },
    { value: "500+", label: "Teachers" },
    { value: "50,000+", label: "Sessions" },
    { value: "4.9", label: "Rating" },
  ];

  const handleGetStarted = () => {
    if (!user) navigate('/register');
    else navigate('/dashboard/teachers');
  };

  return (
    <div className="min-h-screen bg-surface-light dark:bg-dark-surface">
      <SimpleNav />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden min-h-[80vh] bg-dark-surface">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary-600/30 text-primary-200 border border-primary-500/30 text-small font-medium mb-6">
              Trusted by 10,000+ learners worldwide
            </span>
            
            <h1 className="font-display text-display text-white mb-6 leading-tight">
              Learn with the best tutors, online
            </h1>
            
            <p className="text-body-lg text-gray-300 mb-10 max-w-xl mx-auto">
              Connect one-on-one with expert tutors for personalized learning. 
              Video sessions, flexible scheduling, and proven results.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={handleGetStarted} className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3.5 rounded-xl font-semibold transition-colors flex items-center justify-center">
                Get Started Free
                <FiArrowRight className="ml-2" />
              </button>
              <Link to="/teachers" className="bg-dark-card hover:bg-dark-border text-dark-text px-8 py-3.5 rounded-xl font-semibold transition-colors border border-dark-border">
                Browse Tutors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-surface-border bg-surface-subtle dark:bg-dark-card">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <p className="font-display text-heading-1 text-primary-700 dark:text-primary-300 mb-1">
                  {stat.value}
                </p>
                <p className="text-surface-textMuted dark:text-dark-textMuted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-heading-1 text-surface-text dark:text-dark-text mb-4">
              Why learners choose us
            </h2>
            <p className="text-surface-textMuted dark:text-dark-textMuted max-w-xl mx-auto">
              We make online learning simple, effective, and enjoyable
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="card p-6 text-center hover:shadow-elevated transition-shadow">
                <div className="w-14 h-14 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-semibold text-surface-text dark:text-dark-text mb-2">
                  {feature.title}
                </h3>
                <p className="text-small text-surface-textMuted dark:text-dark-textMuted">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-surface-subtle dark:bg-dark-card">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-heading-1 text-surface-text dark:text-dark-text mb-4">
              How it works
            </h2>
            <p className="text-surface-textMuted dark:text-dark-textMuted">
              Get started in three simple steps
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            {[
              { step: "01", title: "Find your tutor", desc: "Browse our verified tutors and read reviews from other students" },
              { step: "02", title: "Book a session", desc: "Choose a time that works for you and book instantly" },
              { step: "03", title: "Start learning", desc: "Join your video session and start achieving your goals" },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-6 pb-8 last:pb-0">
                <div className="flex-shrink-0">
                  <span className="font-display text-3xl text-primary-300">{item.step}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-surface-text dark:text-dark-text text-lg mb-2">
                    {item.title}
                  </h3>
                  <p className="text-surface-textMuted dark:text-dark-textMuted">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="card p-12 text-center max-w-2xl mx-auto bg-primary-700 dark:bg-primary-900 border-0">
            <h2 className="font-display text-heading-1 text-white mb-4">
              Ready to start learning?
            </h2>
            <p className="text-primary-100 mb-8 max-w-md mx-auto">
              Join thousands of students already achieving their goals with expert tutors.
            </p>
            <button onClick={handleGetStarted} className="btn bg-white text-primary-700 hover:bg-primary-50 px-8 py-3.5">
              Get Started Free
              <FiArrowRight className="ml-2 inline" />
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Welcome;