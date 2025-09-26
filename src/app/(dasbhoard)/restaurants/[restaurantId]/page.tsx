import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import OrderTrends from './components/OrderTrends';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Badge } from '@/components/ui/badge';
import { MapPin, ChefHat } from 'lucide-react';

// Match your current restaurant data structure
interface RestaurantDetails {
    id: number;
    name: string;
    location: string;
    cuisine: string;
}

async function getRestaurantDetails(id: string): Promise<RestaurantDetails> {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/restaurants/${id}`, {
            cache: 'no-store',
        });

        if (!res.ok) {
            if (res.status === 404) {
                notFound();
            }
            throw new Error(`Failed to fetch restaurant: ${res.status}`);
        }

        return res.json();
    } catch (error) {
        console.error('Error fetching restaurant details:', error);
        throw error;
    }
}

// Loading component for OrderTrends
function OrderTrendsLoading() {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
                <div className="h-10 w-[260px] bg-muted animate-pulse rounded" />
                <div className="h-10 w-[100px] bg-muted animate-pulse rounded" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-28 bg-muted animate-pulse rounded" />
                ))}
            </div>
            <div className="grid grid-cols-1 gap-6">
                <div className="h-[400px] bg-muted animate-pulse rounded" />
                <div className="h-[400px] bg-muted animate-pulse rounded" />
            </div>
        </div>
    );
}

export default async function RestaurantDetailPage({ 
    params 
}: { 
    params: { restaurantId: string } 
}) {
    const restaurant = await getRestaurantDetails(params.restaurantId);

    // Helper function to get cuisine badge color
    const getCuisineBadgeVariant = (cuisine: string) => {
        const cuisineColors: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
            'North Indian': 'default',
            'Japanese': 'secondary',
            'Italian': 'outline',
            'American': 'destructive',
        };
        return cuisineColors[cuisine] || 'outline';
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Breadcrumb */}
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/restaurants">Restaurants</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>{restaurant.name}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            {/* Restaurant Header */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    {/* Restaurant name */}
                    <h1 className="text-3xl font-bold tracking-tight">{restaurant.name}</h1>
                    
                    {/* Description based on cuisine */}
                    <p className="text-muted-foreground">
                        Delicious {restaurant.cuisine} cuisine in {restaurant.location}. 
                        View detailed order analytics and trends below.
                    </p>
                </div>

                {/* Restaurant Details */}
                <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                    {/* Location */}
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{restaurant.location}</span>
                    </div>
                    
                    {/* Cuisine */}
                    <div className="flex items-center gap-2">
                        <ChefHat className="h-4 w-4" />
                        <span>{restaurant.cuisine} Cuisine</span>
                    </div>
                </div>

                {/* Cuisine Badge */}
                <div className="flex flex-wrap gap-2">
                    <Badge variant={getCuisineBadgeVariant(restaurant.cuisine)}>
                        {restaurant.cuisine}
                    </Badge>
                    <Badge variant="outline">
                        {restaurant.location}
                    </Badge>
                </div>
            </div>

            {/* Order Trends Section */}
            <div className="border-t pt-6">
                <Suspense fallback={<OrderTrendsLoading />}>
                    <OrderTrends restaurantId={params.restaurantId} />
                </Suspense>
            </div>
        </div>
    );
}