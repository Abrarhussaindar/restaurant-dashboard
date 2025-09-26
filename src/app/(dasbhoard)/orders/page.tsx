"use client";
import { useState, useEffect, useCallback } from 'react';
import { useDebounce } from 'use-debounce';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Clock,
    RefreshCw,
    ArrowUpRight,
    Store,
    Package,
    AlertCircle,
    Search,
    Filter,
    Download,
    TrendingUp
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Order {
    id: number;
    restaurant_name: string;
    order_amount: number;
    order_time: string;
    status: 'completed' | 'pending' | 'cancelled';
    customer_name?: string;
    items_count?: number;
}

interface OrderStats {
    total_orders: number;
    total_revenue: number;
    pending_orders: number;
    completed_orders: number;
}

interface OrdersApiResponse {
    data: Order[];
    stats: OrderStats;
    totalPages: number;
}

export default function RecentOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [stats, setStats] = useState<OrderStats>({
        total_orders: 0,
        total_revenue: 0,
        pending_orders: 0,
        completed_orders: 0
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm] = useDebounce(searchTerm, 500);
    const [selectedStatus, setSelectedStatus] = useState<string>('all');

    const fetchOrders = useCallback(async (page = 1, search = '', status = 'all') => {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams({
            page: page.toString(),
            limit: '10',
            status: status,
            search: search,
        });

        try {
            const res = await fetch(`/api/orders/recent?${params.toString()}`);
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            const result: OrdersApiResponse = await res.json();
            setOrders(result.data);
            setStats(result.stats);
            setTotalPages(result.totalPages);
            setCurrentPage(page);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
            setError(error instanceof Error ? error.message : 'Failed to fetch orders');
            setOrders([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders(1, debouncedSearchTerm, selectedStatus);
    }, [debouncedSearchTerm, selectedStatus, fetchOrders]);

    const handleRefresh = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        fetchOrders(1, '', 'all');
    };

    const getStatusVariant = (status: Order['status']) => {
        switch (status) {
            case 'completed': return 'default';
            case 'pending': return 'secondary';
            case 'cancelled': return 'destructive';
            default: return 'outline';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency', currency: 'INR', minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatTimeAgo = (dateString: string) => {
        const now = new Date();
        const orderTime = new Date(dateString);
        const diffInMinutes = Math.floor((now.getTime() - orderTime.getTime()) / (1000 * 60));
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        const hours = Math.floor(diffInMinutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    const LoadingSkeleton = () => (
        <div className="space-y-2">
            {[...Array(10)].map((_, i) => (
                <div key={i} className="flex items-center p-4 space-x-4 bg-white rounded-md">
                    <Skeleton className="h-4 w-16 rounded" />
                    <Skeleton className="h-4 w-32 rounded" />
                    <Skeleton className="h-4 w-24 rounded" />
                    <Skeleton className="h-4 flex-1 rounded" />
                    <Skeleton className="h-4 w-20 rounded" />
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">All Orders</h1>
                    <p className="text-muted-foreground mt-1">
                        Monitor and manage all incoming orders.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2"><Download className="h-4 w-4" />Export</Button>
                    <Button onClick={handleRefresh} disabled={isLoading} className="gap-2">
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />Refresh
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Orders</CardTitle><Package className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.total_orders}</div></CardContent></Card>
                <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Revenue</CardTitle><TrendingUp className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{formatCurrency(stats.total_revenue)}</div></CardContent></Card>
                <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Pending</CardTitle><Clock className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.pending_orders}</div></CardContent></Card>
                <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Completed</CardTitle><Package className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.completed_orders}</div></CardContent></Card>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search by restaurant, customer, or order ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-md"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="px-3 py-2 border rounded-md"
                            >
                                <option value="all">All Status</option>
                                <option value="completed">Completed</option>
                                <option value="pending">Pending</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Orders List</CardTitle>
                    <CardDescription>
                        Showing page {currentPage} of {totalPages}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? <LoadingSkeleton /> : error ? (
                        <div className="text-center py-12 text-destructive">
                            <AlertCircle className="h-16 w-16 mx-auto mb-4" />
                            <p className="text-lg font-medium">Failed to load orders</p>
                            <p className="text-sm">{error}</p>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Package className="h-16 w-16 mx-auto mb-4" />
                            <p className="text-lg font-medium">No orders found</p>
                            <p className="text-sm">Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        <div className="rounded-md border overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted"><tr className="text-left"><th className="p-4 font-medium">Order ID</th><th className="p-4 font-medium">Restaurant</th><th className="p-4 font-medium">Customer</th><th className="p-4 font-medium">Amount</th><th className="p-4 font-medium">Items</th><th className="p-4 font-medium">Status</th><th className="p-4 font-medium">Time</th><th className="p-4 font-medium">Actions</th></tr></thead>
                                    <tbody className="divide-y">
                                        {orders.map((order) => (
                                            <tr key={order.id} className="hover:bg-muted/50">
                                                <td className="p-4 font-medium">#{order.id}</td>
                                                <td className="p-4"><div className="flex items-center gap-2"><Store className="h-4 w-4 text-muted-foreground" /><span>{order.restaurant_name}</span></div></td>
                                                <td className="p-4">{order.customer_name || 'N/A'}</td>
                                                <td className="p-4 font-medium">{formatCurrency(order.order_amount)}</td>
                                                <td className="p-4 text-center">{order.items_count || 0}</td>
                                                <td className="p-4"><Badge variant={getStatusVariant(order.status)} className="capitalize">{order.status}</Badge></td>
                                                <td className="p-4 text-muted-foreground">{formatTimeAgo(order.order_time)}</td>
                                                <td className="p-4"><Button variant="ghost" size="icon"><ArrowUpRight className="h-4 w-4" /></Button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => fetchOrders(currentPage - 1, debouncedSearchTerm, selectedStatus)}
                            disabled={currentPage <= 1 || isLoading}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => fetchOrders(currentPage + 1, debouncedSearchTerm, selectedStatus)}
                            disabled={currentPage >= totalPages || isLoading}
                        >
                            Next
                        </Button>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}