import { Calendar, Clock, Bell, Shield, Users, Smartphone } from 'lucide-react';

export function Features() {
  const features = [
    {
      icon: Calendar,
      title: 'Easy Scheduling',
      description: 'Book appointments and reservations with just a few clicks. Our intuitive interface makes scheduling a breeze.',
    },
    {
      icon: Clock,
      title: 'Real-Time Availability',
      description: 'See available time slots instantly and book immediately without waiting for confirmation.',
    },
    {
      icon: Bell,
      title: 'Smart Reminders',
      description: 'Never miss an appointment with automated reminders sent via email and SMS.',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your data is encrypted and protected with industry-standard security measures.',
    },
    {
      icon: Users,
      title: 'Multi-User Support',
      description: 'Manage bookings for your entire team or family with shared calendars and permissions.',
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Access your bookings on any device with our responsive design and mobile apps.',
    },
  ];

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 bg-secondary/50 rounded-full mb-4">
            <span className="text-secondary-foreground">Features</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Everything You Need to <span className="text-primary">Book Smart</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our platform provides all the tools you need for seamless booking experiences
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all group"
              >
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
