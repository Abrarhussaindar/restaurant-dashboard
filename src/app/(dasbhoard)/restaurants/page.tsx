import RestaurantList from './components/RestaurantList';
import FilterPanel from './components/FilterPanel';
import { Suspense } from 'react';
import { RestaurantListSkeleton } from './components/RestaurantList';
import { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Plus, Download, Upload } from 'lucide-react';
import Link from 'next/link';

interface RestaurantStats {
    totalRestaurants: number;
    activeRestaurants: number;
    pendingRestaurants: number;
    totalRevenue: number;
}

async function getRestaurantStats(): Promise<RestaurantStats> {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/restaurants/stats`, {
        cache: 'no-store',
    });
    if (!res.ok) {
        throw new Error('Failed to fetch restaurant stats');
    }
    return res.json();
}

export const metadata: Metadata = {
    title: 'Restaurants - Dashboard',
    description: 'Manage and monitor all your restaurants in one place',
};

function parseSearchParams(searchParams: { [key: string]: string | string[] | undefined }) {
    const query = typeof searchParams?.query === 'string' ? searchParams.query : undefined;
    const sortBy = typeof searchParams?.sortBy === 'string' ? searchParams.sortBy : undefined;
    const order = typeof searchParams?.order === 'string' ? searchParams.order : undefined;
    const status = typeof searchParams?.status === 'string' ? searchParams.status : undefined;
    const category = typeof searchParams?.category === 'string' ? searchParams.category : undefined;
    const location = typeof searchParams?.location === 'string' ? searchParams.location : undefined;
    const pageParam = typeof searchParams?.page === 'string' ? Number(searchParams.page) : 1;
    const page = isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;
    const limitParam = typeof searchParams?.limit === 'string' ? Number(searchParams.limit) : 10;
    const limit = isNaN(limitParam) || limitParam < 1 || limitParam > 100 ? 10 : limitParam;
    return { query, sortBy, order, page, limit, status, category, location };
}

function generateCacheKey(params: ReturnType<typeof parseSearchParams>): string {
    return `${params.query}-${params.sortBy}-${params.order}-${params.page}-${params.limit}-${params.status}-${params.category}-${params.location}`;
}

export default async function RestaurantsPage({
    searchParams = {},
}: {
    searchParams?: { [key: string]: string | string[] | undefined };
}) {
    const params = parseSearchParams(searchParams);
    const cacheKey = generateCacheKey(params);
    const stats = await getRestaurantStats();

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Restaurants</h1>
                    <p className="text-muted-foreground mt-1">
                        Search, filter, and manage your restaurant network.
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline" size="sm" className="gap-2"><Download className="h-4 w-4" />Export</Button>
                    <Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" />Import</Button>
                    <Button asChild size="sm" className="gap-2"><Link href="/restaurants/new"><Plus className="h-4 w-4" />Add Restaurant</Link></Button>
                </div>
            </div>

            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardContent className="p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                            <div className="text-2xl font-bold text-blue-600">{stats.totalRestaurants}</div>
                            <div className="text-sm text-muted-foreground">Total Restaurants</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-green-600">{stats.activeRestaurants}</div>
                            <div className="text-sm text-muted-foreground">Active</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-orange-600">{stats.pendingRestaurants}</div>
                            <div className="text-sm text-muted-foreground">Pending</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-purple-600">
                                ₹{stats.totalRevenue.toLocaleString('en-IN')}
                            </div>
                            <div className="text-sm text-muted-foreground">Total Revenue</div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <FilterPanel currentFilters={{ ...params }} />

            {params.query && (
                <Alert>
                    <AlertDescription>
                        Showing results for "<strong>{params.query}</strong>".
                        <Button variant="link" className="p-0 h-auto ml-1" asChild>
                            <Link href="/restaurants">Clear search</Link>
                        </Button>
                    </AlertDescription>
                </Alert>
            )}

            <div className="min-h-[400px]">
                <Suspense key={cacheKey} fallback={<RestaurantListSkeleton />}>
                    <RestaurantList {...params} />
                </Suspense>
            </div>

            <div className="text-center text-sm text-muted-foreground border-t pt-4">
                <p>
                    Need help managing restaurants?
                    <Button variant="link" className="p-0 h-auto ml-1" asChild>
                        <Link href="/help/restaurants">View Documentation</Link>
                    </Button>
                </p>
            </div>
        </div>
    );
}