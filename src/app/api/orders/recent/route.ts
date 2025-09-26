import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

// --- Type Definitions ---
interface Order {
    id: number;
    restaurant_id: number;
    order_amount: number;
    order_time: string;
}

interface Restaurant {
    id: number;
    name: string;
}

type OrderStatus = 'completed' | 'pending' | 'cancelled';

const FAKE_CUSTOMER_NAMES = [
    'Alice Johnson', 'Bob Williams', 'Charlie Brown', 'Diana Miller',
    'Ethan Davis', 'Fiona Garcia', 'George Rodriguez', 'Hannah Martinez',
    'Ivy Chen', 'Jack Taylor', 'Kara Wilson', 'Leo Moore'
];

const STATUS_POOL: OrderStatus[] = ['completed', 'completed', 'completed', 'pending', 'cancelled'];

// Creates a predictable "random" number from a seed (like the order ID)
const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
};

const getDeterministicStatus = (orderId: number): OrderStatus => {
    const index = Math.floor(seededRandom(orderId) * STATUS_POOL.length);
    return STATUS_POOL[index];
};

const getDeterministicCustomer = (orderId: number): string => {
    const index = Math.floor(seededRandom(orderId * 1.1) * FAKE_CUSTOMER_NAMES.length);
    return FAKE_CUSTOMER_NAMES[index];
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
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);

        // Pagination and Filtering Parameters
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '10', 10);
        const statusFilter = searchParams.get('status');
        const searchQuery = searchParams.get('search')?.toLowerCase();

        const { restaurants, orders } = await getData();

        // 1. Enrich ALL orders with deterministic data first
        const allEnrichedOrders = orders.map(order => {
            const restaurant = restaurants.find(r => r.id === order.restaurant_id);
            return {
                id: order.id,
                restaurant_name: restaurant ? restaurant.name : 'Unknown',
                order_amount: order.order_amount,
                order_time: order.order_time,
                status: getDeterministicStatus(order.id),
                customer_name: getDeterministicCustomer(order.id),
                items_count: Math.floor(seededRandom(order.id * 1.2) * 5) + 1,
            };
        }).sort((a, b) => new Date(b.order_time).getTime() - new Date(a.order_time).getTime());


        // 2. Calculate Stats based on the FULL enriched dataset (before filtering)
        const stats = {
            total_orders: allEnrichedOrders.length,
            total_revenue: allEnrichedOrders.reduce((sum, order) => sum + order.order_amount, 0),
            pending_orders: allEnrichedOrders.filter(o => o.status === 'pending').length,
            completed_orders: allEnrichedOrders.filter(o => o.status === 'completed').length
        };

        // 3. Apply Filters and Search
        let filteredOrders = allEnrichedOrders;

        if (statusFilter && statusFilter !== 'all') {
            filteredOrders = filteredOrders.filter(order => order.status === statusFilter);
        }

        if (searchQuery) {
            filteredOrders = filteredOrders.filter(order =>
                order.restaurant_name.toLowerCase().includes(searchQuery) ||
                order.customer_name.toLowerCase().includes(searchQuery) ||
                order.id.toString().includes(searchQuery)
            );
        }

        // 4. Apply Pagination to the final filtered list
        const totalPages = Math.ceil(filteredOrders.length / limit);
        const paginatedData = filteredOrders.slice((page - 1) * limit, page * limit);

        // 5. Construct the final response
        return NextResponse.json({
            data: paginatedData,
            stats,
            totalPages,
        });

    } catch (error) {
        console.error('Failed to fetch recent orders:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}