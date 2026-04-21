import React from 'react';
import { Link } from 'react-router-dom';
import { FiShield, FiArrowLeft } from 'react-icons/fi';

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

const PrivacyPolicy = () => {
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
            <div className="w-16 h-16 rounded-2xl bg-primary-900/30 flex items-center justify-center mx-auto mb-6">
              <FiShield className="text-primary-400" size={32} />
            </div>
            <h1 className="font-display text-heading-1 text-dark-text mb-4">Privacy Policy</h1>
            <p className="text-dark-textMuted">Last updated: January 2026</p>
          </div>

          <div className="card p-8 space-y-8">
            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">1. Introduction</h2>
              <p className="text-dark-textMuted leading-relaxed">
                At EduMentor, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform. Please read this privacy policy carefully.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">2. Information We Collect</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                We collect information that you provide directly to us, including:
              </p>
              <ul className="list-disc list-inside text-dark-textMuted space-y-2 ml-4">
                <li>Account information (name, email, phone number)</li>
                <li>Profile information (education, subjects, bio)</li>
                <li>Payment information (processed securely through third parties)</li>
                <li>Communication data (messages, feedback)</li>
                <li>Usage data and session recordings</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">3. How We Use Your Information</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside text-dark-textMuted space-y-2 ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Process transactions and send related information</li>
                <li>Send you technical notices, updates, and support messages</li>
                <li>Respond to your comments, questions, and provide customer service</li>
                <li>Communicate with you about products, services, and events</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">4. Information Sharing</h2>
              <p className="text-dark-textMuted leading-relaxed">
                We do not sell, trade, or otherwise transfer your personal information to outside parties. We may share information with service providers who assist us in operating our platform. All such third parties are prohibited from using your personal information except to provide these services.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">5. Data Security</h2>
              <p className="text-dark-textMuted leading-relaxed">
                We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">6. Your Rights</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                You have the right to:
              </p>
              <ul className="list-disc list-inside text-dark-textMuted space-y-2 ml-4">
                <li>Access the personal information we hold about you</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your personal information</li>
                <li>Object to processing of your personal information</li>
                <li>Request restriction of processing</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">7. Contact Us</h2>
              <p className="text-dark-textMuted leading-relaxed">
                If you have any questions about this Privacy Policy, please contact us at support@edumentor.com or through our Contact page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;