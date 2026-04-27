export type SellType = 'ALL' | 'MUST' | 'FOCUS' | 'CROSS';

export type Product = {
    alias: string;
    brand: string;
    category_id: string;
    category_name: string;
    created_at: string;
    description: string;
    id: string;
    is_active: number;
    is_available: number;
    name: string;
    price: number;
    sku_external_id: string;
    supercedence_part: string;
    updated_at: string;
    vehicle_model: string
};
export type Retailer = { customerId: string; customerName: string; };
export type SortType = 'High To Low' | 'Low To High'
export type FilterType = {
    part: {
        name: string;
    },
    subPart: {
        name: string;
    },

};