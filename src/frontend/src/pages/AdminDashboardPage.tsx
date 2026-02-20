import { useState, useMemo } from 'react';
import { useIsCallerAdmin, useGetAllSubscriptionRequests, useGetAllTiers } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useAdminAuth } from '../hooks/useAdminAuth';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowUpDown, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SubscriptionRequest } from '../backend';

type SortField = 'date' | 'tier' | 'status' | 'name';
type SortDirection = 'asc' | 'desc';
type FilterStatus = 'all' | 'active' | 'inactive';

export default function AdminDashboardPage() {
  const { identity } = useInternetIdentity();
  const { isAdminAuthenticated } = useAdminAuth();
  const { data: isAdmin, isLoading: isAdminLoading } = useIsCallerAdmin();
  const { data: subscriptionRequests, isLoading: subscriptionsLoading } = useGetAllSubscriptionRequests();
  const { data: tiers } = useGetAllTiers();

  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  const isAuthenticated = !!identity;
  const hasAdminAccess = (isAuthenticated && isAdmin) || isAdminAuthenticated;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getTierDetails = (tierName: string) => {
    const tier = tiers?.find((t) => t.name === tierName);
    if (!tier) return null;
    return {
      vehicleLimit: Number(tier.vehicleLimit),
      priceInINR: (Number(tier.priceInCents) / 100).toFixed(2),
    };
  };

  const filteredAndSortedSubscriptions = useMemo(() => {
    if (!subscriptionRequests) return [];
    
    let filtered = [...subscriptionRequests];

    // Apply filter
    if (filterStatus === 'active') {
      filtered = filtered.filter((item) => item.subscription.active);
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter((item) => !item.subscription.active);
    }

    // Apply sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'date':
          comparison = Number(a.subscription.purchaseTime - b.subscription.purchaseTime);
          break;
        case 'tier':
          comparison = a.subscription.tierName.localeCompare(b.subscription.tierName);
          break;
        case 'status':
          comparison = (a.subscription.active ? 1 : 0) - (b.subscription.active ? 1 : 0);
          break;
        case 'name':
          comparison = a.userProfile.name.localeCompare(b.userProfile.name);
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [subscriptionRequests, sortField, sortDirection, filterStatus]);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Check if user has admin access via either method
  if (!hasAdminAccess) {
    // If using Internet Identity, check if still loading
    if (isAuthenticated && isAdminLoading) {
      return (
        <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <Card className="mx-auto max-w-md">
            <CardHeader>
              <CardTitle>Loading...</CardTitle>
              <CardDescription>Verifying admin access...</CardDescription>
            </CardHeader>
          </Card>
        </div>
      );
    }

    // Show access denied if authenticated but not admin, or not authenticated at all
    return (
      <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Card className="mx-auto max-w-md border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Shield className="h-5 w-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You do not have permission to access the admin dashboard. Please log in with admin credentials.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage and view all subscription requests</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Subscription Requests</CardTitle>
              <CardDescription>
                {filteredAndSortedSubscriptions.length} subscription
                {filteredAndSortedSubscriptions.length !== 1 ? 's' : ''} found
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as FilterStatus)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subscriptions</SelectItem>
                  <SelectItem value="active">Active Only</SelectItem>
                  <SelectItem value="inactive">Inactive Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {subscriptionsLoading ? (
            <div className="py-8 text-center text-muted-foreground">Loading subscriptions...</div>
          ) : filteredAndSortedSubscriptions.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No subscriptions found matching the current filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => handleSort('name')}
                      >
                        Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Company Name</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => handleSort('tier')}
                      >
                        Subscription Details
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => handleSort('status')}
                      >
                        Status
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                        onClick={() => handleSort('date')}
                      >
                        Purchase Date
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedSubscriptions.map((request, index) => {
                    const tierDetails = getTierDetails(request.subscription.tierName);
                    return (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {request.userProfile.name}
                        </TableCell>
                        <TableCell>
                          {request.userProfile.phone || '-'}
                        </TableCell>
                        <TableCell>
                          {request.userProfile.email || '-'}
                        </TableCell>
                        <TableCell>
                          {request.userProfile.city || '-'}
                        </TableCell>
                        <TableCell>
                          {request.userProfile.companyName || '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span className="font-medium">{request.subscription.tierName}</span>
                            {tierDetails && (
                              <span className="text-xs text-muted-foreground">
                                {tierDetails.vehicleLimit} vehicles • ₹{tierDetails.priceInINR}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={request.subscription.active ? 'default' : 'secondary'}>
                            {request.subscription.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(request.subscription.purchaseTime)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
