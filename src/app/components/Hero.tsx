import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative bg-gradient-to-br from-primary/5 via-white to-accent/5 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-block px-4 py-2 bg-secondary/50 rounded-full">
                <span className="text-secondary-foreground">Welcome to SLbooking</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Book Anything,
                <br />
                <span className="text-primary">Anytime, Anywhere</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl">
                Simplify your booking experience with SLbooking. From appointments to reservations, 
                we make scheduling easy and efficient for everyone.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="px-8 py-4 bg-primary text-white rounded-lg hover:bg-accent transition-colors flex items-center justify-center gap-2 group">
                Start Booking Now
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 bg-white border-2 border-primary text-primary rounded-lg hover:bg-primary/5 transition-colors">
                Learn More
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              <div>
                <div className="text-3xl font-bold text-primary">10K+</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">50K+</div>
                <div className="text-sm text-muted-foreground">Bookings Made</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">99%</div>
                <div className="text-sm text-muted-foreground">Satisfaction</div>
              </div>
            </div>
          </div>

          {/* Right Content - Booking Card Demo */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-border">
              <h3 className="mb-6">Quick Book</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm">Service Type</label>
                  <div className="relative">
                    <select className="w-full px-4 py-3 bg-input-background rounded-lg border border-border appearance-none cursor-pointer">
                      <option>Select a service</option>
                      <option>Appointment</option>
                      <option>Restaurant</option>
                      <option>Hotel</option>
                      <option>Event</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Enter location"
                      className="w-full pl-11 pr-4 py-3 bg-input-background rounded-lg border border-border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 text-sm">Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <input
                        type="date"
                        className="w-full pl-11 pr-4 py-3 bg-input-background rounded-lg border border-border"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm">Time</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <input
                        type="time"
                        className="w-full pl-11 pr-4 py-3 bg-input-background rounded-lg border border-border"
                      />
                    </div>
                  </div>
                </div>

                <button className="w-full px-6 py-4 bg-primary text-white rounded-lg hover:bg-accent transition-colors mt-2">
                  Search Available Slots
                </button>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-accent/10 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
