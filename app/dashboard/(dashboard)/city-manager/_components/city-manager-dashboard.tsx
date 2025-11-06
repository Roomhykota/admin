'use client';

import { useGetCityManagerDashboard } from '@/api/dashboard-query';
import { MonthlyRevenueGeneric } from '@/app/dashboard/_components/monthly-revenue-generic';
import { RecentTransactionsGeneric } from '@/app/dashboard/_components/recent-transactions-generic';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IndianRupee, Users, Building2, MapPin } from 'lucide-react';
import { CalendarDateRangePicker } from '@/components/date-range-picker';
import { Button } from '@/components/ui/button';

export default function CityManagerDashboard() {
  const { data, isLoading, error } = useGetCityManagerDashboard();

  if (isLoading) {
    return (
      <PageContainer scrollable>
        <div className="flex h-full items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-sm text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer scrollable>
        <div className="flex h-full items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-semibold text-destructive">Error loading dashboard</p>
            <p className="text-sm text-muted-foreground">Please try again later</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  const stats = data?.data?.stats || {};
  const recentTransactions = data?.data?.recentTransactions || [];
  const monthlyRevenue = data?.data?.monthlyRevenue || [];

  return (
    <PageContainer scrollable>
      <div className="space-y-2">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">City Manager Dashboard 👋</h2>
          <div className="hidden items-center space-x-2 md:hidden">
            <CalendarDateRangePicker />
            <Button>Download</Button>
          </div>
        </div>
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics" disabled>
              Analytics
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-primary/60">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
                  <Building2 className="h-8 w-8 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalProperties || 0}</div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground">Properties in your city</CardFooter>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
                  <Users className="h-8 w-8 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalTenants || 0}</div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground">Active tenants in city</CardFooter>
              </Card>

              {/* <Card className="bg-primary/60">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Month Earnings</CardTitle>
                  <IndianRupee className="h-8 w-8 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{stats.thisMonthEarnings?.toLocaleString() || 0}</div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground">Earnings this month</CardFooter>
              </Card> */}

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Seats</CardTitle>
                  <MapPin className="h-8 w-8 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalCapacity || 0}</div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground">Available seats in city</CardFooter>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Vacant Seats</CardTitle>
                  <MapPin className="h-8 w-8 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.vacantSeats || 0}</div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground">Available seats in city</CardFooter>
              </Card>
            </div>
            {/* <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
              <div className="col-span-4">
                <MonthlyRevenueGeneric data={monthlyRevenue} isLoading={isLoading} title="City Revenue" description="Revenue trends for your city" />
              </div>
              <Card className="col-span-4 md:col-span-3">
                <CardHeader>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>{recentTransactions.length} recent transactions</CardDescription>
                </CardHeader>
                <CardContent>
                  <RecentTransactionsGeneric transactions={recentTransactions} isLoading={isLoading} showProperty={true} />
                </CardContent>
              </Card>
            </div> */}
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
