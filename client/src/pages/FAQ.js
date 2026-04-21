import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiChevronDown, FiHelpCircle } from 'react-icons/fi';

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

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: 'How does EduMentor work?',
      answer: 'EduMentor connects students with expert teachers for personalized online learning. Simply browse our verified tutors, choose one that fits your needs, and book a session at a time that works for you. Sessions are conducted via high-quality video calls with screen sharing capabilities.'
    },
    {
      question: 'How do I book a session with a tutor?',
      answer: 'To book a session, first create an account and browse our list of verified tutors. Click on any tutor to view their profile, subjects, and availability. Select a time slot that works for you and confirm your booking. You will receive a confirmation email with session details.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers. All payments are processed securely through our encrypted payment system.'
    },
    {
      question: 'Can I cancel or reschedule a session?',
      answer: 'Yes, you can cancel or reschedule a session up to 24 hours before the scheduled time without any charges. Within 24 hours of the session, cancellations may incur a fee. Rescheduling is free if done at least 12 hours in advance.'
    },
    {
      question: 'How do video sessions work?',
      answer: 'Video sessions are conducted through our built-in video conferencing system. Simply click the "Join Session" link in your booking confirmation email or in your dashboard at the scheduled time. You\'ll need a working camera and microphone for the best experience.'
    },
    {
      question: 'Can I become a tutor on EduMentor?',
      answer: 'Absolutely! To become a tutor, register for a teacher account and complete your profile including your subjects, experience, hourly rate, and availability. Our team will verify your credentials within 2-3 business days.'
    },
    {
      question: 'What if I\'m not satisfied with a session?',
      answer: 'Your satisfaction is important to us. If you\'re not satisfied with a session, please contact our support team within 48 hours. We\'ll review your feedback and may offer a partial or full refund on a case-by-case basis.'
    },
    {
      question: 'Is my personal information secure?',
      answer: 'Yes, we take data security seriously. All personal information is encrypted and stored securely. We never share your data with third parties without your consent. For more details, please read our Privacy Policy.'
    }
  ];

  return (
    <div className="min-h-screen bg-dark-surface">
      <SimpleNav />
      <div className="container mx-auto px-6 pt-28 pb-16">
        <Link to="/" className="inline-flex items-center gap-2 text-dark-textMuted hover:text-dark-text mb-8 transition-colors">
          <FiArrowLeft size={18} />
          <span>Back to Home</span>
        </Link>

        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-primary-900/30 flex items-center justify-center mx-auto mb-6">
              <FiHelpCircle className="text-primary-400" size={32} />
            </div>
            <h1 className="font-display text-heading-1 text-dark-text mb-4">Frequently Asked Questions</h1>
            <p className="text-dark-textMuted text-lg">
              Find answers to the most common questions about EduMentor
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="card overflow-hidden">
                <button 
                  onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between p-6 text-left"
                >
                  <span className="font-semibold text-dark-text pr-4">{faq.question}</span>
                  <FiChevronDown 
                    className={`flex-shrink-0 text-dark-textMuted transition-transform ${openIndex === idx ? 'rotate-180' : ''}`} 
                    size={20} 
                  />
                </button>
                {openIndex === idx && (
                  <div className="px-6 pb-6">
                    <p className="text-dark-textMuted leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="card p-8 mt-12 text-center">
            <h3 className="font-display text-heading-3 text-dark-text mb-2">Still have questions?</h3>
            <p className="text-dark-textMuted mb-6">Can't find the answer you're looking for?</p>
            <Link 
              to="/contact" 
              className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;