import { baseApi } from "@/services/baseApi";
import { encrypt } from "@/services/EncryptionHelper";
import { ApiConstant } from "./apiEndPoints";

const BaseURL =
    "https://hmcl-funapp-sampark-nprod-ci-01t-ayenaxayc7bhbaeg.centralindia-01.azurewebsites.net";

// ✅ TYPES
export type NotificationItem = {
    notificationId: number;
    message: string;
    type: string;
    isMarked: boolean;
    dateTime: string;
};

type FetchNotificationsResponse = {
    success: boolean;
    body: NotificationItem[];
};
type FetchNotificationsPayload = {
    userCode: string;
};

type MarkNotificationPayload = {
    userCode: string;
    notificationId: number;
    type?: 'SINGLE' | 'ALL';
};

export const NotificationsAPI = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchNotifications: builder.query<
            FetchNotificationsResponse,
            FetchNotificationsPayload
        >({
            query: (payload) => ({
                url: `${BaseURL}${ApiConstant.FETCH_NOTIFICATIONS}`,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),

        markNotificationAsRead: builder.mutation<
            any,
            MarkNotificationPayload
        >({
            query: (payload) => ({
                url: `${BaseURL}${ApiConstant.READ_NOTIFICATION}`,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),
    }),
});

export const {
    useFetchNotificationsQuery,
    useMarkNotificationAsReadMutation,
} = NotificationsAPI;