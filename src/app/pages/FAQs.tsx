'use client'

import { useState } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SUPPORT_EMAIL } from '../lib/config';
import { ChevronDown, ChevronUp, Search, HelpCircle } from 'lucide-react';

const faqCategories = [
  {
    category: 'Getting Started',
    faqs: [
      {
        q: 'What is SLbooking?',
        a: 'SLbooking is Sri Lanka\'s premier booking and marketplace platform. We connect people with rentals, lifestyle services, tutoring, businesses, lands, and vehicles all in one place.',
      },
      {
        q: 'Do I need an account to browse listings?',
        a: 'No! You can browse all listings without an account. However, to make bookings, send messages, or list your own property/service, you\'ll need to create a free account.',
      },
      {
        q: 'Is SLbooking available island-wide?',
        a: 'Yes, SLbooking covers all 25 districts of Sri Lanka, from Colombo to Jaffna, Kandy to Galle, and everywhere in between.',
      },
    ],
  },
  {
    category: 'Bookings & Payments',
    faqs: [
      {
        q: 'How do I make a booking?',
        a: 'Find the listing you want, click on it to view details, select your dates or session time, and click "Book Now." You\'ll be guided through the payment process securely.',
      },
      {
        q: 'What payment methods are accepted?',
        a: 'We accept all major credit/debit cards, bank transfers, and popular mobile payment options including Dialog Genie and FriMi.',
      },
      {
        q: 'Can I cancel a booking?',
        a: 'Yes, cancellation policies vary by listing. Each host sets their own policy (Flexible, Moderate, or Strict). The policy is shown on every listing page before you confirm your booking.',
      },
      {
        q: 'Is my payment secure?',
        a: 'Absolutely. All payments are processed through our secure, encrypted payment gateway. We never store your full card details.',
      },
    ],
  },
  {
    category: 'For Hosts & Sellers',
    faqs: [
      {
        q: 'How do I list my property or service?',
        a: 'Log in to your account, click on your profile and select "Manage Ads." Click "Create New Listing," fill in the details, upload photos, and publish. Your listing goes live within minutes.',
      },
      {
        q: 'Is there a fee to list on SLbooking?',
        a: 'Creating a listing is free. We charge a small service fee (5–10%) on successful bookings. For premium placement and featured listings, there are optional promotional packages.',
      },
      {
        q: 'How do I receive payments as a host?',
        a: 'Payments are transferred to your registered bank account within 24–48 hours after a successful booking check-in, minus the platform service fee.',
      },
    ],
  },
  {
    category: 'Services & Market',
    faqs: [
      {
        q: 'What is the difference between Services and Market?',
        a: 'Services covers bookable experiences — property rentals, lifestyle services (spas, salons, tailoring), and tutoring. Market covers listings for sale or long-term purposes — businesses, lands, and vehicles.',
      },
      {
        q: 'Are tutors verified?',
        a: 'Yes, all tutors on our platform are required to submit qualifications and undergo a verification process before their listing is approved.',
      },
      {
        q: 'Can I list my vehicle for rent?',
        a: 'Yes! You can list your bike, car, or SUV for daily/weekly rental. You set the price, availability, and any conditions. Insurance documentation may be required.',
      },
    ],
  },
  {
    category: 'Account & Safety',
    faqs: [
      {
        q: 'How do I reset my password?',
        a: 'Click "Forgot Password" on the Login page, enter your email address, and we\'ll send you a reset link within a few minutes.',
      },
      {
        q: 'What should I do if I have a problem with a booking?',
        a: 'Contact the host first through our in-app messaging. If the issue isn\'t resolved, open a dispute from your Payments page and our support team will assist within 24 hours.',
      },
      {
        q: 'How are reviews moderated?',
        a: 'Reviews can only be posted by verified guests who completed a booking. All reviews go through our moderation system to ensure authenticity and respectful content.',
      },
    ],
  },
];

export default function FAQs() {
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggle = (key: string) => {
    setOpenItem(openItem === key ? null : key);
  };

  const filteredCategories = faqCategories
    .map((cat) => ({
      ...cat,
      faqs: cat.faqs.filter(
        (faq) =>
          !searchQuery ||
          faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
          faq.a.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((cat) => cat.faqs.length > 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-white to-accent/10 py-14 px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/10 rounded-2xl mb-5">
            <HelpCircle className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">Frequently Asked Questions</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Find answers to common questions about SLbooking
          </p>
          {/* Search */}
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No results found for "{searchQuery}"</p>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredCategories.map((category) => (
              <div key={category.category}>
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-primary rounded-full inline-block" />
                  {category.category}
                </h2>
                <div className="space-y-3">
                  {category.faqs.map((faq, i) => {
                    const key = `${category.category}-${i}`;
                    const isOpen = openItem === key;
                    return (
                      <div
                        key={key}
                        className={`bg-white border rounded-xl overflow-hidden transition-all ${
                          isOpen ? 'border-primary/40 shadow-sm' : 'border-border'
                        }`}
                      >
                        <button
                          onClick={() => toggle(key)}
                          className="w-full flex items-center justify-between px-6 py-4 text-left"
                        >
                          <span className="font-semibold text-foreground pr-4">{faq.q}</span>
                          {isOpen ? (
                            <ChevronUp className="h-5 w-5 text-primary flex-shrink-0" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-6 pb-5 text-muted-foreground leading-relaxed border-t border-border/50 pt-4">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Contact CTA */}
        <div className="mt-14 bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-foreground mb-2">Still have questions?</h3>
          <p className="text-muted-foreground mb-5">
            Our support team is available 7 days a week to help you.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-accent transition-colors"
          >
            Contact Support
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
}
