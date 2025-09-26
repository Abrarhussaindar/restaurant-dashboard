import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

// Enhanced types for restaurant data
interface Restaurant {
    id: number;
    name: string;
    location: string;
    cuisine: string;
    revenue?: number;
    orders?: number;
    status?: 'active' | 'inactive' | 'pending' | 'suspended';
    category?: string;
    phone?: string;
    rating?: number;
    createdAt?: string;
    lastOrderAt?: string;
    operatingHours?: {
        start: number;
        end: number;
    };
}

interface Order {
    id: number;
    restaurant_id: number;
    order_amount: number;
    order_time: string;
}

// Enhanced API response interface
interface ApiResponse {
    data: Restaurant[];
    totalPages: number;
    totalCount: number;
    currentPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    filters?: {
        query?: string;
        sortBy?: string;
        order?: string;
        status?: string;
        category?: string;
        location?: string;
    };
}

// Helper to read data from JSON files
async function getData(): Promise<{ restaurants: Restaurant[]; orders: Order[] }> {
    try {
        const dataDirectory = path.join(process.cwd(), 'src/data');
        const restaurantsData = await fs.readFile(path.join(dataDirectory, 'restaurants.json'), 'utf8');
        const ordersData = await fs.readFile(path.join(dataDirectory, 'orders.json'), 'utf8');

        return {
            restaurants: JSON.parse(restaurantsData),
            orders: JSON.parse(ordersData)
        };
    } catch (error) {
        console.error('Error reading data files:', error);
        throw new Error('Failed to read data files');
    }
}

// Helper to validate and parse query parameters
function parseQueryParams(searchParams: URLSearchParams) {
    const query = searchParams.get('query');
    const sortBy = searchParams.get('sortBy') || 'name';
    const order = searchParams.get('order') || 'asc';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10', 10)));
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const location = searchParams.get('location');
    const minRevenue = searchParams.get('minRevenue') ? parseInt(searchParams.get('minRevenue')!, 10) : null;
    const maxRevenue = searchParams.get('maxRevenue') ? parseInt(searchParams.get('maxRevenue')!, 10) : null;
    const startHour = searchParams.get('startHour') ? parseInt(searchParams.get('startHour')!, 10) : null;
    const endHour = searchParams.get('endHour') ? parseInt(searchParams.get('endHour')!, 10) : null;

    return {
        query,
        sortBy,
        order: order as 'asc' | 'desc',
        page,
        limit,
        status,
        category,
        location,
        minRevenue,
        maxRevenue,
        startHour,
        endHour,
    };
}

// Helper to filter restaurants based on criteria
function filterRestaurants(
    restaurants: Restaurant[],
    filters: ReturnType<typeof parseQueryParams>
): Restaurant[] {
    return restaurants.filter(restaurant => {
        // Text search filter
        if (filters.query) {
            const searchTerm = filters.query.toLowerCase();
            const matchesSearch =
                restaurant.name.toLowerCase().includes(searchTerm) ||
                restaurant.location.toLowerCase().includes(searchTerm) ||
                restaurant.cuisine.toLowerCase().includes(searchTerm) ||
                (restaurant.category && restaurant.category.toLowerCase().includes(searchTerm));

            if (!matchesSearch) return false;
        }

        // Status filter
        if (filters.status && filters.status !== 'all') {
            if (restaurant.status !== filters.status) return false;
        }

        // Category filter  
        if (filters.category && filters.category !== 'all') {
            if (restaurant.category !== filters.category) return false;
        }

        // Location filter
        if (filters.location && filters.location !== 'all') {
            if (restaurant.location.toLowerCase() !== filters.location.toLowerCase()) return false;
        }

        // Revenue range filter
        if (filters.minRevenue !== null && (restaurant.revenue || 0) < filters.minRevenue) return false;
        if (filters.maxRevenue !== null && (restaurant.revenue || 0) > filters.maxRevenue) return false;

        // Operating hours filter
        if (filters.startHour !== null || filters.endHour !== null) {
            const startHour = filters.startHour || 0;
            const endHour = filters.endHour || 23;

            if (restaurant.operatingHours) {
                const { start, end } = restaurant.operatingHours;
                if (start < startHour || end > endHour) return false;
            }
        }

        return true;
    });
}

// Helper to sort restaurants
function sortRestaurants(
    restaurants: Restaurant[],
    sortBy: string,
    order: 'asc' | 'desc'
): Restaurant[] {
    return restaurants.sort((a, b) => {
        let comparison = 0;

        switch (sortBy) {
            case 'name':
                comparison = a.name.localeCompare(b.name);
                break;
            case 'revenue':
                comparison = (a.revenue || 0) - (b.revenue || 0);
                break;
            case 'orders':
                comparison = (a.orders || 0) - (b.orders || 0);
                break;
            case 'location':
                comparison = a.location.localeCompare(b.location);
                break;
            case 'category':
                comparison = (a.category || '').localeCompare(b.category || '');
                break;
            case 'rating':
                comparison = (a.rating || 0) - (b.rating || 0);
                break;
            case 'created_at':
            case 'createdAt':
                const dateA = new Date(a.createdAt || '1970-01-01').getTime();
                const dateB = new Date(b.createdAt || '1970-01-01').getTime();
                comparison = dateA - dateB;
                break;
            default:
                comparison = a.name.localeCompare(b.name);
        }

        return order === 'desc' ? -comparison : comparison;
    });
}

// Helper to enhance restaurant data with computed fields
function enhanceRestaurantData(
    restaurants: Restaurant[],
    orders: Order[]
): Restaurant[] {
    // Aggregate order data for each restaurant
    const orderStats: { [key: number]: { revenue: number, orders: number, lastOrderAt?: string } } = {};

    orders.forEach(order => {
        if (!orderStats[order.restaurant_id]) {
            orderStats[order.restaurant_id] = { revenue: 0, orders: 0 };
        }
        orderStats[order.restaurant_id].revenue += order.order_amount;
        orderStats[order.restaurant_id].orders += 1;

        // Track last order time
        if (!orderStats[order.restaurant_id].lastOrderAt ||
            new Date(order.order_time) > new Date(orderStats[order.restaurant_id].lastOrderAt!)) {
            orderStats[order.restaurant_id].lastOrderAt = order.order_time;
        }
    });

    return restaurants.map(restaurant => ({
        ...restaurant,
        revenue: orderStats[restaurant.id]?.revenue || 0,
        orders: orderStats[restaurant.id]?.orders || 0,
        lastOrderAt: orderStats[restaurant.id]?.lastOrderAt,
        // Set default values for missing fields
        status: restaurant.status || 'active',
        category: restaurant.category || mapCuisineToCategory(restaurant.cuisine),
        rating: restaurant.rating || generateRandomRating(),
        createdAt: restaurant.createdAt || generateRandomCreatedDate(),
        operatingHours: restaurant.operatingHours || { start: 9, end: 22 },
    }));
}

// Helper to map cuisine to category (fallback for missing category data)
function mapCuisineToCategory(cuisine: string): string {
    const categoryMap: { [key: string]: string } = {
        'Italian': 'italian',
        'Chinese': 'chinese',
        'Indian': 'indian',
        'Mexican': 'mexican',
        'American': 'fast-food',
        'Fast Food': 'fast-food',
        'Pizza': 'pizza',
        'Cafe': 'cafe',
        'Bakery': 'bakery',
    };
    return categoryMap[cuisine] || 'casual-dining';
}

// Helper to generate random rating (fallback for missing rating data)
function generateRandomRating(): number {
    return Math.round((Math.random() * 2 + 3) * 10) / 10; // 3.0 to 5.0 rating
}

// Helper to generate random created date (fallback for missing date data)
function generateRandomCreatedDate(): string {
    const start = new Date('2020-01-01');
    const end = new Date();
    const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return randomDate.toISOString();
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const filters = parseQueryParams(searchParams);

        // Get raw data
        const { restaurants, orders } = await getData();

        // Enhance restaurant data with computed fields
        let processedRestaurants = enhanceRestaurantData(restaurants, orders);

        // Apply filters
        processedRestaurants = filterRestaurants(processedRestaurants, filters);

        // Apply sorting
        processedRestaurants = sortRestaurants(processedRestaurants, filters.sortBy, filters.order);

        // Calculate pagination
        const totalCount = processedRestaurants.length;
        const totalPages = Math.ceil(totalCount / filters.limit);
        const hasNextPage = filters.page < totalPages;
        const hasPrevPage = filters.page > 1;

        // Apply pagination
        const startIndex = (filters.page - 1) * filters.limit;
        const paginatedData = processedRestaurants.slice(startIndex, startIndex + filters.limit);

        // Prepare response
        const response: ApiResponse = {
            data: paginatedData,
            totalPages,
            totalCount,
            currentPage: filters.page,
            hasNextPage,
            hasPrevPage,
            filters: {
                query: filters.query || undefined,
                sortBy: filters.sortBy,
                order: filters.order,
                status: filters.status || undefined,
                category: filters.category || undefined,
                location: filters.location || undefined,
            },
        };

        // Add caching headers
        const headers = {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
        };

        return NextResponse.json(response, { headers });

    } catch (error) {
        console.error('API Error - Failed to fetch restaurant data:', error);

        return NextResponse.json(
            {
                error: 'Failed to fetch restaurant data',
                message: error instanceof Error ? error.message : 'Unknown error',
                data: [],
                totalPages: 0,
                totalCount: 0,
                currentPage: 1,
                hasNextPage: false,
                hasPrevPage: false,
            },
            { status: 500 }
        );
    }
}

// Optional: Add POST, PUT, DELETE methods for CRUD operations
export async function POST(request: Request) {
    try {
        // Add logic for creating new restaurants
        return NextResponse.json({ message: 'Restaurant creation not implemented' }, { status: 501 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create restaurant' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        // Add logic for updating restaurants
        return NextResponse.json({ message: 'Restaurant update not implemented' }, { status: 501 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update restaurant' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        // Add logic for deleting restaurants
        return NextResponse.json({ message: 'Restaurant deletion not implemented' }, { status: 501 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete restaurant' }, { status: 500 });
    }
}