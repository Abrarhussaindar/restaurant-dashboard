'use client';

import * as React from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';

// Helper to format hours
const formatHour = (hour: number) => {
    const period = hour < 12 ? 'AM' : 'PM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour} ${period}`;
};

export default function HourRangeSlider() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();
    
    const startHour = searchParams.get('startHour') ? parseInt(searchParams.get('startHour')!) : 9;
    const endHour = searchParams.get('endHour') ? parseInt(searchParams.get('endHour')!) : 22;
    
    const [value, setValue] = React.useState([startHour, endHour]);

    const handleRangeChange = useDebouncedCallback((newValue: number[]) => {
        const params = new URLSearchParams(searchParams);
        if (newValue[0] !== 9 || newValue[1] !== 22) {
            params.set('startHour', newValue[0].toString());
            params.set('endHour', newValue[1].toString());
        } else {
            params.delete('startHour');
            params.delete('endHour');
        }
        params.set('page', '1');
        replace(`${pathname}?${params.toString()}`);
    }, 500);

    return (
        <div className="grid gap-2">
            <div className="flex justify-between items-center">
                <Label htmlFor="hour-range">Operating Hours</Label>
                <span className="text-sm font-medium text-muted-foreground">
                    {formatHour(value[0])} - {formatHour(value[1])}
                </span>
            </div>
            <Slider
                id="hour-range"
                value={value}
                min={0}
                max={23}
                step={1}
                onValueChange={(newValue) => {
                    setValue(newValue);
                    handleRangeChange(newValue);
                }}
                className="py-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>12 AM</span>
                <span>11 PM</span>
            </div>
        </div>
    );
}