import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { format, isWithinInterval, parseISO, startOfDay } from 'date-fns';

interface Order {
    restaurant_id: number;
    order_amount: number;
    order_time: string;
}

async function getOrders(): Promise<Order[]> {
    const dataDirectory = path.join(process.cwd(), 'src/data');
    const ordersData = await fs.readFile(path.join(dataDirectory, 'orders.json'), 'utf8');
    return JSON.parse(ordersData);
}

export async function GET(request: Request, { params }: { params: { restaurantId: string } }) {
    try {
        const restaurantId = parseInt(params.restaurantId, 10);
        const { searchParams } = new URL(request.url);
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        const allOrders = await getOrders();

        let orders = allOrders.filter(o => o.restaurant_id === restaurantId);

        if (from && to) {
            const dateRange = { start: parseISO(from), end: parseISO(to) };
            orders = orders.filter(order =>
                isWithinInterval(parseISO(order.order_time), dateRange)
            );
        }

        if (orders.length === 0) {
            return NextResponse.json({
                dailyMetrics: [],
                avgOrderValue: 0,
                peakHour: 'N/A',
            });
        }

        // 1. Calculate Daily Metrics (Orders and Revenue)
        const dailyMetricsMap: Map<string, { orders: number, revenue: number }> = new Map();
        orders.forEach(order => {
            const day = format(startOfDay(parseISO(order.order_time)), 'yyyy-MM-dd');
            const dayData = dailyMetricsMap.get(day) || { orders: 0, revenue: 0 };
            dayData.orders += 1;
            dayData.revenue += order.order_amount;
            dailyMetricsMap.set(day, dayData);
        });
        const dailyMetrics = Array.from(dailyMetricsMap.entries()).map(([date, data]) => ({ date, ...data }));
        dailyMetrics.sort((a, b) => a.date.localeCompare(b.date));

        // 2. Calculate Average Order Value
        const totalRevenue = orders.reduce((sum, o) => sum + o.order_amount, 0);
        const avgOrderValue = totalRevenue / orders.length;

        // 3. Calculate Peak Order Hour
        const hourCounts = new Array(24).fill(0);
        orders.forEach(order => {
            const hour = parseISO(order.order_time).getHours();
            hourCounts[hour]++;
        });
        const peakHourIndex = hourCounts.indexOf(Math.max(...hourCounts));
        const peakHour = `${peakHourIndex % 12 === 0 ? 12 : peakHourIndex % 12} ${peakHourIndex < 12 ? 'AM' : 'PM'}`;

        return NextResponse.json({
            dailyMetrics,
            avgOrderValue,
            peakHour,
        });

    } catch (error) {
        console.error('Failed to fetch trends:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}