'use client'

import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ArrowLeft, Save, X, Image as ImageIcon, MapPin, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/apiClient';

// This would normally come from your backend/context
const getListingTypeInfo = (type: string) => {
  const types: Record<string, any> = {
    rental: {
      title: 'Edit Rental',
      fields: ['title', 'description', 'location', 'district', 'pricePerNight', 'bedrooms', 'bathrooms', 'amenities', 'images'],
    },
    lifestyle: {
      title: 'Edit Lifestyle Service',
      fields: ['title', 'description', 'location', 'district', 'pricePerSession', 'duration', 'serviceType', 'images'],
    },
    tutoring: {
      title: 'Edit Tutoring Service',
      fields: ['title', 'description', 'location', 'district', 'pricePerMonth', 'subjects', 'gradeLevel', 'experience', 'images'],
    },
    business: {
      title: 'Edit Business',
      fields: ['title', 'description', 'location', 'district', 'price', 'businessType', 'revenue', 'images'],
    },
    land: {
      title: 'Edit Land Property',
      fields: ['title', 'description', 'location', 'district', 'price', 'size', 'landType', 'images'],
    },
    vehicle: {
      title: 'Edit Vehicle',
      fields: ['title', 'description', 'location', 'district', 'pricePerDay', 'vehicleType', 'year', 'mileage', 'images'],
    },
  };
  return types[type] || types.rental;
};

export default function EditListing() {
  const params = useParams<{ type: string; id: string }>();
  const type = typeof params.type === 'string' ? params.type : '';
  const id = typeof params.id === 'string' ? params.id : '';
  const router = useRouter();

  const [listingData, setListingData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState<any>({
    title: '',
    description: '',
    location: '',
    district: '',
    price: '',
    images: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const typeInfo = getListingTypeInfo(type || 'rental');

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    let isActive = true;

    setIsLoading(true);
    api.get<any>(`/api/listings/${id}`)
      .then((data) => {
        if (!isActive) return;
        setListingData(data);

        const categoryData = data?.category_data ?? {};
        setFormData((prev: any) => ({
          ...prev,
          title: data?.title ?? '',
          description: data?.description ?? '',
          location: data?.address ?? data?.district ?? '',
          district: data?.district ?? '',
          price: data?.price ?? '',
          pricePerNight: data?.price ?? '',
          pricePerSession: data?.price ?? '',
          pricePerMonth: data?.price ?? '',
          pricePerDay: data?.price ?? '',
          bedrooms: categoryData.bedrooms ?? '',
          bathrooms: categoryData.bathrooms ?? '',
          amenities: categoryData.amenities ?? [],
          duration: categoryData.duration ?? '',
          serviceType: categoryData.service_type ?? categoryData.serviceType ?? '',
          subjects: categoryData.subject ?? categoryData.subjects ?? '',
          gradeLevel: categoryData.level ?? categoryData.gradeLevel ?? '',
          experience: categoryData.experience ?? '',
          businessType: categoryData.business_type ?? '',
          revenue: categoryData.annual_revenue ?? categoryData.revenue ?? '',
          size: categoryData.area_perches ?? categoryData.size ?? '',
          landType: categoryData.land_type ?? '',
          vehicleType: categoryData.vehicle_type ?? '',
          year: categoryData.year ?? '',
          mileage: categoryData.mileage_km ?? categoryData.mileage ?? '',
          images: data?.images ?? [],
        }));
      })
      .catch((err) => {
        console.error('[edit-listing] fetch failed', err);
        toast.error('Listing data not found');
        router.back();
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [id, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      toast.success('Listing updated successfully!');
      setIsSubmitting(false);
      router.push('/profile/hosted-by-me');
    }, 1500);
  };

  const districts = [
    'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
    'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
    'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
    'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
    'Moneragala', 'Ratnapura', 'Kegalle'
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white border border-border rounded-2xl p-8 shadow-sm text-muted-foreground">
            Loading listing details...
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!listingData) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-4 group"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            Back to listings
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{typeInfo.title}</h1>
              <p className="text-muted-foreground mt-1">Update your listing details</p>
            </div>
            <div className="text-sm text-muted-foreground bg-primary/10 px-3 py-1 rounded-full">
              ID: {id}
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Card */}
          <div className="bg-white border border-border rounded-2xl p-8 shadow-sm">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-primary" />
              Listing Details
            </h2>

            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                  placeholder="Enter listing title"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none"
                  placeholder="Describe your listing..."
                  required
                />
              </div>

              {/* Location & District */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Location *
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    placeholder="e.g., Colombo 3"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    District *
                  </label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all bg-white"
                    required
                  >
                    <option value="">Select District</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-primary" />
                  Price *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
                    Rs
                  </span>
                  <input
                    type="text"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    placeholder="15,000"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {type === 'rental' && 'Price per night'}
                  {type === 'lifestyle' && 'Price per session'}
                  {type === 'tutoring' && 'Price per month'}
                  {type === 'vehicle' && 'Price per day'}
                  {(type === 'business' || type === 'land') && 'Total price'}
                </p>
              </div>

              {/* Type-specific fields */}
              {type === 'rental' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Bedrooms
                    </label>
                    <input
                      type="number"
                      name="bedrooms"
                      value={formData.bedrooms || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                      placeholder="3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Bathrooms
                    </label>
                    <input
                      type="number"
                      name="bathrooms"
                      value={formData.bathrooms || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                      placeholder="2"
                    />
                  </div>
                </div>
              )}

              {type === 'tutoring' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Subjects
                    </label>
                    <input
                      type="text"
                      name="subjects"
                      value={formData.subjects || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                      placeholder="e.g., Biology, Chemistry"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Grade Level
                    </label>
                    <select
                      name="gradeLevel"
                      value={formData.gradeLevel || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all bg-white"
                    >
                      <option value="">Select Level</option>
                      <option value="ol">O/L</option>
                      <option value="al">A/L</option>
                      <option value="university">University</option>
                    </select>
                  </div>
                </div>
              )}

              {type === 'vehicle' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Vehicle Type
                    </label>
                    <select
                      name="vehicleType"
                      value={formData.vehicleType || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all bg-white"
                    >
                      <option value="">Select Type</option>
                      <option value="car">Car</option>
                      <option value="suv">SUV</option>
                      <option value="van">Van</option>
                      <option value="bike">Bike</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Year
                    </label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                      placeholder="2023"
                    />
                  </div>
                </div>
              )}

              {type === 'land' && (
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">
                    Size (in perches)
                  </label>
                  <input
                    type="text"
                    name="size"
                    value={formData.size || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    placeholder="15"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Current Image Preview */}
          {formData.image && (
            <div className="bg-white border border-border rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-foreground mb-4">Current Image</h2>
              <img
                src={formData.image}
                alt="Current listing"
                className="w-full max-w-md h-48 object-cover rounded-xl"
              />
              <p className="text-sm text-muted-foreground mt-2">
                To change the image, please delete and re-create the listing
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Save className="h-5 w-5" />
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-8 py-4 border-2 border-border text-foreground rounded-xl hover:bg-gray-50 transition-all font-bold"
            >
              <X className="h-5 w-5 inline mr-2" />
              Cancel
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}