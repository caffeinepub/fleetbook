import { Tier } from '../backend';
import { Check } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

interface TierCardProps {
  tier: Tier;
  onSelect: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export default function TierCard({ tier, onSelect, isLoading, disabled }: TierCardProps) {
  const formatPrice = (priceInCents: bigint) => {
    const price = Number(priceInCents) / 100;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const features = [
    `Up to ${tier.vehicleLimit} vehicles`,
    'Document compliance tracking',
    'Automated expiry alerts',
    'Centralized storage',
    'Real-time monitoring',
    tier.vehicleLimit >= 500n ? 'Priority support' : 'Standard support',
    tier.vehicleLimit >= 1000n ? 'Advanced analytics' : null,
    tier.vehicleLimit >= 5000n ? 'Dedicated account manager' : null,
  ].filter(Boolean) as string[];

  return (
    <Card className="flex h-full flex-col transition-all hover:shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">{tier.name}</CardTitle>
        <CardDescription>
          <span className="text-3xl font-bold text-foreground">{formatPrice(tier.priceInCents)}</span>
          <span className="text-muted-foreground">/month</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-success" />
              <span className="text-sm text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <button
          onClick={onSelect}
          disabled={disabled || isLoading}
          className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-all hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : 'Select Plan'}
        </button>
      </CardFooter>
    </Card>
  );
}
