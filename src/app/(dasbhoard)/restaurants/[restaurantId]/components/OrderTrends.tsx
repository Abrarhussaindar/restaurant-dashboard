'use client';

import { useState, useEffect } from 'react';
import { DateRange } from 'react-day-picker';
import { format, addDays } from 'date-fns';
import { RefreshCw, AlertCircle } from 'lucide-react';

import DailyOrdersChart from './DailyOrdersChart';
import DailyRevenueChart from './DailyRevenueChart';
import AvgOrderValue from './AvgOrderValue';
import PeakOrderHour from './PeakOrderHour';
import DateRangePicker from '@/app/(dasbhoard)/_components/DateRangePicker';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Enhanced interface with additional metrics
interface TrendData {
    dailyMetrics: { date: string; orders: number; revenue: number }[];
    avgOrderValue: number;
    peakHour: string;
    totalOrders?: number;
    totalRevenue?: number;
    periodComparison?: {
        ordersChange: number;
        revenueChange: number;
    };
}

interface OrderTrendsProps {
    restaurantId: string;
}

export default function OrderTrends({ restaurantId }: OrderTrendsProps) {
    const [data, setData] = useState<TrendData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: new Date(2025, 5, 22), // June 22, 2025
        to: new Date(2025, 5, 28),   // June 28, 2025
    });

    const fetchTrends = async () => {
        if (!dateRange?.from || !dateRange?.to) return;

        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams({
            from: format(dateRange.from, 'yyyy-MM-dd'),
            to: format(dateRange.to, 'yyyy-MM-dd'),
        });

        try {
            const res = await fetch(`/api/restaurants/${restaurantId}/trends?${params.toString()}`);

            if (!res.ok) {
                throw new Error(`Failed to fetch data: ${res.status} ${res.statusText}`);
            }

            const result = await res.json();
            setData(result);
        } catch (error) {
            console.error("Failed to fetch order trends:", error);
            setError(error instanceof Error ? error.message : 'An unknown error occurred');
            setData(null);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTrends();
    }, [restaurantId, dateRange]);

    // Handle refresh manually
    const handleRefresh = () => {
        fetchTrends();
    };

    // Enhanced loading state
    if (isLoading) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-[260px]" />
                    <Skeleton className="h-10 w-[100px]" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                </div>
                <div className="grid grid-cols-1 gap-6">
                    <Skeleton className="h-[400px] w-full" />
                    <Skeleton className="h-[400px] w-full" />
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <div className="self-start">
                        <DateRangePicker onDateChange={setDateRange} />
                    </div>
                    <Button
                        onClick={handleRefresh}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </Button>
                </div>
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        {error}. Please try refreshing or selecting a different date range.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    // No data state
    if (!data || data.dailyMetrics.length === 0) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <div className="self-start">
                        <DateRangePicker onDateChange={setDateRange} />
                    </div>
                    <Button
                        onClick={handleRefresh}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </Button>
                </div>
                <div className="text-center py-10">
                    <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                        No Data Available
                    </h3>
                    <p className="text-muted-foreground">
                        No order data found for this restaurant in the selected date range.
                        Try selecting a different date range or check if there are any orders for this period.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header with date picker and refresh button */}
            <div className="flex items-center gap-4">
                <div className="self-start">
                    <DateRangePicker onDateChange={setDateRange} />
                </div>
                <Button
                    onClick={handleRefresh}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    disabled={isLoading}
                >
                    <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Enhanced metrics grid - now 4 columns */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <AvgOrderValue value={data.avgOrderValue} />
                <PeakOrderHour hour={data.peakHour} />

                {/* Additional metric cards if data is available */}
                {data.totalOrders && (
                    <div className="bg-card rounded-lg border p-6">
                        <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <h3 className="text-sm font-medium">Total Orders</h3>
                        </div>
                        <div className="text-2xl font-bold">{data.totalOrders.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">In selected period</p>
                    </div>
                )}

                {data.totalRevenue && (
                    <div className="bg-card rounded-lg border p-6">
                        <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <h3 className="text-sm font-medium">Total Revenue</h3>
                        </div>
                        <div className="text-2xl font-bold">₹{data.totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">In selected period</p>
                    </div>
                )}
            </div>

            {/* Period comparison insight */}
            {data.periodComparison && (
                <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        Compared to previous period:
                        <span className={`font-semibold ml-1 ${data.periodComparison.ordersChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {data.periodComparison.ordersChange >= 0 ? '+' : ''}{data.periodComparison.ordersChange}% orders
                        </span>
                        {', '}
                        <span className={`font-semibold ${data.periodComparison.revenueChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {data.periodComparison.revenueChange >= 0 ? '+' : ''}{data.periodComparison.revenueChange}% revenue
                        </span>
                    </AlertDescription>
                </Alert>
            )}

            {/* Charts */}
            <div className="grid grid-cols-1 gap-6">
                <DailyOrdersChart data={data.dailyMetrics} />
                <DailyRevenueChart data={data.dailyMetrics} />
            </div>
        </div>
    );
}