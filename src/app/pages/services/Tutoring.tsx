'use client'

import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ListingCard } from '../../components/ListingCard';
import { TutoringFilter, TutoringFilters } from '../../components/TutoringFilter';
import { PostAdSection } from '../../components/PostAdSection';
import { ListingDetailModal } from '../../components/ListingDetailModal';
import { Search } from 'lucide-react';
import { useState } from 'react';

const allTutors = [
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Mathematics A/L Classes', 
    location: 'Colombo 6',
    district: 'Colombo',
    level: 'al', 
    subject: 'Mathematics', 
    medium: 'physical', 
    price: 'Rs 2,500/month', 
    rating: 4.9, 
    reviews: 156,
    mode: 'Physical',
    experience: '15 years',
    qualifications: ['BSc Mathematics (University of Colombo)', 'MEd Education', 'Over 500 students taught'],
    availability: ['Monday', 'Wednesday', 'Friday'],
    sessionDuration: '2 hours per session',
    description: 'Comprehensive A/L Mathematics classes with proven track record. Focus on past papers and exam techniques.',
    hostName: 'Dr. Suresh Kumar',
    hostPhone: '+94 77 555 1111',
    hostEmail: 'sureshtutor@example.com',
    hostRating: 4.9,
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Science O/L Tuition', 
    location: 'Kandy',
    district: 'Kandy',
    level: 'ol', 
    subject: 'Science', 
    medium: 'online', 
    price: 'Rs 1,800/month', 
    rating: 4.8, 
    reviews: 203,
    mode: 'Online',
    experience: '8 years',
    qualifications: ['BSc Science', 'Diploma in Education', 'Online teaching certified'],
    availability: ['Tuesday', 'Thursday', 'Saturday'],
    sessionDuration: '1.5 hours per session',
    description: 'Interactive online O/L Science classes using modern teaching methods and digital resources.',
    hostName: 'Ms. Nimesha Perera',
    hostPhone: '+94 76 222 3333',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Spoken English Classes', 
    location: 'Colombo 3',
    district: 'Colombo',
    level: 'professional', 
    subject: 'Spoken English', 
    medium: 'hybrid', 
    price: 'Rs 3,000/month', 
    rating: 5.0, 
    reviews: 187,
    mode: 'Hybrid (Physical & Online)',
    experience: '12 years',
    qualifications: ['BA English Literature', 'TESOL Certification', 'Cambridge CELTA'],
    availability: ['Monday', 'Tuesday', 'Thursday', 'Saturday'],
    sessionDuration: '1 hour per session',
    description: 'Professional spoken English training for all levels. Focus on conversational skills and pronunciation.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Biology A/L Tuition', 
    location: 'Negombo',
    district: 'Gampaha',
    level: 'al', 
    subject: 'Biology', 
    medium: 'physical', 
    price: 'Rs 2,800/month', 
    rating: 4.9, 
    reviews: 134,
    mode: 'Physical',
    experience: '10 years',
    qualifications: ['BSc Biology', 'MSc Biotechnology'],
    availability: ['Wednesday', 'Friday', 'Sunday'],
    sessionDuration: '2 hours per session',
    description: 'In-depth A/L Biology classes with practical demonstrations and laboratory concepts.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'English O/L Classes', 
    location: 'Galle',
    district: 'Galle',
    level: 'ol', 
    subject: 'English', 
    medium: 'online', 
    price: 'Rs 2,000/month', 
    rating: 4.7, 
    reviews: 142,
    mode: 'Online',
    experience: '6 years',
    qualifications: ['BA English', 'Diploma in Teaching'],
    availability: ['Monday', 'Wednesday', 'Friday'],
    sessionDuration: '1.5 hours per session',
    description: 'Comprehensive O/L English tuition covering grammar, essay writing, and comprehension.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Japanese Language Course', 
    location: 'Colombo 7',
    district: 'Colombo',
    level: 'professional', 
    subject: 'Japanese', 
    medium: 'hybrid', 
    price: 'Rs 3,500/month', 
    rating: 4.8, 
    reviews: 98,
    mode: 'Hybrid (Physical & Online)',
    experience: '5 years',
    qualifications: ['JLPT N1 Certified', 'Degree from Japanese University'],
    availability: ['Tuesday', 'Thursday', 'Saturday'],
    sessionDuration: '1.5 hours per session',
    description: 'Japanese language course for beginners to advanced. Cultural insights included.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'ICT O/L Classes', 
    location: 'Colombo 6',
    district: 'Colombo',
    level: 'ol', 
    subject: 'ICT', 
    medium: 'physical', 
    price: 'Rs 3,200/month', 
    rating: 4.9, 
    reviews: 167,
    mode: 'Physical',
    experience: '9 years',
    qualifications: ['BSc Computer Science', 'Industry Experience'],
    availability: ['Monday', 'Thursday', 'Saturday'],
    sessionDuration: '2 hours per session',
    description: 'Practical ICT O/L classes with hands-on computer lab sessions and project work.',
  },
  { 
    image: 'https://images.unsplash.com/photo-1758685733907-42e9651721f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdHVkZW50JTIwdHV0b3JpbmclMjBjbGFzc3Jvb218ZW58MXx8fHwxNzczOTQ2MjUwfDA&ixlib=rb-4.1.0&q=80&w=1080', 
    title: 'Commerce A/L Classes', 
    location: 'Colombo 3',
    district: 'Colombo',
    level: 'al', 
    subject: 'Commerce', 
    medium: 'online', 
    price: 'Rs 4,500/month', 
    rating: 5.0, 
    reviews: 221,
    mode: 'Online',
    experience: '20 years',
    qualifications: ['MBA', 'ACCA Qualified', 'Former university lecturer'],
    availability: ['Tuesday', 'Thursday', 'Sunday'],
    sessionDuration: '2 hours per session',
    description: 'Expert A/L Commerce tuition covering Accounting, Economics, and Business Studies with real-world examples.',
  },
];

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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((tutor, i) => (
                  <ListingCard 
                    key={i} 
                    {...tutor} 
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
