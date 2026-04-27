export interface AllCustomerResponse {
    customers: VisitCustomer[];
    prospectCustomers?: any[];
    success: boolean;
    alignedDistance: number;
}

export interface VisitResponse {
    success: boolean;
    alignedDistance?: number;
    customers: VisitCustomer[];
    prospectCustomers?: any[];
    notification?: string;
}

export interface VisitCustomer {
    customerCode: string;
    activities: any[];
    actualVisit: number;
    noteHistory: any[];
    scheduledVisit?: number | null;
    visitType?: string;
    visits?: Visits[];
    retailerImagePath?: string | null;
    pdseCode?: string;
    lastVisit?: string;
}


export interface Customer {
    address: Address;
    scheduledForDate: boolean;
    activities: Activity[]; // Define properly if structure is known
    contact: string;
    name: string;
    lastVisit: string; // ISO date string (YYYY-MM-DD)
    customerCode: string;
    active: boolean;
    location: Location;
    subType: string;
    noteHistory: NoteHistory[];
    visitType: string;
    retailerImagePath?: string | null;
    pdseCode?: string;
}

export interface Address {
    pincode: string;
    city: string;
    addressLine1: string;
    addressLine2: string;
    state: string;
}

export interface Activity {
    createdAt: string;
    activityId: number;
    activityType: string;
    status: string;
}

export interface Location {
    latitude?: number;
    longitude?: number;
}

export interface NoteHistory {
    noteCreatedDate: string; // YYYY-MM-DD
    noteCreatedAt: string;   // HH:mm:ss
    noteDetail: string;
}


export type DisplayCustomer = {
    id: string;
    name: string;
    customerCode: string;
    category: string;
    distance?: string;
    lastVisited?: string;
    pendingActivity?: string;
    image?: any;
    retailerImagePath?: string | null;
    address?: any;
    contact?: string | number;
    latitude?: number;
    longitude?: number;
    visitType: string;
    actualVisit: number;
    plannedVisit: number | null;
    noteHistory?: any[];
    activities?: any[];
    pdseCode?: string;
    outletDetails?: {outletStatus: string};
    outletStatus?: string;
    customerCategory?: string;
    lastOrderUpdated?: string;
    lastActivityUpdated?: string;
    lastNoteUpdated?: string;
    lastDemoUpdated?: string;
};

export type Visits = {
    todaySchedule: boolean;
    checkInDate: string; // ISO date string (YYYY-MM-DD)
}