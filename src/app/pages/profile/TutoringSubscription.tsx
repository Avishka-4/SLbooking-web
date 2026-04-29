'use client'

import { useState, useEffect } from 'react';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, CreditCard, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';

interface Subscription {
  id: string;
  plan: '6months' | '1year';
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'pending';
  amount: number;
}

const plans = [
  {
    id: '6months',
    name: '6 Months Subscription',
    price: 600,
    duration: '6 months',
    features: [
      'Your tutoring listing stays visible for 6 months',
      'Appear in search results',
      'Receive booking inquiries',
      'Update listing anytime',
      'Customer reviews & ratings',
    ],
  },
  {
    id: '1year',
    name: '1 Year Subscription',
    price: 1000,
    duration: '12 months',
    features: [
      'Your tutoring listing stays visible for 1 year',
      'Priority placement in search',
      'Appear in search results',
      'Receive booking inquiries',
      'Update listing anytime',
      'Customer reviews & ratings',
      'Save LKR 200 compared to 6-month plan',
    ],
    popular: true,
  },
];

export default function TutoringSubscription() {
  const { user, isLoggedIn } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(() => {
    // Mock subscription - in real app this would come from backend
    const stored = localStorage.getItem('tutoring_subscription');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (!isLoggedIn) router.push('/login');
  }, [isLoggedIn, navigate]);

  const calculateDaysRemaining = () => {
    if (!subscription || subscription.status !== 'active') return 0;
    const end = new Date(subscription.endDate);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const handleSubscribe = (planId: '6months' | '1year') => {
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + (planId === '6months' ? 6 : 12));

    const newSubscription: Subscription = {
      id: `sub-${Date.now()}`,
      plan: planId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      status: 'pending',
      amount: plan.price,
    };

    setSubscription(newSubscription);
    localStorage.setItem('tutoring_subscription', JSON.stringify(newSubscription));
    
    // Navigate to payment page (in real app)
    toast.success('Proceeding to payment...');
    // navigate('/payment/tutoring-subscription', { state: { subscription: newSubscription } });
    
    // Simulate payment completion after 2 seconds
    setTimeout(() => {
      const activeSub = { ...newSubscription, status: 'active' as const };
      setSubscription(activeSub);
      localStorage.setItem('tutoring_subscription', JSON.stringify(activeSub));
      toast.success('Subscription activated successfully!');
    }, 2000);
  };

  const daysRemaining = calculateDaysRemaining();
  const isExpiringSoon = daysRemaining > 0 && daysRemaining <= 30;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Tutoring Subscription</h1>
          <p className="text-muted-foreground mt-2">
            Keep your tutoring services visible and receive student bookings
          </p>
        </div>

        {/* Current Subscription Status */}
        {subscription && subscription.status === 'active' && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    Active Subscription
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {subscription.plan === '6months' ? '6 Months' : '1 Year'} Plan
                  </CardDescription>
                </div>
                <Badge variant={isExpiringSoon ? 'destructive' : 'default'} className="text-sm">
                  {daysRemaining} days remaining
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Start Date</p>
                    <p className="text-sm font-semibold">
                      {new Date(subscription.startDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Expiry Date</p>
                    <p className="text-sm font-semibold">
                      {new Date(subscription.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Amount Paid</p>
                    <p className="text-sm font-semibold">LKR {subscription.amount}</p>
                  </div>
                </div>
              </div>

              {/* Countdown Progress Bar */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Subscription Progress</span>
                  <span className="text-xs font-semibold">
                    {Math.round((daysRemaining / (subscription.plan === '6months' ? 180 : 365)) * 100)}% remaining
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                    style={{
                      width: `${(daysRemaining / (subscription.plan === '6months' ? 180 : 365)) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {isExpiringSoon && (
                <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">
                    Your subscription is expiring soon. Renew now to keep your tutoring listing visible!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Subscription Plans */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative ${
                plan.popular ? 'border-primary shadow-lg' : 'border-border'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary hover:bg-primary px-4 py-1">
                    <Zap className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>Visibility for {plan.duration}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-foreground">LKR {plan.price}</span>
                  <span className="text-muted-foreground ml-2">/ {plan.duration}</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleSubscribe(plan.id as '6months' | '1year')}
                  disabled={subscription?.status === 'active'}
                  className="w-full bg-primary hover:bg-primary/90"
                  size="lg"
                >
                  {subscription?.status === 'active'
                    ? 'Already Subscribed'
                    : subscription?.status === 'pending'
                    ? 'Payment Pending...'
                    : 'Subscribe Now'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Important Information */}
        <Card>
          <CardHeader>
            <CardTitle>Important Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0 mt-2" />
              <p>
                <strong className="text-foreground">Automatic Visibility:</strong> Once subscribed and payment is verified by admin, your tutoring listing will automatically appear in search results.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0 mt-2" />
              <p>
                <strong className="text-foreground">Admin-Controlled Expiry:</strong> Expiry dates are managed by the system. You cannot manually extend your subscription.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0 mt-2" />
              <p>
                <strong className="text-foreground">No Automatic Renewal:</strong> Subscriptions do not renew automatically. You'll need to manually renew before expiry.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0 mt-2" />
              <p>
                <strong className="text-foreground">Payment Verification:</strong> All payments are manually verified by admin within 48 hours.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}
