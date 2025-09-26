import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import {
    isWithinInterval,
    parseISO,
    startOfDay,
    format,
    endOfDay
} from 'date-fns';

interface Order {
    order_amount: number;
    order_time: string;
}

async function getOrders(): Promise<Order[]> {
    const dataDirectory = path.join(process.cwd(), 'src/data');
    const ordersData = await fs.readFile(path.join(dataDirectory, 'orders.json'), 'utf8');
    return JSON.parse(ordersData);
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        if (!from || !to) {
            return new NextResponse('Missing required date range parameters (from, to)', { status: 400 });
        }

        const allOrders = await getOrders();

        const dateRange = {
            start: parseISO(from),
            end: endOfDay(parseISO(to))
        };

        const filteredOrders = allOrders.filter(order =>
            isWithinInterval(parseISO(order.order_time), dateRange)
        );

        if (filteredOrders.length === 0) {
            return NextResponse.json({
                data: [],
                stats: {
                    totalRevenue: 0,
                    averageDaily: 0,
                    growthRate: 0,
                    peakDay: 'N/A',
                    peakRevenue: 0,
                },
            });
        }

        const dailyMetricsMap: Map<string, { revenue: number; orders: number }> = new Map();
        for (const order of filteredOrders) {
            const day = format(startOfDay(parseISO(order.order_time)), 'yyyy-MM-dd');
            const dayData = dailyMetricsMap.get(day) || { revenue: 0, orders: 0 };
            dayData.revenue += order.order_amount;
            dayData.orders += 1;
            dailyMetricsMap.set(day, dayData);
        }

        const data = Array.from(dailyMetricsMap.entries())
            .map(([date, values]) => ({ date, ...values }))
            .sort((a, b) => a.date.localeCompare(b.date));

        const totalRevenue = data.reduce((sum, day) => sum + day.revenue, 0);
        const averageDaily = totalRevenue / data.length;
        const peakDayData = data.reduce((max, day) => day.revenue > max.revenue ? day : max);
        const peakDay = peakDayData.date;
        const peakRevenue = peakDayData.revenue;

        let growthRate = 0;
        if (data.length > 1) {
            const firstDayRevenue = data[0].revenue;
            const lastDayRevenue = data[data.length - 1].revenue;
            if (firstDayRevenue > 0) {
                growthRate = ((lastDayRevenue - firstDayRevenue) / firstDayRevenue) * 100;
            }
        }
        
        const stats = {
            totalRevenue,
            averageDaily,
            growthRate,
            peakDay,
            peakRevenue,
        };

        return NextResponse.json({ data, stats });

    } catch (error) {
        console.error('Failed to process revenue data:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}