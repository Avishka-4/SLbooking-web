'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { FeedListingCard } from '../../components/FeedListingCard';
import { TutoringFilter, TutoringFilters } from '../../components/TutoringFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allTutors: any[] = [];


export default function Tutoring() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TutoringFilters>({
    level: '',
    subject: '',
    medium: '',
  });
  const [selectedListing, setSelectedListing] = useState<typeof allTutors[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filtered = allTutors.filter((t) => {
    // Search filter
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.location.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // Level filter
    if (filters.level && t.level !== filters.level) {
      return false;
    }

    // Subject filter
    if (filters.subject && t.subject !== filters.subject) {
      return false;
    }

    // Medium filter
    if (filters.medium && t.medium !== filters.medium) {
      return false;
    }

    return true;
  });

  const handleViewDetails = (tutor: typeof allTutors[0]) => {
    setSelectedListing(tutor);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary/10 via-white to-accent/5 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-1">Tutoring Services</h1>
          <p className="text-muted-foreground">Find qualified tutors for O/L, A/L, and language courses</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search classes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Left Sidebar */}
          <div className="w-full md:w-72 flex-shrink-0 flex flex-col" style={{ minHeight: 'calc(100vh - 600px)' }}>
            <div className="flex-1">
              <div className="sticky top-32">
                <TutoringFilter onFilterChange={setFilters} />
              </div>
            </div>
            <div className="mt-auto pt-6">
              <PostAdSection />
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <p className="text-muted-foreground text-sm mb-5">{filtered.length} classes found</p>
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-white border border-border rounded-2xl">
                <p className="text-muted-foreground mb-3">No classes found.</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {filtered.map((tutor, i) => (
                  <FeedListingCard
                    key={i}
                    {...tutor}
                    theme="indigo"
                    onViewDetails={() => handleViewDetails(tutor)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      <ListingDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        listing={selectedListing}
        listingType="tutoring"
      />

      <Footer />
    </div>
  );
}
