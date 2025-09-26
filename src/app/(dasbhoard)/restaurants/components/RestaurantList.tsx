import Link from 'next/link';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ArrowUp, ArrowDown, MapPin, Phone, Star, Utensils } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Enhanced interface for restaurant data
interface Restaurant {
    id: number;
    name: string;
    revenue: number;
    orders: number;
    status?: 'active' | 'inactive' | 'pending' | 'suspended';
    category?: string;
    location?: string;
    phone?: string;
    rating?: number;
    createdAt?: string;
    lastOrderAt?: string;
}

// Enhanced API response interface
interface RestaurantResponse {
    data: Restaurant[];
    totalPages: number;
    totalCount: number;
    currentPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

// Enhanced options interface
interface GetRestaurantsOptions {
    query?: string;
    sortBy?: string;
    order?: string;
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    location?: string;
}

// Enhanced API call function
async function getRestaurants(options: GetRestaurantsOptions): Promise<RestaurantResponse> {
    const { query, sortBy, order, page, limit, status, category, location } = options;
    const params = new URLSearchParams();

    // Add all parameters to the request
    if (query) params.append('query', query);
    if (sortBy) params.append('sortBy', sortBy);
    if (order) params.append('order', order);
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    if (status) params.append('status', status);
    if (category) params.append('category', category);
    if (location) params.append('location', location);

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/restaurants?${params.toString()}`, {
            cache: 'no-store',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch restaurant data: ${res.status} ${res.statusText}`);
        }

        const data: RestaurantResponse = await res.json();
        return data;
    } catch (error) {
        console.error('Error fetching restaurants:', error);
        throw new Error('Failed to fetch restaurant data');
    }
}

// Enhanced skeleton component
export function RestaurantListSkeleton() {
    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-6 w-32" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {/* Table header skeleton */}
                    <div className="flex justify-between items-center border-b pb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Skeleton key={i} className="h-4 w-20" />
                        ))}
                    </div>
                    {/* Table rows skeleton */}
                    {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="flex justify-between items-center py-3 border-b">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-8 w-8 rounded" />
                        </div>
                    ))}
                    {/* Pagination skeleton */}
                    <div className="flex justify-center pt-4">
                        <Skeleton className="h-10 w-64" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Status badge component
function StatusBadge({ status }: { status?: string }) {
    const getStatusVariant = (status?: string) => {
        switch (status) {
            case 'active': return { variant: 'default' as const, text: 'Active' };
            case 'inactive': return { variant: 'secondary' as const, text: 'Inactive' };
            case 'pending': return { variant: 'outline' as const, text: 'Pending' };
            case 'suspended': return { variant: 'destructive' as const, text: 'Suspended' };
            default: return { variant: 'default' as const, text: 'Active' };
        }
    };

    const { variant, text } = getStatusVariant(status);
    return <Badge variant={variant}>{text}</Badge>;
}

// Sort button component
function SortButton({
    column,
    currentSort,
    currentOrder,
    createSortURL
}: {
    column: string;
    currentSort?: string;
    currentOrder?: string;
    createSortURL: (column: string, order: string) => string;
}) {
    const isActive = currentSort === column;
    const nextOrder = isActive && currentOrder === 'asc' ? 'desc' : 'asc';

    return (
        <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 hover:bg-transparent"
            asChild
        >
            <Link href={createSortURL(column, nextOrder)}>
                {isActive ? (
                    currentOrder === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                ) : (
                    <ArrowUpDown className="h-3 w-3" />
                )}
            </Link>
        </Button>
    );
}

// Enhanced props interface
interface RestaurantListProps {
    query?: string;
    sortBy?: string;
    order?: string;
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    location?: string;
}

export default async function RestaurantList({
    query,
    sortBy,
    order = 'asc',
    page = 1,
    limit = 10,
    status,
    category,
    location,
}: RestaurantListProps) {
    try {
        const response = await getRestaurants({
            query,
            sortBy,
            order,
            page,
            limit,
            status,
            category,
            location
        });

        const { data: restaurants, totalPages, totalCount, currentPage } = response;

        // Helper function to create pagination URLs
        const createPageURL = (newPage: number) => {
            const params = new URLSearchParams();
            if (query) params.set('query', query);
            if (sortBy) params.set('sortBy', sortBy);
            if (order) params.set('order', order);
            if (limit !== 10) params.set('limit', limit.toString());
            if (status) params.set('status', status);
            if (category) params.set('category', category);
            if (location) params.set('location', location);
            params.set('page', newPage.toString());
            return `/restaurants?${params.toString()}`;
        };

        // Helper function to create sort URLs
        const createSortURL = (column: string, newOrder: string) => {
            const params = new URLSearchParams();
            if (query) params.set('query', query);
            if (status) params.set('status', status);
            if (category) params.set('category', category);
            if (location) params.set('location', location);
            if (limit !== 10) params.set('limit', limit.toString());
            params.set('sortBy', column);
            params.set('order', newOrder);
            params.set('page', '1'); // Reset to first page when sorting
            return `/restaurants?${params.toString()}`;
        };

        // Show empty state if no restaurants found
        if (restaurants.length === 0) {
            return (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>Restaurants</CardTitle>
                            <span className="text-sm text-muted-foreground">0 restaurants</span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Alert>
                            <AlertDescription>
                                {query || status || category || location ? (
                                    <>
                                        No restaurants found matching your criteria.
                                        <Button variant="link" className="p-0 h-auto ml-1" asChild>
                                            <Link href="/restaurants">Clear filters</Link>
                                        </Button>
                                    </>
                                ) : (
                                    'No restaurants found. Add your first restaurant to get started.'
                                )}
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
            );
        }

        return (
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Restaurants</CardTitle>
                        <span className="text-sm text-muted-foreground">
                            {totalCount?.toLocaleString()} restaurant{totalCount !== 1 ? 's' : ''}
                        </span>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[300px]">
                                        <div className="flex items-center gap-1">
                                            Name
                                            <SortButton
                                                column="name"
                                                currentSort={sortBy}
                                                currentOrder={order}
                                                createSortURL={createSortURL}
                                            />
                                        </div>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            Revenue
                                            <SortButton
                                                column="revenue"
                                                currentSort={sortBy}
                                                currentOrder={order}
                                                createSortURL={createSortURL}
                                            />
                                        </div>
                                    </TableHead>
                                    <TableHead className="text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            Orders
                                            <SortButton
                                                column="orders"
                                                currentSort={sortBy}
                                                currentOrder={order}
                                                createSortURL={createSortURL}
                                            />
                                        </div>
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {restaurants.map((restaurant: Restaurant) => (
                                    <TableRow key={restaurant.id} className="hover:bg-muted/50">
                                        <TableCell>
                                            <div className="space-y-1">
                                                <Link
                                                    href={`/restaurants/${restaurant.id}`}
                                                    className="font-medium text-primary hover:underline block"
                                                >
                                                    {restaurant.name}
                                                </Link>
                                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                    {restaurant.location && (
                                                        <span className="flex items-center gap-1">
                                                            <MapPin className="h-3 w-3" />
                                                            {restaurant.location}
                                                        </span>
                                                    )}
                                                    {restaurant.rating && (
                                                        <span className="flex items-center gap-1">
                                                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                                            {restaurant.rating.toFixed(1)}
                                                        </span>
                                                    )}
                                                    {restaurant.category && (
                                                        <span className="px-2 py-0.5 bg-muted rounded text-xs">
                                                            {restaurant.category}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-mono">
                                            ₹{(restaurant.revenue || 0).toLocaleString('en-IN')}
                                        </TableCell>
                                        <TableCell className="text-center font-mono flex items-center justify-center gap-2">
                                            <Utensils className="w-4 h-4 text-gray-500" />
                                            {(restaurant.orders || 0).toLocaleString('en-IN')}
                                        </TableCell>

                                        <TableCell>
                                            <StatusBadge status={restaurant.status} />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={`/restaurants/${restaurant.id}`}>
                                                    View
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Enhanced Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-6">
                            <div className="text-sm text-muted-foreground">
                                Showing {((currentPage - 1) * limit) + 1} to {Math.min(currentPage * limit, totalCount)} of {totalCount} restaurants
                            </div>
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href={createPageURL(page - 1)}
                                            className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>

                                    {/* Smart pagination - show relevant page numbers */}
                                    {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = index + 1;
                                        } else if (page <= 3) {
                                            pageNum = index + 1;
                                        } else if (page >= totalPages - 2) {
                                            pageNum = totalPages - 4 + index;
                                        } else {
                                            pageNum = page - 2 + index;
                                        }

                                        return (
                                            <PaginationItem key={pageNum}>
                                                <PaginationLink
                                                    href={createPageURL(pageNum)}
                                                    isActive={page === pageNum}
                                                >
                                                    {pageNum}
                                                </PaginationLink>
                                            </PaginationItem>
                                        );
                                    })}

                                    <PaginationItem>
                                        <PaginationNext
                                            href={createPageURL(page + 1)}
                                            className={page >= totalPages ? "pointer-events-none opacity-50" : ""}
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    } catch (error) {
        console.error('RestaurantList error:', error);
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Error Loading Restaurants</CardTitle>
                </CardHeader>
                <CardContent>
                    <Alert variant="destructive">
                        <AlertDescription>
                            Failed to load restaurants. Please try again later.
                            <Button variant="link" className="p-0 h-auto ml-1" asChild>
                                <Link href="/restaurants">Refresh</Link>
                            </Button>
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        );
    }
}