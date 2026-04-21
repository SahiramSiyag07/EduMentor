import React from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiArrowLeft } from 'react-icons/fi';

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

const Terms = () => {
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
              <FiFileText className="text-primary-400" size={32} />
            </div>
            <h1 className="font-display text-heading-1 text-dark-text mb-4">Terms of Service</h1>
            <p className="text-dark-textMuted">Last updated: January 2026</p>
          </div>

          <div className="card p-8 space-y-8">
            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">1. Acceptance of Terms</h2>
              <p className="text-dark-textMuted leading-relaxed">
                By accessing and using EduMentor, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our platform.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">2. Use License</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                Permission is granted to temporarily use EduMentor for personal, non-commercial use only. This is the grant of a license, not a transfer of title.
              </p>
              <p className="text-dark-textMuted leading-relaxed">
                You may not: copy or modify the software; use the software for any commercial purpose; attempt to decompile or reverse engineer any software contained on the platform.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">3. User Accounts</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                When you create an account, you must provide accurate and complete information. You are responsible for maintaining the confidentiality of your account and password.
              </p>
              <p className="text-dark-textMuted leading-relaxed">
                You agree to accept responsibility for all activities that occur under your account. We reserve the right to terminate accounts at our sole discretion.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">4. Tutor Services</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                Our platform connects students with independent tutors. We are not responsible for the quality of tutoring services provided by third-party tutors.
              </p>
              <p className="text-dark-textMuted leading-relaxed">
                Students and tutors agree to conduct themselves professionally. Any inappropriate behavior should be reported immediately to support@edumentor.com.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">5. Booking and Payments</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                All bookings are subject to availability. Payments are processed securely through our third-party payment providers.
              </p>
              <p className="text-dark-textMuted leading-relaxed">
                Refunds are available for cancellations made at least 24 hours before the scheduled session. Please refer to our cancellation policy for more details.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">6. Prohibited Uses</h2>
              <p className="text-dark-textMuted leading-relaxed mb-4">
                You may not use our platform to:
              </p>
              <ul className="list-disc list-inside text-dark-textMuted space-y-2 ml-4">
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe upon the rights of others</li>
                <li>Submit false or misleading information</li>
                <li>Distribute malware or other harmful content</li>
                <li>Engage in any activity that could harm the platform</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">7. Limitation of Liability</h2>
              <p className="text-dark-textMuted leading-relaxed">
                EduMentor shall not be liable for any indirect, incidental, special, consequential, or punitive damages. Your use of the platform is at your sole risk.
              </p>
            </section>

            <section>
              <h2 className="font-display text-heading-3 text-dark-text mb-4">8. Contact Information</h2>
              <p className="text-dark-textMuted leading-relaxed">
                If you have any questions about these Terms of Service, please contact us at support@edumentor.com or through our Contact page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;