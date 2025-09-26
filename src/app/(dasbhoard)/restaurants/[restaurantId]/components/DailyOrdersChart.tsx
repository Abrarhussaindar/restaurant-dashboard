'use client';

import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import colors from '@/components/Global/colors';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface ChartData {
    date: string;
    orders: number;
}

export default function DailyOrdersChart({ data }: { data: ChartData[] }) {
    const chartOptions = {
        chart: {
            id: 'daily-orders',
            toolbar: { show: false },
        },
        xaxis: {
            categories: data.map(d => d.date),
        },
        stroke: {
            curve: 'smooth' as const,
        },
        colors: [colors.primary],
    };

    const chartSeries = [
        {
            name: 'Daily Orders',
            data: data.map(d => d.orders),
        },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle>Daily Orders</CardTitle>
            </CardHeader>
            <CardContent>
                <Chart options={chartOptions} series={chartSeries} type="area" height={350} />
            </CardContent>
        </Card>
    );
}


