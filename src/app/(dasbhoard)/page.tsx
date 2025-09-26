import {
    DollarSign,
    Package,
    TrendingUp,
    Users,
    RefreshCw,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Activity
} from 'lucide-react';
import { Suspense } from 'react';
import TopRestaurants from './_components/TopRestaurants';
import RecentOrders from './_components/RecentOrders';
import RevenueChart from './_components/RevenueChart';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

// Define the expected type for our stats data
interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    restaurantCount: number;
    avgOrderValue: number;
    revenueGrowth?: number;
    ordersGrowth?: number;
    activeRestaurantsToday?: number;
    peakHour?: string;
}

// Create an async function to fetch stats from our new API endpoint
async function getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/stats`, {
        cache: 'no-store',
        next: { revalidate: 300 }, // Revalidate every 5 minutes
    });

    if (!res.ok) {
        throw new Error('Failed to fetch dashboard stats');
    }

    return res.json();
}

// Stats Card Component for better reusability
function StatsCard({
    title,
    value,
    icon: Icon,
    description,
    trend,
    trendValue
}: {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
}) {
    return (
        <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-foreground">
                    {typeof value === 'number' && title.includes('Revenue')
                        ? `₹${value.toLocaleString()}`
                        : value.toLocaleString()}
                </div>
                <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                    {trend && trendValue && (
                        <Badge
                            variant={trend === 'up' ? 'default' : trend === 'down' ? 'destructive' : 'secondary'}
                            className="text-xs"
                        >
                            {trend === 'up' ? (
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                            ) : trend === 'down' ? (
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                            ) : (
                                <Activity className="h-3 w-3 mr-1" />
                            )}
                            {trendValue}
                        </Badge>
                    )}
                </div>
            </CardContent>
            {/* Subtle background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-muted/5 pointer-events-none" />
        </Card>
    );
}

// Loading Skeleton for Stats
function StatsCardSkeleton() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                <div className="h-4 w-4 bg-muted rounded animate-pulse" />
            </CardHeader>
            <CardContent>
                <div className="h-7 w-20 bg-muted rounded animate-pulse mb-2" />
                <div className="h-3 w-32 bg-muted rounded animate-pulse" />
            </CardContent>
        </Card>
    );
}

// Stats Section Component
async function StatsSection() {
    try {
        const stats = await getDashboardStats();

        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="Total Revenue"
                    value={stats.totalRevenue}
                    icon={DollarSign}
                    description="Across all orders"
                    trend={stats.revenueGrowth && stats.revenueGrowth > 0 ? 'up' : 'neutral'}
                    trendValue={stats.revenueGrowth ? `${stats.revenueGrowth.toFixed(1)}%` : undefined}
                />
                <StatsCard
                    title="Total Orders"
                    value={stats.totalOrders}
                    icon={Package}
                    description="Orders completed"
                    trend={stats.ordersGrowth && stats.ordersGrowth > 0 ? 'up' : 'neutral'}
                    trendValue={stats.ordersGrowth ? `${stats.ordersGrowth.toFixed(1)}%` : undefined}
                />
                <StatsCard
                    title="Active Restaurants"
                    value={stats.restaurantCount}
                    icon={Users}
                    description="Total restaurants"
                />
                <StatsCard
                    title="Avg. Order Value"
                    value={`₹${stats.avgOrderValue.toFixed(2)}`}
                    icon={TrendingUp}
                    description="Average per order"
                />
            </div>
        );
    } catch (error) {
        console.error('Error fetching stats:', error);
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <StatsCardSkeleton key={i} />
                ))}
            </div>
        );
    }
}

// Quick Actions Component
function QuickActions() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Button variant="outline" size="sm" className="h-auto py-3 flex flex-col gap-2">
                        <Package className="h-4 w-4" />
                        <span className="text-xs">New Order</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-auto py-3 flex flex-col gap-2">
                        <Users className="h-4 w-4" />
                        <span className="text-xs">Add Restaurant</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-auto py-3 flex flex-col gap-2">
                        <TrendingUp className="h-4 w-4" />
                        <span className="text-xs">View Reports</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-auto py-3 flex flex-col gap-2">
                        <RefreshCw className="h-4 w-4" />
                        <span className="text-xs">Refresh Data</span>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

// Main Dashboard Component
export default function DashboardHomePage() {
    const currentDate = new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="flex-1 space-y-6">
            {/* Page Header with enhanced styling */}
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                        Dashboard Overview
                    </h1>
                    <p className="text-muted-foreground flex items-center gap-2 mt-1">
                        <Calendar className="h-4 w-4" />
                        {currentDate}
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Button size="sm">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        View Reports
                    </Button>
                </div>
            </div>

            {/* Stats Cards with Loading State */}
            <Suspense fallback={
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <StatsCardSkeleton key={i} />
                    ))}
                </div>
            }>
                <StatsSection />
            </Suspense>

            {/* Charts and Data Visualization */}
            <div className="grid gap-6 grid-cols-1">
                <Suspense fallback={
                    <Card>
                        <CardContent className="p-6">
                            <div className="h-[350px] w-full bg-muted rounded animate-pulse" />
                        </CardContent>
                    </Card>
                }>
                    <TopRestaurants />
                </Suspense>

                <Suspense fallback={
                    <Card>
                        <CardContent className="p-6">
                            <div className="h-[350px] w-full bg-muted rounded animate-pulse" />
                        </CardContent>
                    </Card>
                }>
                    <RevenueChart />
                </Suspense>
            </div>
        </div>
    );
}