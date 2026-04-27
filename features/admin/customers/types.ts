export interface TeamMember {
    teamCode: string | null;
    teamName: string | null;
    teamRole: string;
}

export type FormData = {
    customerDetails: {
        id: string,
        customerCategory: string;
        subType: string;
        customerName: string;
        mobileNumber: string;
        email: string;
        gstNumber: string;
        hgpdPdCode: string | null;
        gstCategory: string;
        customerPhotoUri: string | null;
        customerPhotoUrl: string;
        fosterRetailer: string;
    };
    address: {
        building: string;
        locality: string;
        taluka: string;
        city: string;
        district: string;
        distance: string;
        state: string;
        pincode: string;
        latitude: number | null;
        longitude: number | null;
    };
    assignment: {
        routeCode: string;
        pdseCode: string | null;
        pdsmCode: number;
        pdseName: string;
    };
    primaryContact: {
        associateCustomers: string;
        primaryContactPerson: string;
        primaryContactPhotoUri: string | null;
    };
};
