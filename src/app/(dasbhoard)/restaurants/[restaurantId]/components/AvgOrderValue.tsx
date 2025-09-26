import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, IndianRupee } from 'lucide-react';

export default function AvgOrderValue({ value }: { value: number }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">₹ {value.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">For selected date range</p>
            </CardContent>
        </Card>
    );
}