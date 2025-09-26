'use client';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export default function SortControls() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();
    
    const currentSortBy = searchParams.get('sortBy') || 'name';
    const currentOrder = searchParams.get('order') || 'asc';

    const handleSort = (value: string) => {
        const params = new URLSearchParams(searchParams);
        params.set('sortBy', value);
        params.set('page', '1');
        replace(`${pathname}?${params.toString()}`);
    };

    const toggleOrder = () => {
        const params = new URLSearchParams(searchParams);
        const newOrder = currentOrder === 'asc' ? 'desc' : 'asc';
        params.set('order', newOrder);
        params.set('page', '1');
        replace(`${pathname}?${params.toString()}`);
    };

    const getSortLabel = (value: string) => {
        switch (value) {
            case 'revenue': return 'Revenue';
            case 'orders': return 'Orders';
            case 'name': return 'Name';
            case 'created_at': return 'Date Added';
            default: return 'Name';
        }
    };

    return (
        <div className="flex gap-1">
            <Select onValueChange={handleSort} defaultValue={currentSortBy}>
                <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="orders">Orders</SelectItem>
                    <SelectItem value="created_at">Date Added</SelectItem>
                </SelectContent>
            </Select>
            <Button 
                variant="outline" 
                size="sm"
                onClick={toggleOrder}
                className="px-2"
                title={`Sort ${currentOrder === 'asc' ? 'descending' : 'ascending'}`}
            >
                {currentOrder === 'asc' ? (
                    <ArrowUp className="h-4 w-4" />
                ) : (
                    <ArrowDown className="h-4 w-4" />
                )}
            </Button>
        </div>
    );
}