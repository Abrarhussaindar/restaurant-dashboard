"use client";
import { useState, useEffect } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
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
    AlertCircle
} from 'lucide-react';

interface Order {
    id: number;
    restaurant_name: string;
    order_amount: number;
    order_time: string;
    status: 'completed' | 'pending' | 'cancelled';
    customer_name?: string;
    items_count?: number;
}

interface RecentOrdersResponse {
    data: Order[];
    total: number;
}

export default function RecentOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRecentOrders = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/orders/recent?limit=10');

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const result: RecentOrdersResponse = await res.json();
            setOrders(result.data);
        } catch (error) {
            console.error('Failed to fetch recent orders:', error);
            setError(error instanceof Error ? error.message : 'Failed to fetch orders');

            // Mock data for demonstration when API fails
            setOrders([
                {
                    id: 1,
                    restaurant_name: "Spice Garden",
                    order_amount: 1250,
                    order_time: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
                    status: 'completed',
                    customer_name: "John Doe",
                    items_count: 3
                },
                {
                    id: 2,
                    restaurant_name: "Pizza Palace",
                    order_amount: 850,
                    order_time: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
                    status: 'pending',
                    customer_name: "Jane Smith",
                    items_count: 2
                },
                {
                    id: 3,
                    restaurant_name: "Burger Hub",
                    order_amount: 420,
                    order_time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                    status: 'completed',
                    customer_name: "Mike Johnson",
                    items_count: 1
                },
                {
                    id: 4,
                    restaurant_name: "Sushi World",
                    order_amount: 2100,
                    order_time: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
                    status: 'completed',
                    customer_name: "Sarah Wilson",
                    items_count: 5
                },
                {
                    id: 5,
                    restaurant_name: "Taco Fiesta",
                    order_amount: 680,
                    order_time: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
                    status: 'cancelled',
                    customer_name: "David Brown",
                    items_count: 2
                }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRecentOrders();
    }, []);

    const getStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'completed':
                return 'bg-green-500';
            case 'pending':
                return 'bg-yellow-500';
            case 'cancelled':
                return 'bg-red-500';
            default:
                return 'bg-gray-500';
        }
    };

    const getStatusVariant = (status: Order['status']) => {
        switch (status) {
            case 'completed':
                return 'default';
            case 'pending':
                return 'secondary';
            case 'cancelled':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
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

        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    const LoadingSkeleton = () => (
        <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                    <div className="flex items-center space-x-4 p-4 border rounded-lg">
                        <div className="h-4 w-12 bg-gray-200 rounded"></div>
                        <div className="h-4 w-32 bg-gray-200 rounded"></div>
                        <div className="h-4 w-24 bg-gray-200 rounded"></div>
                        <div className="h-4 w-20 bg-gray-200 rounded"></div>
                        <div className="h-4 w-16 bg-gray-200 rounded"></div>
                        <div className="h-4 w-12 bg-gray-200 rounded"></div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <Card className="w-full max-w-6xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="flex items-center space-x-2">
                    <Package className="h-5 w-5 text-gray-600" />
                    <div>
                        <CardTitle className="text-xl font-semibold">Recent Orders</CardTitle>
                        <CardDescription>
                            Latest orders from all restaurants
                        </CardDescription>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchRecentOrders}
                        disabled={isLoading}
                        className="gap-2"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {error && (
                    <div className="flex items-center gap-2 p-4 mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                        <AlertCircle className="h-4 w-4" />
                        <span>Error loading orders: {error}</span>
                        <span className="text-xs text-red-600 ml-auto">
                            Showing demo data
                        </span>
                    </div>
                )}

                {isLoading ? (
                    <LoadingSkeleton />
                ) : orders?.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium">No recent orders</p>
                        <p className="text-sm">Orders will appear here once they are placed</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="rounded-md border overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Restaurant</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {orders?.map((order) => (
                                            <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    #{order.id}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-2">
                                                        <Store className="h-4 w-4 text-gray-400" />
                                                        <span className="text-sm font-medium text-gray-900">
                                                            {order.restaurant_name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {order.customer_name || 'Anonymous'}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {formatCurrency(order.order_amount)}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-1">
                                                        <Package className="h-3 w-3 text-gray-400" />
                                                        <span className="text-sm text-gray-900">
                                                            {order.items_count || 0}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <Badge
                                                        variant={getStatusVariant(order.status)}
                                                        className="capitalize inline-flex items-center"
                                                    >
                                                        <div
                                                            className={`w-2 h-2 rounded-full mr-2 ${getStatusColor(order.status)}`}
                                                        />
                                                        {order.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                                                        <Clock className="h-3 w-3" />
                                                        <span>
                                                            {formatTimeAgo(order.order_time)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 hover:bg-gray-100"
                                                    >
                                                        <ArrowUpRight className="h-4 w-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-500 pt-2">
                            <div className="flex items-center space-x-1">
                                <span>Showing {orders?.length} recent orders</span>
                            </div>
                            <Button variant="ghost" size="sm" className="gap-2 text-gray-600 hover:text-gray-800">
                                View all orders
                                <ArrowUpRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}