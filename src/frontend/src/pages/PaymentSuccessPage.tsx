import { Link } from '@tanstack/react-router';
import { useGetActiveSubscription } from '../hooks/useQueries';
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function PaymentSuccessPage() {
  const { data: activeSubscription, isLoading } = useGetActiveSubscription();

  return (
    <div className="bg-background py-16 sm:py-24">
      <div className="container mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="mb-8 inline-flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="h-10 w-10 text-success" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Payment Successful!</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Thank you for subscribing to Fleetbook. Your payment has been processed successfully.
        </p>

        {isLoading ? (
          <div className="mt-8 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : activeSubscription ? (
          <Alert className="mx-auto mt-8 border-success/50 bg-success/10">
            <AlertDescription>
              <div className="space-y-2 text-left">
                <p>
                  <span className="font-semibold">Plan:</span> {activeSubscription.tierName}
                </p>
                <p>
                  <span className="font-semibold">Status:</span>{' '}
                  {activeSubscription.active ? 'Active' : 'Inactive'}
                </p>
                <p>
                  <span className="font-semibold">Purchased:</span>{' '}
                  {new Date(Number(activeSubscription.purchaseTime) / 1000000).toLocaleDateString()}
                </p>
              </div>
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90"
          >
            Go to Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/subscriptions"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-8 py-4 text-base font-semibold text-foreground transition-all hover:bg-accent"
          >
            View Subscriptions
          </Link>
        </div>
      </div>
    </div>
  );
}
