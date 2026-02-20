import { Link } from '@tanstack/react-router';
import { FileText, Bell, Shield, Database, TrendingUp, Users } from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: FileText,
      title: 'Document Tracking',
      description: 'Track all vehicle documents in one centralized platform with easy access.',
    },
    {
      icon: Bell,
      title: 'Automated Alerts',
      description: 'Get notified before documents expire to maintain compliance effortlessly.',
    },
    {
      icon: Shield,
      title: 'Compliance Monitoring',
      description: 'Real-time compliance status for your entire fleet at a glance.',
    },
    {
      icon: Database,
      title: 'Centralized Storage',
      description: 'Secure cloud storage for all your fleet documentation and records.',
    },
    {
      icon: TrendingUp,
      title: 'Analytics Dashboard',
      description: 'Insights and reports to optimize your fleet management operations.',
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Enable your team to work together on fleet compliance seamlessly.',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Fleet Document Compliance Made Simple
              </h1>
              <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
                Fleetbook helps you manage vehicle documents, track compliance, and stay ahead of expiry dates.
                Never miss a renewal again.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/subscriptions"
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90"
                >
                  View Subscription Plans
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-8 py-4 text-base font-semibold text-foreground transition-all hover:bg-accent"
                >
                  Learn More
                </a>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <img
                src="/assets/generated/hero-banner.dim_1200x600.png"
                alt="Fleet Management"
                className="h-auto w-full max-w-2xl rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-background py-16 sm:py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything You Need for Fleet Compliance
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Powerful features designed for fleet managers who value efficiency and compliance.
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group relative rounded-2xl border border-border bg-card p-8 transition-all hover:shadow-lg"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-card-foreground">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 sm:py-24">
        <div className="container mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Ready to Simplify Your Fleet Management?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Choose a subscription plan that fits your fleet size and start managing compliance today.
          </p>
          <div className="mt-8">
            <Link
              to="/subscriptions"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90"
            >
              Get Started Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
