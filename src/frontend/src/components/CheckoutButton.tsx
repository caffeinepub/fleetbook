import { Tier } from '../backend';
import { useCreateCheckoutSession } from '../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CheckoutButtonProps {
  tier: Tier;
  disabled?: boolean;
}

export default function CheckoutButton({ tier, disabled }: CheckoutButtonProps) {
  const createCheckout = useCreateCheckoutSession();

  const handleCheckout = async () => {
    try {
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const session = await createCheckout.mutateAsync({
        items: [
          {
            productName: tier.name,
            productDescription: `Fleetbook subscription for ${tier.vehicleLimit} vehicles`,
            priceInCents: tier.priceInCents,
            currency: 'inr',
            quantity: 1n,
          },
        ],
        successUrl: `${baseUrl}/payment-success`,
        cancelUrl: `${baseUrl}/payment-failure`,
      });

      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }

      window.location.href = session.url;
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to create checkout session');
    }
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={disabled || createCheckout.isPending}
      className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
    >
      {createCheckout.isPending ? (
        <>
          <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        'Select Plan'
      )}
    </button>
  );
}
