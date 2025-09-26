
'use client';

import SearchBar from './SearchBar';
import SortControls from './SortControls';
import StatusFilter from './StatusFilter';
import CategoryFilter from './CategoryFilter';
import LocationFilter from './LocationFilter';
import AmountRangeSlider from '../../_components/AmountRangeSlider';
import HourRangeSlider from '../../_components/HourRangeSlider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Filter } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';

interface FilterPanelProps {
    currentFilters?: {
        query?: string;
        sortBy?: string;
        order?: string;
        status?: string;
        category?: string;
        location?: string;
    };
}

export default function FilterPanel({ currentFilters = {} }: FilterPanelProps) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();
    const [isOpen, setIsOpen] = useState(false);

    // Count active filters
    const activeFiltersCount = Object.values(currentFilters).filter(Boolean).length;

    const clearAllFilters = () => {
        replace(pathname);
    };

    const clearSpecificFilter = (filterKey: string) => {
        const params = new URLSearchParams(searchParams);
        params.delete(filterKey);
        params.set('page', '1');
        replace(`${pathname}?${params.toString()}`);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filters
                        </CardTitle>
                        {activeFiltersCount > 0 && (
                            <Badge variant="secondary" className="text-xs">
                                {activeFiltersCount} active
                            </Badge>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {activeFiltersCount > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearAllFilters}
                                className="h-8 px-2"
                            >
                                <X className="h-4 w-4 mr-1" />
                                Clear all
                            </Button>
                        )}
                        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                            <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="sm" className="lg:hidden">
                                    {isOpen ? 'Hide' : 'Show'} Filters
                                </Button>
                            </CollapsibleTrigger>
                        </Collapsible>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {/* Active filters display */}
                {activeFiltersCount > 0 && (
                    <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                            {currentFilters.query && (
                                <Badge variant="outline" className="gap-1">
                                    Search: {currentFilters.query}
                                    <X
                                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                                        onClick={() => clearSpecificFilter('query')}
                                    />
                                </Badge>
                            )}
                            {currentFilters.status && (
                                <Badge variant="outline" className="gap-1">
                                    Status: {currentFilters.status}
                                    <X
                                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                                        onClick={() => clearSpecificFilter('status')}
                                    />
                                </Badge>
                            )}
                            {currentFilters.category && (
                                <Badge variant="outline" className="gap-1">
                                    Category: {currentFilters.category}
                                    <X
                                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                                        onClick={() => clearSpecificFilter('category')}
                                    />
                                </Badge>
                            )}
                            {currentFilters.location && (
                                <Badge variant="outline" className="gap-1">
                                    Location: {currentFilters.location}
                                    <X
                                        className="h-3 w-3 cursor-pointer hover:text-destructive"
                                        onClick={() => clearSpecificFilter('location')}
                                    />
                                </Badge>
                            )}
                        </div>
                        <Separator className="mt-3" />
                    </div>
                )}

                {/* Filter controls - responsive layout */}
                <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                    <CollapsibleContent className="lg:block">
                        <div className="space-y-6">
                            {/* Primary filters - always visible on desktop */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <SearchBar placeholder="Search restaurants..." />
                                <SortControls />
                                <StatusFilter />
                                <CategoryFilter />
                            </div>

                            {/* Secondary filters */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <LocationFilter />
                                <AmountRangeSlider />
                                <HourRangeSlider />
                            </div>
                        </div>
                    </CollapsibleContent>
                </Collapsible>

                {/* Always show on desktop, hidden on mobile unless expanded */}
                <div className="hidden lg:block">
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <SearchBar placeholder="Search restaurants..." />
                            <SortControls />
                            <StatusFilter />
                            <CategoryFilter />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <LocationFilter />
                            <AmountRangeSlider />
                            <HourRangeSlider />
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}