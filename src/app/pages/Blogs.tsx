'use client'

import Link from 'next/link';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Calendar, Clock, User, ArrowRight, Tag } from 'lucide-react';

const blogs = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1761344788942-f03c87c19420?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTcmklMjBMYW5rYSUyMHRyYXZlbCUyMGN1bHR1cmUlMjBzY2VuaWN8ZW58MXx8fHwxNzczOTQ3MjYzfDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Top 10 Hidden Gems to Explore in Sri Lanka',
    excerpt: 'Discover the breathtaking places that most tourists miss. From ancient temples to pristine waterfalls, Sri Lanka has treasures waiting to be uncovered.',
    author: 'Nimali Fernando',
    date: 'March 15, 2026',
    readTime: '6 min read',
    category: 'Travel',
    tags: ['Travel', 'Adventure', 'Sri Lanka'],
    featured: true,
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1763030596047-4f709a9d4683?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTcmklMjBMYW5rYSUyMGJlYWNoJTIwc3Vuc2V0JTIwY29hc3RhbHxlbnwxfHx8fDE3NzM5NDcyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Best Beach Rentals Along the Southern Coast',
    excerpt: 'Planning a coastal getaway? We review the finest beachfront properties available on SLbooking, from Bentota to Mirissa.',
    author: 'Ruwan Silva',
    date: 'March 10, 2026',
    readTime: '5 min read',
    category: 'Rentals',
    tags: ['Rentals', 'Beach', 'Coastal'],
    featured: false,
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1769408150431-5f641e920a94?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTcmklMjBMYW5rYSUyMGZvb2QlMjBjdWlzaW5lJTIwdHJhZGl0aW9uYWx8ZW58MXx8fHwxNzczOTQ3MjY0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Sri Lankan Cuisine: A Food Lover\'s Guide',
    excerpt: 'From hoppers to kottu, explore the rich flavors of authentic Sri Lankan food. A guide to must-try dishes and where to find the best restaurants.',
    author: 'Sanduni Jayawardena',
    date: 'March 5, 2026',
    readTime: '8 min read',
    category: 'Lifestyle',
    tags: ['Food', 'Culture', 'Lifestyle'],
    featured: false,
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1607427733180-97d73ed27fe1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTcmklMjBMYW5rYSUyMHRlYSUyMHBsYW50YXRpb24lMjBoaWxsc3xlbnwxfHx8fDE3NzM5MTcxOTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Nuwara Eliya: The Little England of Sri Lanka',
    excerpt: 'A complete guide to visiting Sri Lanka\'s hill country — from scenic tea estates to cozy hill-top villas you can book right here on SLbooking.',
    author: 'Pradeep Kumara',
    date: 'Feb 28, 2026',
    readTime: '7 min read',
    category: 'Travel',
    tags: ['Travel', 'Hill Country', 'Tea'],
    featured: false,
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1720944518045-5e8087693f89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTcmklMjBMYW5rYSUyMHdlZGRpbmclMjBjZWxlYnJhdGlvbiUyMGNlcmVtb255fGVufDF8fHx8MTc3Mzk0NzI2NXww&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'Planning Your Dream Wedding in Sri Lanka',
    excerpt: 'Everything you need to know about booking the perfect wedding venue, from grand ballrooms in Colombo to romantic garden venues in Kandy.',
    author: 'Dilani Perera',
    date: 'Feb 20, 2026',
    readTime: '10 min read',
    category: 'Weddings',
    tags: ['Wedding', 'Venues', 'Events'],
    featured: false,
  },
  {
    id: 6,
    image: 'https://images.unsplash.com/flagged/photo-1558954157-aa76c0d246c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9wZXJ0eSUyMHJlYWwlMjBlc3RhdGUlMjBsaXN0aW5nJTIwZ3VpZGV8ZW58MXx8fHwxNzczOTQ3MjY2fDA&ixlib=rb-4.1.0&q=80&w=1080',
    title: 'How to List Your Property on SLbooking',
    excerpt: 'A step-by-step guide for landlords and business owners on how to create an effective listing, attract more guests, and maximize your earnings.',
    author: 'Chaminda Rathnayake',
    date: 'Feb 15, 2026',
    readTime: '4 min read',
    category: 'Guide',
    tags: ['Guide', 'Listing', 'Tips'],
    featured: false,
  },
];

const categories = ['All', 'Travel', 'Rentals', 'Lifestyle', 'Weddings', 'Guide'];

export default function Blogs() {
  const featured = blogs.find((b) => b.featured);
  const rest = blogs.filter((b) => !b.featured);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-primary/10 via-white to-accent/10 py-12 px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-3">SLbooking Blog</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Stories, tips, and inspiration to help you explore Sri Lanka like a local.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category Filter */}
        <div className="flex gap-3 mb-10 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`px-5 py-2 rounded-full whitespace-nowrap transition-colors ${
                cat === 'All'
                  ? 'bg-primary text-white'
                  : 'bg-white border border-border hover:bg-muted text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Post */}
        {featured && (
          <div className="mb-12 rounded-2xl overflow-hidden border border-border shadow-sm group cursor-pointer">
            <div className="grid md:grid-cols-2">
              <div className="aspect-[4/3] md:aspect-auto overflow-hidden">
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-8 flex flex-col justify-center bg-white">
                <span className="inline-flex items-center gap-1.5 text-sm text-primary mb-3">
                  <Tag className="h-3.5 w-3.5" />
                  {featured.category} · Featured
                </span>
                <h2 className="text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                  {featured.title}
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">{featured.excerpt}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {featured.author}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {featured.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {featured.readTime}
                  </span>
                </div>
                <button className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors self-start">
                  Read Article
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grid Posts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {rest.map((blog) => (
            <article
              key={blog.id}
              className="bg-white rounded-2xl overflow-hidden border border-border shadow-sm group cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="aspect-[16/9] overflow-hidden">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <span className="inline-flex items-center gap-1.5 text-xs text-primary mb-3">
                  <Tag className="h-3 w-3" />
                  {blog.category}
                </span>
                <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                  {blog.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{blog.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                  <span className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    {blog.author}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {blog.readTime}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <button className="px-8 py-3 border border-primary text-primary rounded-xl hover:bg-primary hover:text-white transition-colors">
            Load More Articles
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
