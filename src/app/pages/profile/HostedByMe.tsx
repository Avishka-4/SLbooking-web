import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { 
  MapPin, Settings, GraduationCap, Briefcase, TreePine, Car, 
  Edit, Trash2, Clock, Eye, Plus, X, Home as HomeIcon
} from 'lucide-react';

// Mock hosted listings data
const hostedListings = [
  {
    id: 'RENT-001',
    type: 'rental',
    title: 'Modern Apartment - Colombo 3',
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzM4MzY0NDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    location: 'Colombo 3, Sri Lanka',
    price: 'Rs 15,000/night',
    rating: 4.9,
    reviews: 128,
    views: 1523,
    expiresIn: '45 days',
    status: 'active',
  },
  {
    id: 'LIFE-002',
    type: 'lifestyle',
    title: 'Luxury Spa & Wellness Center',
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGElMjBtYXNzYWdlJTIwdGhlcmFweXxlbnwxfHx8fDE3NzM5NDYyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
    location: 'Kandy, Sri Lanka',
    price: 'Rs 8,500/session',
    rating: 5.0,
    reviews: 89,
    views: 892,
    expiresIn: '12 days',
    status: 'active',
  },
  {
    id: 'TUT-003',
    type: 'tutoring',
    title: 'A/L Biology & Chemistry Classes',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0dXRvcmluZyUyMGNsYXNzfGVufDF8fHx8MTczOTk0NjM1MXww&ixlib=rb-4.1.0&q=80&w=1080',
    location: 'Colombo 7, Sri Lanka',
    price: 'Rs 2,500/month',
    rating: 4.8,
    reviews: 156,
    views: 2341,
    expiresIn: '88 days',
    status: 'active',
  },
  {
    id: 'BUS-004',
    type: 'business',
    title: 'Profitable Restaurant & Bar',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwaW50ZXJpb3J8ZW58MXx8fHwxNzM5OTQ2MzUyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    location: 'Galle, Sri Lanka',
    price: 'Rs 12,500,000',
    rating: 4.7,
    reviews: 67,
    views: 534,
    expiresIn: '5 days',
    status: 'expiring',
  },
  {
    id: 'LAND-005',
    type: 'land',
    title: 'Prime Beachfront Land',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMGxhbmQlMjBwcm9wZXJ0eXxlbnwxfHx8fDE3Mzk5NDYzNTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
    location: 'Bentota, Sri Lanka',
    price: 'Rs 45,000,000',
    rating: 4.9,
    reviews: 23,
    views: 1876,
    expiresIn: '120 days',
    status: 'active',
  },
  {
    id: 'VEH-006',
    type: 'vehicle',
    title: 'Luxury SUV 2023 Model',
    image: 'https://images.unsplash.com/photo-1615908397724-6dc711db34a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBTVVZ8ZW58MXx8fHwxNzczOTQ2MjUyfDA&ixlib=rb-4.1.0&q=80&w=1080',
    location: 'Colombo, Sri Lanka',
    price: 'Rs 18,000/day',
    rating: 5.0,
    reviews: 91,
    views: 3421,
    expiresIn: '60 days',
    status: 'active',
  },
];

// Service type configuration
const serviceTypes = [
  { id: 'rental', label: 'Rentals', icon: <HomeIcon className="h-5 w-5" />, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-700' },
  { id: 'lifestyle', label: 'Lifestyle', icon: <Settings className="h-5 w-5" />, color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-50', textColor: 'text-purple-700' },
  { id: 'tutoring', label: 'Tutoring', icon: <GraduationCap className="h-5 w-5" />, color: 'from-green-500 to-green-600', bgColor: 'bg-green-50', textColor: 'text-green-700' },
  { id: 'business', label: 'Businesses', icon: <Briefcase className="h-5 w-5" />, color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-50', textColor: 'text-orange-700' },
  { id: 'land', label: 'Lands', icon: <TreePine className="h-5 w-5" />, color: 'from-teal-500 to-teal-600', bgColor: 'bg-teal-50', textColor: 'text-teal-700' },
  { id: 'vehicle', label: 'Vehicles', icon: <Car className="h-5 w-5" />, color: 'from-red-500 to-red-600', bgColor: 'bg-red-50', textColor: 'text-red-700' },
];

export default function HostedByMe() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [showAddPopup, setShowAddPopup] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) navigate('/login');
  }, [isLoggedIn, navigate]);

  const filteredListings = filter === 'all' ? hostedListings : hostedListings.filter((l) => l.type === filter);

  const getTypeConfig = (type: string) => {
    return serviceTypes.find((t) => t.id === type) || serviceTypes[0];
  };

  const handleAddService = (typeId: string) => {
    setShowAddPopup(false);
    // Navigate to create form based on type
    navigate(`/create-listing/${typeId}`);
  };

  const handleEditListing = (listing: any) => {
    // Navigate to edit page with listing data
    navigate(`/edit-listing/${listing.type}/${listing.id}`, { state: { listing } });
  };

  const handleDeleteListing = (id: string) => {
    if (confirm('Are you sure you want to delete this listing?')) {
      // In real app, delete from backend
      console.log('Deleting listing:', id);
      // Mock deletion - in real app would update state/refetch data
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="relative mb-10 overflow-hidden rounded-3xl p-8" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)' }}>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-white">
              <h1 className="text-4xl font-bold mb-2">Hosted by Me</h1>
              <p className="text-white/90 text-lg">Manage all your properties and services</p>
            </div>
            <button
              onClick={() => setShowAddPopup(true)}
              className="flex items-center gap-2 px-6 py-3 bg-white text-primary rounded-xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl hover:scale-105 font-bold"
            >
              <Plus className="h-5 w-5" />
              Add New Listing
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Listings', value: hostedListings.length, color: 'text-primary', icon: <HomeIcon className="h-5 w-5" /> },
            { label: 'Active', value: hostedListings.filter((l) => l.status === 'active').length, color: 'text-green-600', icon: <Eye className="h-5 w-5" /> },
            { label: 'Expiring Soon', value: hostedListings.filter((l) => l.status === 'expiring').length, color: 'text-orange-600', icon: <Clock className="h-5 w-5" /> },
            { label: 'Total Views', value: hostedListings.reduce((sum, l) => sum + l.views, 0).toLocaleString(), color: 'text-blue-600', icon: <Eye className="h-5 w-5" /> },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <div className={`p-2 ${stat.color} bg-opacity-10 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setFilter('all')}
            className={`px-5 py-2.5 rounded-xl transition-all font-semibold text-sm ${
              filter === 'all' ? 'bg-primary text-white shadow-md' : 'bg-white text-foreground border border-border hover:border-primary'
            }`}
          >
            All ({hostedListings.length})
          </button>
          {serviceTypes.map((type) => {
            const count = hostedListings.filter((l) => l.type === type.id).length;
            return (
              <button
                key={type.id}
                onClick={() => setFilter(type.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all font-semibold text-sm ${
                  filter === type.id 
                    ? `bg-gradient-to-r ${type.color} text-white shadow-md` 
                    : 'bg-white text-foreground border border-border hover:border-primary'
                }`}
              >
                {type.icon}
                {type.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => {
            const typeConfig = getTypeConfig(listing.type);
            return (
              <div key={listing.id} className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all group">
                {/* Image */}
                <div className="relative">
                  <img src={listing.image} alt={listing.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className={`absolute top-3 left-3 px-3 py-1.5 ${typeConfig.bgColor} ${typeConfig.textColor} rounded-lg text-xs font-bold flex items-center gap-1 shadow-md backdrop-blur-sm`}>
                    {typeConfig.icon}
                    {typeConfig.label}
                  </div>
                  {listing.status === 'expiring' && (
                    <div className="absolute top-3 right-3 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-bold shadow-md animate-pulse">
                      <Clock className="h-3 w-3 inline mr-1" />
                      Expiring Soon
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-bold text-foreground text-lg mb-2 line-clamp-1">{listing.title}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                    <MapPin className="h-3.5 w-3.5" />
                    {listing.location}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mb-4 text-sm">
                    <span className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span className="font-semibold">{listing.rating}</span>
                      <span className="text-muted-foreground">({listing.reviews})</span>
                    </span>
                    <span className="text-muted-foreground">•</span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Eye className="h-3.5 w-3.5" />
                      {listing.views} views
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Price</p>
                      <p className="font-bold text-primary text-lg">{listing.price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Expires In
                      </p>
                      <p className={`font-bold text-sm ${listing.expiresIn.includes('5') || listing.expiresIn.includes('12') ? 'text-orange-600' : 'text-green-600'}`}>
                        {listing.expiresIn}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">Admin controlled</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditListing(listing)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-accent transition-colors text-sm font-semibold"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteListing(listing.id)}
                      className="px-4 py-2.5 border-2 border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredListings.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white border border-border rounded-2xl">
              <HomeIcon className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No listings found</p>
              <p className="text-sm text-muted-foreground/60 mt-2">Try changing the filter or add a new listing</p>
            </div>
          )}
        </div>
      </div>

      {/* Add New Listing Popup */}
      {showAddPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-primary to-accent p-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div className="text-white">
                  <h2 className="text-2xl font-bold mb-1">Add New Listing</h2>
                  <p className="text-white/90 text-sm">Choose a category to get started</p>
                </div>
                <button
                  onClick={() => setShowAddPopup(false)}
                  className="p-2 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                >
                  <X className="h-6 w-6 text-white" />
                </button>
              </div>
            </div>

            {/* Service Type Grid */}
            <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {serviceTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleAddService(type.id)}
                  className="group relative overflow-hidden rounded-2xl p-6 text-left transition-all hover:scale-105 hover:shadow-xl border-2 border-border hover:border-transparent"
                  style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)' }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${type.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                  <div className="relative">
                    <div className={`w-14 h-14 bg-gradient-to-br ${type.color} rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg group-hover:scale-110 transition-transform`}>
                      {type.icon}
                    </div>
                    <h3 className="font-bold text-foreground text-lg mb-1">{type.label}</h3>
                    <p className="text-sm text-muted-foreground">
                      {type.id === 'rental' && 'Holiday stays & properties'}
                      {type.id === 'lifestyle' && 'Spas, salons & services'}
                      {type.id === 'tutoring' && 'O/L, A/L & language classes'}
                      {type.id === 'business' && 'Restaurants, cafes & stores'}
                      {type.id === 'land' && 'Real estate & properties'}
                      {type.id === 'vehicle' && 'Cars, SUVs & bikes'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}