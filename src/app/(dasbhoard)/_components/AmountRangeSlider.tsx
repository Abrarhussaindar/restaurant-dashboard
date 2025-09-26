'use client';

import * as React from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';

export default function AmountRangeSlider() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();
    
    const minRevenue = searchParams.get('minRevenue') ? parseInt(searchParams.get('minRevenue')!) : 0;
    const maxRevenue = searchParams.get('maxRevenue') ? parseInt(searchParams.get('maxRevenue')!) : 1000000;
    
    const [value, setValue] = React.useState([minRevenue, maxRevenue]);

    const handleRangeChange = useDebouncedCallback((newValue: number[]) => {
        const params = new URLSearchParams(searchParams);
        if (newValue[0] > 0 || newValue[1] < 1000000) {
            params.set('minRevenue', newValue[0].toString());
            params.set('maxRevenue', newValue[1].toString());
        } else {
            params.delete('minRevenue');
            params.delete('maxRevenue');
        }
        params.set('page', '1');
        replace(`${pathname}?${params.toString()}`);
    }, 500);

    const formatAmount = (amount: number) => {
        if (amount >= 100000) {
            return `₹${(amount / 100000).toFixed(0)}L`;
        } else if (amount >= 1000) {
            return `₹${(amount / 1000).toFixed(0)}K`;
        } else {
            return `₹${amount}`;
        }
    };

    return (
        <div className="grid gap-2">
            <div className="flex justify-between items-center">
                <Label htmlFor="amount-range">Revenue Range</Label>
                <span className="text-sm font-medium text-muted-foreground">
                    {formatAmount(value[0])} - {formatAmount(value[1])}
                </span>
            </div>
            <Slider
                id="amount-range"
                value={value}
                min={0}
                max={1000000}
                step={10000}
                onValueChange={(newValue) => {
                    setValue(newValue);
                    handleRangeChange(newValue);
                }}
                className="py-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>₹0</span>
                <span>₹10L+</span>
            </div>
        </div>
    );
}