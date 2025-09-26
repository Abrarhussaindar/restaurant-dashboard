import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

interface Restaurant {
    id: number;
    name: string;
    location: string;
    cuisine: string;
}

export async function GET(request: Request, { params }: { params: { restaurantId: string } }) {
    try {
        const restaurantId = parseInt(params.restaurantId, 10);
        const dataDirectory = path.join(process.cwd(), 'src/data');
        const restaurantsData = await fs.readFile(path.join(dataDirectory, 'restaurants.json'), 'utf8');
        const restaurants: Restaurant[] = JSON.parse(restaurantsData);

        const restaurant = restaurants.find(r => r.id === restaurantId);

        if (!restaurant) {
            return new NextResponse('Restaurant not found', { status: 404 });
        }

        return NextResponse.json(restaurant);

    } catch (error) {
        console.error('API Error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}