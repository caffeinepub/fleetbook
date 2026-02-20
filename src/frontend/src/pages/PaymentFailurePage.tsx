import { Link } from '@tanstack/react-router';
import { XCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function PaymentFailurePage() {
  return (
    <div className="bg-background py-16 sm:py-24">
      <div className="container mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="mb-8 inline-flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
          <XCircle className="h-10 w-10 text-destructive" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Payment Cancelled</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Your payment was not completed. No charges have been made to your account.
        </p>

        <Alert className="mx-auto mt-8">
          <AlertDescription>
            <div className="space-y-2 text-left">
              <p className="font-semibold">What happened?</p>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                <li>You may have cancelled the payment process</li>
                <li>The payment session may have expired</li>
                <li>There may have been an issue with your payment method</li>
              </ul>
            </div>
          </AlertDescription>
        </Alert>

        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            to="/subscriptions"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-8 py-4 text-base font-semibold text-foreground transition-all hover:bg-accent"
          >
            Return Home
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 rounded-lg border border-border bg-muted/30 p-6">
          <p className="text-sm text-muted-foreground">
            Need help? Contact our support team at{' '}
            <a href="mailto:support@fleetbook.com" className="font-medium text-primary hover:underline">
              support@fleetbook.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
