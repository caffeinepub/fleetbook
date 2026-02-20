import { useGetAllTiers, useGetActiveSubscription, useGetCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import TierCard from '../components/TierCard';
import CheckoutButton from '../components/CheckoutButton';
import ProfileSetup from '../components/ProfileSetup';
import PaymentSetup from '../components/PaymentSetup';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import LoginButton from '../components/LoginButton';

export default function SubscriptionsPage() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: tiers, isLoading: tiersLoading } = useGetAllTiers();
  const { data: activeSubscription, isLoading: subscriptionLoading } = useGetActiveSubscription();
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useGetCallerUserProfile();

  const showProfileSetup = isAuthenticated && !profileLoading && profileFetched && userProfile === null;

  return (
    <div className="bg-background py-12 sm:py-16">
      <PaymentSetup />
      <ProfileSetup open={showProfileSetup} />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Choose Your Subscription Plan
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Select the plan that matches your fleet size. All plans include full compliance features.
          </p>
        </div>

        {/* Authentication Alert */}
        {!isAuthenticated && (
          <Alert className="mx-auto mt-8 max-w-2xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>Please log in to subscribe to a plan.</span>
              <LoginButton />
            </AlertDescription>
          </Alert>
        )}

        {/* Active Subscription Alert */}
        {isAuthenticated && !subscriptionLoading && activeSubscription?.active && (
          <Alert className="mx-auto mt-8 max-w-2xl border-success/50 bg-success/10">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <AlertDescription>
              <span className="font-semibold">Active Subscription:</span> {activeSubscription.tierName}
            </AlertDescription>
          </Alert>
        )}

        {/* Tiers Grid */}
        {tiersLoading ? (
          <div className="mt-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {tiers?.map((tier) => (
              <div key={tier.name}>
                <TierCard
                  tier={tier}
                  onSelect={() => {}}
                  disabled={!isAuthenticated || !userProfile}
                />
                {isAuthenticated && userProfile && (
                  <div className="mt-4">
                    <CheckoutButton tier={tier} disabled={!isAuthenticated || !userProfile} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
