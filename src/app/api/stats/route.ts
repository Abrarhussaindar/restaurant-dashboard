import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

// Define types for our data
interface Restaurant {
    id: number;
}

interface Order {
    order_amount: number;
}

export async function GET() {
    try {
        const dataDirectory = path.join(process.cwd(), 'src/data');

        // Read and parse both files
        const restaurantsData = await fs.readFile(path.join(dataDirectory, 'restaurants.json'), 'utf8');
        const ordersData = await fs.readFile(path.join(dataDirectory, 'orders.json'), 'utf8');
        const restaurants: Restaurant[] = JSON.parse(restaurantsData);
        const orders: Order[] = JSON.parse(ordersData);

        // --- Perform Calculations ---
        const totalRevenue = orders.reduce((sum, order) => sum + order.order_amount, 0);
        const totalOrders = orders.length;
        const restaurantCount = restaurants.length;
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        // --- Return the aggregated data ---
        return NextResponse.json({
            totalRevenue,
            totalOrders,
            restaurantCount,
            avgOrderValue,
        });

    } catch (error) {
        console.error('Failed to fetch stats:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}