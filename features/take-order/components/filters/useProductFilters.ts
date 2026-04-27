import { useMemo, useState } from 'react';

export type SortType = 'HIGH' | 'LOW' | null;

export type FiltersState = Record<string, string[]>;

export function useProductFilters(products: any[]) {
    const [sortBy, setSortBy] = useState<SortType>(null);
    const [filters, setFilters] = useState<FiltersState>({});

    const visibleProducts = useMemo(() => {
        let data = [...products ?? []];

        // APPLY FILTERS (generic, multi-key)
        Object.entries(filters).forEach(([key, values]) => {
            if (values?.length) {
                data = data?.filter((p) => values.includes(p[key]));
            }
        });

        // SORT
        if (sortBy === 'HIGH') {
            data?.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        }

        if (sortBy === 'LOW') {
            data?.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        }

        return data;
    }, [products, sortBy, filters]);

    return {
        sortBy,
        setSortBy,
        filters,
        setFilters,
        visibleProducts,
    };
}
