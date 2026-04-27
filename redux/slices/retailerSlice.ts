import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Retailer {
    customerId: string;
    customerName: string;
    retailerImagePath?: string;
}

export interface RetailerState {
    currentRetailer: Retailer | null;
}

const initialState: RetailerState = {
    currentRetailer: null,
};

const retailerSlice = createSlice({
    name: 'retailer',
    initialState,
    reducers: {
        setRetailer: (state, action: PayloadAction<Retailer>) => {
            state.currentRetailer = action.payload;
        },
        clearRetailer: (state) => {
            state.currentRetailer = null;
        },
    },
});

export const { setRetailer, clearRetailer } = retailerSlice.actions;

export const selectCurrentRetailer = (state: { retailer: RetailerState }) => state.retailer.currentRetailer;

export default retailerSlice.reducer;
