import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { isWithinInterval, parseISO } from 'date-fns';

// Define types (can be shared in a types.ts file)
interface Restaurant {
    id: number;
    name: string;
}
interface Order {
    restaurant_id: number;
    order_amount: number;
    order_time: string;
}

async function getData(): Promise<{ restaurants: Restaurant[]; orders: Order[] }> {
    const dataDirectory = path.join(process.cwd(), 'src/data');
    const restaurantsData = await fs.readFile(path.join(dataDirectory, 'restaurants.json'), 'utf8');
    const ordersData = await fs.readFile(path.join(dataDirectory, 'orders.json'), 'utf8');

    return {
        restaurants: JSON.parse(restaurantsData),
        orders: JSON.parse(ordersData)
    };
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        const { restaurants, orders } = await getData();

        let filteredOrders = orders;

        // Filter orders by date range if provided
        if (from && to) {
            const dateRange = { start: parseISO(from), end: parseISO(to) };
            filteredOrders = orders.filter(order =>
                isWithinInterval(parseISO(order.order_time), dateRange)
            );
        }

        const revenueById: { [key: number]: number } = {};
        filteredOrders.forEach(order => {
            revenueById[order.restaurant_id] = (revenueById[order.restaurant_id] || 0) + order.order_amount;
        });

        const rankedRestaurants = Object.entries(revenueById)
            .map(([id, revenue]) => {
                const restaurant = restaurants.find(r => r.id === parseInt(id));
                return { name: restaurant?.name || 'Unknown', revenue };
            })
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 3);

        return NextResponse.json(rankedRestaurants);

    } catch (error) {
        console.error('Failed to fetch top restaurants:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}