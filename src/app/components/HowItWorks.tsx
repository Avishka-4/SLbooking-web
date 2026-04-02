import { Search, Calendar, CheckCircle } from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      icon: Search,
      number: '01',
      title: 'Find Your Service',
      description: 'Browse through available services or search for what you need. Filter by location, date, and preferences.',
    },
    {
      icon: Calendar,
      number: '02',
      title: 'Choose Your Time',
      description: 'Select from available time slots that work best for you. See real-time availability instantly.',
    },
    {
      icon: CheckCircle,
      number: '03',
      title: 'Confirm & Go',
      description: 'Complete your booking in seconds. Receive instant confirmation and reminders before your appointment.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 bg-secondary/50 rounded-full mb-4">
            <span className="text-secondary-foreground">How It Works</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Book in <span className="text-primary">3 Simple Steps</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Getting started with SLbooking is quick and easy
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connection Lines (hidden on mobile) */}
          <div className="hidden md:block absolute top-20 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-accent to-primary opacity-20"></div>

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={index} className="relative">
                <div className="bg-white rounded-xl p-8 border border-border hover:border-primary/50 hover:shadow-lg transition-all text-center">
                  {/* Step Number */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 mt-4">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>

                  {/* Content */}
                  <h3 className="mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <button className="px-8 py-4 bg-primary text-white rounded-lg hover:bg-accent transition-colors">
            Get Started Today
          </button>
        </div>
      </div>
    </section>
  );
}
