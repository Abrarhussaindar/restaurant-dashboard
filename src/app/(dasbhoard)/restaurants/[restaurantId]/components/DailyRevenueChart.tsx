'use client';

import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import colors from '@/components/Global/colors';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface ChartData {
    date: string;
    revenue: number;
}

export default function DailyRevenueChart({ data }: { data: ChartData[] }) {
    const chartOptions = {
        chart: {
            id: 'daily-revenue',
            toolbar: { show: false },
        },
        xaxis: {
            categories: data.map(d => d.date),
        },
        yaxis: {
            labels: {
                formatter: (value: number) => `₹${value.toFixed(0)}`
            }
        },
        tooltip: {
            y: {
                formatter: (value: number) => `₹${value.toFixed(2)}`,
            },
        },
        colors: [colors.primary],
    };

    const chartSeries = [
        {
            name: 'Daily Revenue',
            data: data.map(d => d.revenue),
        },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle>Daily Revenue</CardTitle>
            </CardHeader>
            <CardContent>
                <Chart options={chartOptions} series={chartSeries} type="bar" height={350} />
            </CardContent>
        </Card>
    );
}