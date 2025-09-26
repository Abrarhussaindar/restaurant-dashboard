import React from 'react'
import { Button } from '../ui/button';
import { Bell } from 'lucide-react';

const Header = () => (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
        {/* In a real app, this would be a dynamic search or breadcrumbs */}
        <div className="w-full flex-1">
            <h1 className="text-lg font-semibold md:text-2xl">Dashboard</h1>
        </div>
        <Button variant="outline" size="icon" className="h-8 w-8">
            <Bell className="h-4 w-4" />
            <span className="sr-only">Toggle notifications</span>
        </Button>
    </header>
);

export default Header