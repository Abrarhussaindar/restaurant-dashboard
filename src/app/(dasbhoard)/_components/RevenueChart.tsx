'use client';

import { useState, useEffect, useCallback } from 'react';
import { DateRange } from 'react-day-picker';
import dynamic from 'next/dynamic';
// Import `startOfMonth` for our new default
import { format, subDays, startOfDay, endOfDay, startOfMonth } from 'date-fns';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    TrendingUp,
    TrendingDown,
    BarChart3,
    RefreshCw,
    AlertCircle,
} from 'lucide-react';
import DateRangePicker from './DateRangePicker';
import colors from '@/components/Global/colors';

const Chart = dynamic(() => import('react-apexcharts'), {
    ssr: false,
    loading: () => <Skeleton className="h-[350px] w-full" />
});

interface RevenueData {
    date: string;
    revenue: number;
    orders: number;
}

interface RevenueStats {
    totalRevenue: number;
    averageDaily: number;
    growthRate: number;
    peakDay: string;
    peakRevenue: number;
}

interface RevenueResponse {
    data: RevenueData[];
    stats: RevenueStats;
}

type ChartType = 'area' | 'line' | 'bar';
type TimeRange = '7d' | '14d' | '30d' | 'custom';

export default function RevenueChart() {
    const [data, setData] = useState<RevenueData[]>([]);
    const [stats, setStats] = useState<RevenueStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [chartType, setChartType] = useState<ChartType>('area');

    // --- CHANGE 1: Set the initial state to 'custom' ---
    const [timeRange, setTimeRange] = useState<TimeRange>('custom');

    // --- CHANGE 2: Set the initial date range to cover June 2025 ---
    // This ensures data is visible on the first load.
    const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>({
        from: new Date(2025, 5, 1), // June 1, 2025 (month is 0-indexed)
        to: new Date(2025, 5, 30),   // June 30, 2025
    });

    const getDateRange = useCallback(() => {
        const now = new Date();
        switch (timeRange) {
            case '7d':
                return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) };
            case '14d':
                return { from: startOfDay(subDays(now, 13)), to: endOfDay(now) };
            case '30d':
                return { from: startOfDay(subDays(now, 29)), to: endOfDay(now) };
            case 'custom':
                return customDateRange;
            default:
                return { from: startOfDay(subDays(now, 6)), to: endOfDay(now) };
        }
    }, [timeRange, customDateRange]);

    const fetchRevenueData = useCallback(async () => {
        const dateRange = getDateRange();
        if (!dateRange?.from || !dateRange?.to) return;

        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams({
            from: format(dateRange.from, 'yyyy-MM-dd'),
            to: format(dateRange.to, 'yyyy-MM-dd'),
        });

        try {
            const res = await fetch(`/api/revenue?${params.toString()}`);
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            const result: RevenueResponse = await res.json();
            setData(result.data);
            setStats(result.stats);
        } catch (error) {
            console.error('Failed to fetch revenue data:', error);
            setError(error instanceof Error ? error.message : 'Failed to fetch revenue data');
            // --- CHANGE 3: Removed mock data fallback on error ---
            // It's better to show a clear error state than fake data.
            setData([]);
            setStats(null);
        } finally {
            setIsLoading(false);
        }
    }, [getDateRange]);

    useEffect(() => {
        fetchRevenueData();
    }, [fetchRevenueData]);

    const chartOptions = {
        chart: { id: 'revenue-chart', toolbar: { show: true } },
        xaxis: {
            categories: data?.map(d => format(new Date(d.date), 'MMM dd')),
            labels: { style: { fontSize: '12px' } }
        },
        yaxis: [
            {
                title: { text: 'Revenue (₹)', style: { fontSize: '12px' } },
                labels: { formatter: (val: number) => `₹${(val / 1000).toFixed(0)}K` }
            },
            {
                opposite: true,
                title: { text: 'Orders', style: { fontSize: '12px' } },
                labels: { formatter: (val: number) => val.toString() }
            }
        ],
        tooltip: {
            shared: true,
            intersect: false,
            y: [
                { formatter: (val: number) => `₹${val.toLocaleString()}` },
                { formatter: (val: number) => `${val} orders` }
            ]
        },
        colors: [colors.primary, '#10b981'],
        fill: {
            type: chartType === 'area' ? 'gradient' : 'solid',
            gradient: { opacityFrom: 0.4, opacityTo: 0.1 }
        },
        stroke: { curve: 'smooth', width: chartType === 'bar' ? 0 : 3 },
        grid: { borderColor: '#e2e8f0', strokeDashArray: 3 },
        dataLabels: { enabled: chartType === 'bar' }
    };

    const chartSeries = [
        { name: 'Revenue', type: chartType, data: data?.map(d => d.revenue) },
        { name: 'Orders', type: 'line', data: data?.map(d => d.orders) }
    ];

    if (error && !isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-destructive" />
                        Error Loading Data
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center py-8">
                    <p className="text-muted-foreground mb-4">{error}</p>
                    <Button onClick={fetchRevenueData} variant="outline">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Try Again
                    </Button>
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
                            <BarChart3 className="h-5 w-5" />
                            Revenue Trends
                        </CardTitle>
                        <CardDescription>Daily revenue and order volume</CardDescription>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <Select value={chartType} onValueChange={(value: ChartType) => setChartType(value)}>
                            <SelectTrigger className="w-full sm:w-32"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="area">Area</SelectItem>
                                <SelectItem value="line">Line</SelectItem>
                                <SelectItem value="bar">Bar</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={timeRange} onValueChange={(value: TimeRange) => setTimeRange(value)}>
                            <SelectTrigger className="w-full sm:w-32"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7d">Last 7 days</SelectItem>
                                <SelectItem value="14d">Last 14 days</SelectItem>
                                <SelectItem value="30d">Last 30 days</SelectItem>
                                <SelectItem value="custom">Custom</SelectItem>
                            </SelectContent>
                        </Select>
                        {timeRange === 'custom' && (
                            <DateRangePicker onDateChange={setCustomDateRange} initialDate={customDateRange} />
                        )}
                        <Button variant="outline" size="icon" onClick={fetchRevenueData} disabled={isLoading}>
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                {isLoading ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                        </div>
                        <Skeleton className="h-[300px] w-full" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {stats && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card className="p-3">
                                    <div className="text-xs text-muted-foreground mb-1">Total Revenue</div>
                                    <div className="text-lg font-bold text-primary">₹{stats.totalRevenue.toLocaleString()}</div>
                                </Card>
                                <Card className="p-3">
                                    <div className="text-xs text-muted-foreground mb-1">Daily Average</div>
                                    <div className="text-lg font-bold">₹{stats.averageDaily.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                                </Card>
                                <Card className="p-3">
                                    <div className="text-xs text-muted-foreground mb-1">Growth Rate</div>
                                    <div className="flex items-center gap-1">
                                        <span className={`text-lg font-bold ${stats.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {stats.growthRate.toFixed(1)}%
                                        </span>
                                        {stats.growthRate >= 0 ? <TrendingUp className="h-4 w-4 text-green-600" /> : <TrendingDown className="h-4 w-4 text-red-600" />}
                                    </div>
                                </Card>
                                <Card className="p-3">
                                    <div className="text-xs text-muted-foreground mb-1">Peak Day</div>
                                    <div className="text-sm font-bold">
                                        {stats.peakDay !== 'N/A' ? format(new Date(stats.peakDay), 'MMM dd') : 'N/A'}
                                    </div>
                                    <div className="text-xs text-muted-foreground">₹{stats.peakRevenue.toLocaleString()}</div>
                                </Card>
                            </div>
                        )}
                        <div className="h-[300px]">
                            <Chart options={chartOptions} series={chartSeries} type={chartType} height="100%" />
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}