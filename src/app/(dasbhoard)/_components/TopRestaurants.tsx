
'use client';

import { useState, useEffect, useCallback } from 'react';
import { DateRange } from 'react-day-picker';
import dynamic from 'next/dynamic';
import { format } from 'date-fns';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    RefreshCw,
    TrendingUp,
    TrendingDown,
    Crown,
    Store,
    AlertCircle
} from 'lucide-react';
import DateRangePicker from './DateRangePicker';
import colors from '@/components/Global/colors';

// Dynamically import Chart to prevent SSR issues
const Chart = dynamic(() => import('react-apexcharts'), {
    ssr: false,
    loading: () => <Skeleton className="h-[350px] w-full" />
});

// Define the data type we expect from the API
interface TopRestaurantData {
    name: string;
    revenue: number;
    orders?: number;
    growthRate?: number;
    rank?: number;
}

interface ApiResponse {
    data: TopRestaurantData[];
    totalRestaurants?: number;
    dateRange?: {
        from: string;
        to: string;
    };
}

export default function TopRestaurants() {
    // State management
    const [data, setData] = useState<TopRestaurantData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [viewType, setViewType] = useState<'revenue' | 'orders'>('revenue');
    const [topCount, setTopCount] = useState<number>(5);
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: new Date(2025, 5, 22), // June 22, 2025
        to: new Date(2025, 5, 28),   // June 28, 2025
    });

    // Fetch data function with error handling
    const fetchData = useCallback(async () => {
        if (!dateRange?.from || !dateRange?.to) return;

        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams({
            from: format(dateRange.from, 'yyyy-MM-dd'),
            to: format(dateRange.to, 'yyyy-MM-dd'),
            limit: topCount.toString(),
            sortBy: viewType,
        });

        try {
            const res = await fetch(`/api/top-restaurants?${params.toString()}`);

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const result: TopRestaurantData[] = await res.json();

            // Add rank to each restaurant
            const rankedData = result.map((restaurant, index) => ({
                ...restaurant,
                rank: index + 1,
            }));

            setData(rankedData);
        } catch (error) {
            console.error("Failed to fetch top restaurants data:", error);
            setError(error instanceof Error ? error.message : "Failed to fetch data");
            setData([]);
        } finally {
            setIsLoading(false);
        }
    }, [dateRange, viewType, topCount]);

    // Effect to fetch data when dependencies change
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Manual refresh function
    const handleRefresh = () => {
        fetchData();
    };

    // Chart configuration with enhanced styling
    const chartOptions = {
        chart: {
            id: 'top-restaurants-chart',
            toolbar: {
                show: true,
                tools: {
                    download: true,
                    selection: false,
                    zoom: false,
                    zoomin: false,
                    zoomout: false,
                    pan: false,
                    reset: false
                }
            },
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 800,
            }
        },
        xaxis: {
            categories: data.map(r => r.name),
            labels: {
                style: {
                    fontSize: '12px',
                },
                maxHeight: 80,
            }
        },
        yaxis: {
            labels: {
                formatter: (val: number) => viewType === 'revenue'
                    ? `${(val)}`
                    : val.toString()
            }
        },
        plotOptions: {
            bar: {
                borderRadius: 6,
                horizontal: true,
                barHeight: '70%',
                dataLabels: {
                    position: 'center',
                }
            }
        },
        tooltip: {
            y: {
                formatter: (val: number) => viewType === 'revenue'
                    ? `₹${val.toLocaleString()}`
                    : `${val} orders`
            }
        },
        dataLabels: {
            enabled: true,
            formatter: (val: number) => viewType === 'revenue'
                ? `₹${(val / 1000).toFixed(0)}K`
                : val.toString(),
            style: {
                fontSize: '11px',
                colors: ['#fff']
            }
        },
        colors: [colors.primary],
        grid: {
            show: true,
            borderColor: '#e2e8f0',
            strokeDashArray: 3,
        },
        noData: {
            text: 'No data available for this date range.',
            align: 'center',
            verticalAlign: 'middle',
            style: {
                fontSize: '14px',
            }
        }
    };

    const chartSeries = [{
        name: viewType === 'revenue' ? 'Revenue' : 'Orders',
        data: data.map(r => viewType === 'revenue' ? r.revenue : (r.orders || 0)),
    }];

    // Error state
    if (error && !isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-destructive" />
                        Error Loading Data
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8">
                        <p className="text-muted-foreground mb-4">{error}</p>
                        <Button onClick={handleRefresh} variant="outline">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Try Again
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="col-span-1">
            <CardHeader className="pb-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Crown className="h-5 w-5 text-yellow-500" />
                            Top Restaurants
                        </CardTitle>
                        <CardDescription>
                            Performance in the selected date range
                        </CardDescription>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col sm:flex-row gap-2">
                        {/* View Type Selector */}
                        <Select value={viewType} onValueChange={(value: 'revenue' | 'orders') => setViewType(value)}>
                            <SelectTrigger className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="revenue">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4" />
                                        Revenue
                                    </div>
                                </SelectItem>
                                <SelectItem value="orders">
                                    <div className="flex items-center gap-2">
                                        <Store className="h-4 w-4" />
                                        Orders
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Top Count Selector */}
                        <Select value={topCount.toString()} onValueChange={(value) => setTopCount(parseInt(value))}>
                            <SelectTrigger className="w-24">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="3">Top 3</SelectItem>
                                <SelectItem value="5">Top 5</SelectItem>
                                <SelectItem value="10">Top 10</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Date Range Picker */}
                        <DateRangePicker onDateChange={setDateRange} />

                        {/* Refresh Button */}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleRefresh}
                            disabled={isLoading}
                        >
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                {isLoading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-[350px] w-full" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <Skeleton key={i} className="h-16 w-full" />
                            ))}
                        </div>
                    </div>
                ) : data.length === 0 ? (
                    <div className="text-center py-12">
                        <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                            No restaurants found for the selected date range
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">

                        {/* Top Performers Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {data.slice(0, 3).map((restaurant, index) => (
                                <Card key={restaurant.name} className="relative overflow-hidden">
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <Badge variant={index === 0 ? "default" : "secondary"}>
                                                #{restaurant.rank}
                                            </Badge>
                                            {index === 0 && (
                                                <Crown className="h-4 w-4 text-yellow-500" />
                                            )}
                                        </div>
                                        <h4 className="font-semibold text-sm mb-1 truncate">
                                            {restaurant.name}
                                        </h4>
                                        <p className="text-lg font-bold text-primary">
                                            {viewType === 'revenue'
                                                ? `₹${restaurant.revenue.toLocaleString()}`
                                                : `${restaurant.orders || 0} orders`
                                            }
                                        </p>
                                        {restaurant.growthRate && (
                                            <div className="flex items-center gap-1 mt-2">
                                                {restaurant.growthRate > 0 ? (
                                                    <TrendingUp className="h-3 w-3 text-green-500" />
                                                ) : (
                                                    <TrendingDown className="h-3 w-3 text-red-500" />
                                                )}
                                                <span className={`text-xs ${restaurant.growthRate > 0 ? 'text-green-600' : 'text-red-600'
                                                    }`}>
                                                    {restaurant.growthRate.toFixed(1)}%
                                                </span>
                                            </div>
                                        )}
                                    </CardContent>
                                    {index === 0 && (
                                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent pointer-events-none" />
                                    )}
                                </Card>
                            ))}
                        </div>

                        {/* Chart */}
                        <div className="h-[350px]">
                            <Chart
                                options={chartOptions}
                                series={chartSeries}
                                type="bar"
                                height="100%"
                            />
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}