'use client'

import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { HelpCircle, Shield, FileText, ChevronDown, DollarSign, RotateCcw, XCircle, Ticket, Clock, Archive } from 'lucide-react';
import { useState } from 'react';
import { SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_HOURS } from '../lib/config';

export default function Support() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const faqs = [
    {
      question: 'How do I create an account on SLbooking?',
      answer: 'Simply click on "Sign Up" at the top right corner of the homepage. Enter your email, create a password, and verify your email address. You\'ll be ready to start booking or posting listings immediately.'
    },
    {
      question: 'Is it free to post listings?',
      answer: 'Yes! Creating a basic listing is completely free. We offer premium plans starting at Rs 2,500/month for enhanced visibility and additional features like priority placement and analytics.'
    },
    {
      question: 'How do I make a booking?',
      answer: 'Browse our listings, select the one you like, check availability, and click "Book Now". Follow the payment instructions to secure your booking. You\'ll receive a confirmation email with all the details.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit/debit cards, online banking transfers, and popular mobile payment apps. All transactions are secured with 256-bit encryption.'
    },
    {
      question: 'Can I cancel or modify my booking?',
      answer: 'Yes, you can cancel or modify bookings according to the cancellation policy of each listing. Most hosts offer free cancellation up to 48 hours before the booking date.'
    },
    {
      question: 'How do I contact customer support?',
      answer: `You can reach us via email at ${SUPPORT_EMAIL}, call us at ${SUPPORT_PHONE}, or use the contact form in the footer. Our support team is available ${SUPPORT_HOURS}.`
    },
    {
      question: 'Are the listings verified?',
      answer: 'Yes! All listings undergo a verification process. We verify the host\'s identity and validate listing details to ensure authenticity and safety for all users.'
    },
    {
      question: 'What if I have a problem with my booking?',
      answer: 'Contact our support team immediately. We have a dedicated resolution team that works with both hosts and guests to resolve any issues quickly and fairly.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold text-foreground mb-3">Support Center</h1>
          <p className="text-muted-foreground text-lg">Everything you need to know about SLbooking</p>
          
          {/* Quick Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { icon: <HelpCircle className="h-5 w-5" />, label: 'FAQs', id: 'faqs' },
              { icon: <Shield className="h-5 w-5" />, label: 'Privacy Policy', id: 'privacy' },
              { icon: <FileText className="h-5 w-5" />, label: 'Terms of Service', id: 'terms' },
              { icon: <Clock className="h-5 w-5" />, label: 'Expiry Policy', id: 'expiry-policy' },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="flex items-center gap-3 p-4 bg-white rounded-xl border border-border hover:border-primary hover:shadow-md transition-all"
              >
                <div className="text-primary">{link.icon}</div>
                <span className="font-medium text-foreground">{link.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* FAQs Section */}
        <section id="faqs" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
          </div>
          <p className="text-muted-foreground mb-8">Find answers to common questions about SLbooking</p>
          
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-border overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                >
                  <span className="font-semibold text-foreground pr-4">{faq.question}</span>
                  <ChevronDown className={`h-5 w-5 text-primary flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Privacy Policy Section */}
        <section id="privacy" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Privacy Policy</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: March 20, 2026</p>
            
            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Information We Collect</h3>
              <p>At SLbooking, we collect information that you provide directly to us, including your name, email address, phone number, payment information, and any other details you choose to share when creating an account or making a booking.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. How We Use Your Information</h3>
              <p>We use the information we collect to provide, maintain, and improve our services, process transactions, send you technical notices and support messages, respond to your comments and questions, and provide customer service.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Information Sharing</h3>
              <p>We do not sell your personal information. We may share your information with service providers who perform services on our behalf, such as payment processing and data analysis. We may also share information when required by law or to protect our rights.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. Data Security</h3>
              <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. All payment information is encrypted using secure socket layer technology (SSL).</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. Your Rights</h3>
              <p>You have the right to access, update, or delete your personal information at any time. You can do this through your account settings or by contacting our support team at slbooking.lk@gmail.com.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">6. Cookies</h3>
              <p>We use cookies and similar tracking technologies to track activity on our platform and hold certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">7. Changes to Privacy Policy</h3>
              <p>We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.</p>
            </div>
          </div>
        </section>

        {/* Terms of Service Section */}
        <section id="terms" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Terms of Service</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: March 20, 2026</p>
            
            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Acceptance of Terms</h3>
              <p>By accessing and using SLbooking, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our platform.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. User Accounts</h3>
              <p>When you create an account with us, you must provide accurate, complete, and current information. You are responsible for safeguarding your password and for all activities that occur under your account.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Listings and Bookings</h3>
              <p>Hosts are responsible for the accuracy of their listings. Guests agree to pay the full amount for confirmed bookings. Both parties must adhere to the cancellation policy specified in each listing.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. Payment Terms</h3>
              <p>SLbooking acts as a payment intermediary. We charge a service fee on each transaction. Hosts will receive payment within 5-7 business days after the guest's check-in date.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. User Conduct</h3>
              <p>Users must not post false, inaccurate, misleading, or defamatory content. You may not use the platform for any illegal or unauthorized purpose. We reserve the right to suspend or terminate accounts that violate these terms.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">6. Intellectual Property</h3>
              <p>The platform and its original content, features, and functionality are owned by SLbooking and are protected by international copyright, trademark, and other intellectual property laws.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">7. Limitation of Liability</h3>
              <p>SLbooking shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the platform.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">8. Dispute Resolution</h3>
              <p>Any disputes arising from the use of SLbooking will be resolved through binding arbitration in accordance with Sri Lankan law. The courts of Colombo, Sri Lanka shall have exclusive jurisdiction.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">9. Contact Information</h3>
              <p>For any questions about these Terms of Service, please contact us at slbooking.lk@gmail.com or +94 74 233 0023.</p>
            </div>
          </div>
        </section>

        {/* Content Expiry Policy Section */}
        <section id="expiry-policy" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <Clock className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Content Expiry Policy</h2>
          </div>

          {/* Visual summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            {/* Ads card */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-red-200 bg-red-50 p-6">
              <div className="absolute top-0 right-0 w-28 h-28 opacity-[0.07]">
                <Clock className="w-full h-full text-red-600" />
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-red-100 rounded-xl">
                  <Clock className="h-5 w-5 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-red-800">Sponsored Ads</h3>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 bg-red-600 text-white text-xs font-bold rounded-full uppercase tracking-wide">Permanently Deleted</span>
              </div>
              <p className="text-sm text-red-700 leading-relaxed">
                When a sponsored ad reaches its expiry date, it is <strong>automatically and permanently removed</strong> from the platform. The ad will no longer appear in any feed or search result. Ad data cannot be recovered after deletion.
              </p>
            </div>

            {/* Listings card */}
            <div className="relative overflow-hidden rounded-2xl border-2 border-amber-200 bg-amber-50 p-6">
              <div className="absolute top-0 right-0 w-28 h-28 opacity-[0.07]">
                <Archive className="w-full h-full text-amber-600" />
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-amber-100 rounded-xl">
                  <Archive className="h-5 w-5 text-amber-600" />
                </div>
                <h3 className="text-lg font-bold text-amber-800">Listings (All 6 Types)</h3>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 bg-amber-500 text-white text-xs font-bold rounded-full uppercase tracking-wide">Archived</span>
                <span className="px-2.5 py-1 bg-green-600 text-white text-xs font-bold rounded-full uppercase tracking-wide">Renewable</span>
              </div>
              <p className="text-sm text-amber-700 leading-relaxed">
                When a listing (rental, business, land, vehicle, lifestyle service, or tutoring) reaches its expiry date, it is <strong>automatically archived</strong>. It disappears from public search and browse pages, but remains visible to you in your "Hosted by Me" dashboard so you can renew or delete it.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: June 14, 2026</p>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Sponsored Ads — Automatic Deletion on Expiry</h3>
              <p>
                Every sponsored advertisement on SLbooking is assigned an expiry date at the time of creation. When the clock reaches that date and time, the ad is <strong>automatically and permanently deleted</strong> from our servers. This applies regardless of the ad's current status. Advertisers are encouraged to keep track of their ad expiry dates and purchase a new campaign before the current one expires if continued visibility is required.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. Listings — Automatic Archiving on Expiry</h3>
              <p>
                All six listing categories — <strong>Rentals, Businesses, Lands, Vehicles, Lifestyle Services, and Tutoring</strong> — carry an expiry date. When a listing reaches its expiry:
              </p>
              <ul className="list-disc list-inside mt-3 space-y-1.5 ml-2">
                <li>Its status is changed to <span className="font-semibold text-gray-700">Archived</span>.</li>
                <li>It is immediately <strong>hidden from all public browse pages, search results, and feeds</strong>.</li>
                <li>It remains accessible to the host in the <span className="font-semibold text-gray-700">"Hosted by Me"</span> section, clearly labelled as <em>"Archived due to expiry"</em>.</li>
                <li>No other user can view, contact, or book the archived listing.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Expiry Reminder Emails</h3>
              <p>
                To help you plan ahead, SLbooking sends automated reminder emails to the listing host at <strong>72 hours, 48 hours, and 24 hours</strong> before the listing's expiry date. Make sure your account email address is up to date so you do not miss these reminders.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. How to Renew an Archived Listing</h3>
              <p>
                Hosts can renew an archived listing at any time by visiting <strong>Profile → Hosted by Me</strong> and clicking <span className="font-semibold text-amber-600">"Renew Listing"</span> on any archived card. Renewal restores the listing's active status and resets its expiry window according to the plan you select. Renewing a listing re-submits it for the same visibility it had when originally active.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. Data Retention for Archived Listings</h3>
              <p>
                Archived listings and all associated data (images, reviews, view counts) are retained on our servers for up to <strong>90 days</strong> after the archival date, giving hosts ample time to renew. After 90 days of inactivity in archived status, the listing may be permanently removed. Hosts who wish to delete an archived listing earlier can do so at any time from the "Hosted by Me" page.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">6. No Refunds for Expired Content</h3>
              <p>
                Listing fees and ad campaign fees are non-refundable once content has been published and has run its active period. If your content expired before you intended due to a platform error, please contact our support team within <strong>7 days</strong> and we will review your case.
              </p>
            </div>
          </div>
        </section>

        {/* Payment Policy Section */}
        <section id="payment-policy" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <DollarSign className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Payment Policy</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: April 1, 2026</p>
            
            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Accepted Payment Methods</h3>
              <p>SLbooking accepts bank transfers, credit cards, debit cards, and mobile payment apps. All payments must be made in Sri Lankan Rupees (LKR). Bank transfer details are provided during checkout.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. Payment Verification</h3>
              <p>For bank transfer payments, users must upload a clear photo or PDF of their payment receipt. Our admin team will manually verify all receipts within 48 hours. You will receive email confirmation once verified.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Service Fees</h3>
              <p>SLbooking charges a service fee on all transactions. For bookings, we charge 5% to guests and 3% to hosts. Ad posting fees vary based on duration and media type (image or video).</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. Payment Security</h3>
              <p>All payment information is encrypted using 256-bit SSL encryption. We do not store complete credit card information on our servers. Your financial data is handled by PCI-compliant payment processors.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. Failed Payments</h3>
              <p>If a payment fails, you will be notified immediately via email. You will have 24 hours to complete the payment. Failure to pay may result in automatic cancellation of your booking or ad posting.</p>
            </div>
          </div>
        </section>

        {/* Refund Policy Section */}
        <section id="refund-policy" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <RotateCcw className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Refund Policy</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: April 1, 2026</p>
            
            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Booking Refunds</h3>
              <p>Refunds for bookings depend on the cancellation policy set by the host. Standard policy: 100% refund if cancelled 7+ days before check-in, 50% if cancelled 3-7 days before, no refund if cancelled within 3 days of check-in.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. Ad Posting Refunds</h3>
              <p>Ad posting fees are non-refundable once your ad is approved and published. If your ad is rejected due to policy violations, you may receive a 50% refund within 14 business days.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Processing Time</h3>
              <p>Approved refunds will be processed within 7-14 business days. Bank transfers may take an additional 3-5 business days to reflect in your account depending on your bank.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. Dispute Resolution</h3>
              <p>If you believe you are entitled to a refund that was not granted, you may file a dispute with our support team within 30 days of the transaction. Provide all relevant documentation for review.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. Service Fee Refunds</h3>
              <p>SLbooking service fees are generally non-refundable. However, in cases where we determine the issue was caused by a platform error, we may issue a full or partial refund of service fees.</p>
            </div>
          </div>
        </section>

        {/* Cancellation Policy Section */}
        <section id="cancellation-policy" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <XCircle className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Cancellation Policy</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: April 1, 2026</p>
            
            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Guest Cancellation</h3>
              <p>Guests can cancel bookings through their account dashboard. The refund amount depends on the host's cancellation policy and how far in advance the cancellation is made. Cancellation must be done at least 24 hours before check-in for any refund eligibility.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. Host Cancellation</h3>
              <p>Hosts who cancel confirmed bookings without valid reasons may face penalties including account suspension. Guests affected by host cancellations receive full refunds plus a 10% credit for future bookings.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Flexible Cancellation Policy</h3>
              <p>Full refund if cancelled 24+ hours before check-in. No refund for cancellations made within 24 hours of check-in. Service fees are non-refundable in all cases.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. Moderate Cancellation Policy</h3>
              <p>Full refund if cancelled 5+ days before check-in. 50% refund if cancelled 2-5 days before. No refund for cancellations made within 48 hours of check-in.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. Strict Cancellation Policy</h3>
              <p>Full refund if cancelled 14+ days before check-in. 50% refund if cancelled 7-14 days before. No refund for cancellations made within 7 days of check-in.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">6. Force Majeure</h3>
              <p>In cases of natural disasters, government travel restrictions, or other force majeure events, special cancellation terms may apply. Contact support for assistance.</p>
            </div>
          </div>
        </section>

        {/* Ticket Policy Section */}
        <section id="ticket-policy" className="scroll-mt-24">
          <div className="flex items-center gap-3 mb-6">
            <Ticket className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">Ticket Policy</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-8 space-y-6 text-muted-foreground leading-relaxed">
            <p className="text-sm text-gray-400">Last Updated: April 1, 2026</p>
            
            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">1. Support Tickets</h3>
              <p>Users can submit support tickets for issues related to bookings, payments, account problems, or general inquiries. All tickets are reviewed and responded to within 24-48 hours during business days (Monday-Friday).</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">2. Priority Support</h3>
              <p>Premium users and hosts with active listings receive priority support with response times of 12-24 hours. Urgent issues marked as high priority are handled within 6-12 hours.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">3. Ticket Categories</h3>
              <p>Support tickets are categorized as: Payment Issues, Booking Problems, Account Access, Technical Support, Refund Requests, or General Inquiries. Select the appropriate category for faster resolution.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">4. Required Information</h3>
              <p>When submitting a ticket, please provide: transaction ID, booking reference number (if applicable), detailed description of the issue, screenshots if relevant, and preferred contact method.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">5. Escalation Process</h3>
              <p>If your issue is not resolved to your satisfaction, you may request escalation to a senior support agent. Escalated tickets are reviewed by management within 48 hours.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold text-foreground mb-3">6. Ticket Status Tracking</h3>
              <p>You can track the status of your tickets through your account dashboard. Status updates include: Submitted, Under Review, In Progress, Resolved, or Closed. Email notifications are sent for all status changes.</p>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}