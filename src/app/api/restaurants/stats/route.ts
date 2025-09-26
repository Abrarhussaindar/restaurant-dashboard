import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

// --- Type Definitions ---
interface Restaurant {
    id: number;
    name: string;
}

interface Order {
    order_amount: number;
}

type RestaurantStatus = 'active' | 'pending';

// --- Deterministic Status Generation ---
const getDeterministicStatus = (restaurantId: number): RestaurantStatus => {
    if (restaurantId % 5 === 0) {
        return 'pending';
    }
    return 'active';
};


// --- Data Loading Helper ---
async function getData(): Promise<{ restaurants: Restaurant[]; orders: Order[] }> {
    const dataDirectory = path.join(process.cwd(), 'src/data');
    const restaurantsData = await fs.readFile(path.join(dataDirectory, 'restaurants.json'), 'utf8');
    const ordersData = await fs.readFile(path.join(dataDirectory, 'orders.json'), 'utf8');
    return {
        restaurants: JSON.parse(restaurantsData),
        orders: JSON.parse(ordersData),
    };
}


// --- Main API Handler ---
export async function GET() {
    try {
        const { restaurants, orders } = await getData();

        // 1. Calculate Total Revenue
        // Sums up the 'order_amount' from every order in the system.
        const totalRevenue = orders.reduce((sum, order) => sum + order.order_amount, 0);

        // 2. Calculate Restaurant Counts
        let activeRestaurants = 0;
        let pendingRestaurants = 0;

        // We loop through each restaurant and assign it a deterministic status
        restaurants.forEach(restaurant => {
            const status = getDeterministicStatus(restaurant.id);
            if (status === 'active') {
                activeRestaurants++;
            } else {
                pendingRestaurants++;
            }
        });

        // 3. Construct the final response object
        const stats = {
            totalRestaurants: restaurants.length,
            activeRestaurants,
            pendingRestaurants,
            totalRevenue,
        };

        return NextResponse.json(stats);

    } catch (error) {
        console.error('Failed to fetch restaurant stats:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}