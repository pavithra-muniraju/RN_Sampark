import CommonHeader from "@/components/mobile/CommonHeader";
import appTheme from "@/constants/theme";
import { useAppDispatch, useAppSelector } from "@/hooks";
import {
    NotificationItem,
    useFetchNotificationsQuery,
    useMarkNotificationAsReadMutation,
} from "@/services/notifications.api";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { decrementUnreadCount, setUnreadCount } from "../../redux/slices/notificationSlice";
import DashboardCard from "../dashboard/components/DashboardCard";
import { formatName } from "../schedule/ScheduledVisitsScreen";

const NotificationCard = ({
    item,
    onPress,
}: {
    item: NotificationItem;
    onPress: () => void;
}) => {
    return (
        <TouchableOpacity onPress={onPress}>
            <DashboardCard>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    {!item.isMarked && <View style={styles.redDot} />}
                    <Text style={styles.notificationTitle}>{formatName(item.type)}</Text>
                </View>

                <Text style={styles.notificationSubtitle}>{item.message}</Text>

                <Text style={styles.dateText}>
                    {new Date(item.dateTime).toLocaleString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                    })}, {new Date(item.dateTime).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    })}
                </Text>
            </DashboardCard>
        </TouchableOpacity>
    );
};

const NotificationsScreen = () => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user);
    const userCode = user?.user_code ?? '' // fallback for testing

    // ✅ QUERY
    const { data, refetch, isFetching, isLoading } = useFetchNotificationsQuery(
        { userCode },
        {
            skip: !userCode,
        }
    );

    // ✅ MUTATION
    const [markAsRead] = useMarkNotificationAsReadMutation();

    // ✅ REFETCH ON SCREEN FOCUS
    useFocusEffect(
        useCallback(() => {
            if (userCode) {
                refetch();
            }
        }, [userCode, refetch])
    );

    // ✅ DIRECT ARRAY USAGE (NO DESTRUCTURING)
    const notifications: NotificationItem[] = useMemo(() => {
        if (!data?.body?.length) return [];

        return [...data.body].sort(
            (a, b) =>
                new Date(b.dateTime).getTime() -
                new Date(a.dateTime).getTime()
        );
    }, [data]);

    // ✅ HANDLE MARK AS READ
    const handleMarkAsRead = async (notificationId: number) => {
        try {
            const res = await markAsRead({
                userCode,
                notificationId,
            }).unwrap();

            if (res?.unreadCount) {
                dispatch(setUnreadCount(res.unreadCount));
            } else {
                dispatch(decrementUnreadCount()); // fallback
            }
            const role = user?.role == 'PDSE' ? 'pdse' : 'pdsm';
            router.replace(`/${role.toLowerCase()}/(tabs)`);

            refetch();
        } catch (err) {
            console.log("Error:", err);
        }
    };

    // ✅ MARK ALL
    const handleMarkAll = async () => {
        try {
            const res = await markAsRead({
                userCode,
                notificationId: -1,
                type: "ALL",
            }).unwrap();

            dispatch(setUnreadCount(res?.unreadCount ?? 0));

            refetch();
        } catch (err) {
            console.log("Error:", err);
        }
    };

    // ✅ PULL TO REFRESH
    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refetch();
        setIsRefreshing(false);
    };

    return (
        <View style={styles.container}>
            <CommonHeader
                title="Notifications"
                rightComponent={
                    <TouchableOpacity
                        style={[
                            styles.markAllButton,
                            { opacity: notifications.length ? 1 : 0.5 },
                        ]}
                        onPress={handleMarkAll}
                        disabled={!notifications.length}
                    >
                        <Text style={styles.markAllText}>
                            Mark All As Read
                        </Text>
                    </TouchableOpacity>
                }
            />

            <FlatList
                data={notifications}
                keyExtractor={(item) =>
                    item.notificationId.toString()
                }
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
                renderItem={({ item }) => (
                    <NotificationCard
                        item={item}
                        onPress={() => {
                            if (item?.isMarked) {
                                const role = user?.role == 'PDSE' ? 'pdse' : 'pdsm';
                                router.push(`/${role.toLowerCase()}/(tabs)`);
                                return;
                            }
                            handleMarkAsRead(item.notificationId)
                        }
                        }
                    />
                )}
                ListEmptyComponent={
                    !isLoading && !isFetching ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>
                                No new notifications
                            </Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1
    },

    markAllButton: {
        borderBottomWidth: 1,
        borderBottomColor: appTheme.COLORS.color1E1E1E,
    },

    markAllText: {
        fontSize: 14,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        color: appTheme.COLORS.color1E1E1E,
    },

    emptyContainer: {
        alignItems: "center",
        marginTop: 40,
    },

    emptyText: {
        fontSize: 14,
        color: "gray",
    },

    notificationTitle: {
        fontSize: 16,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        color: appTheme.COLORS.color1E1E1E,
    },

    notificationSubtitle: {
        fontSize: 14,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        color: appTheme.COLORS.color545454,
        marginTop: 8,
    },

    dateText: {
        fontSize: 12,
        color: "gray",
        marginTop: 6,
        textAlign: "right",
    },

    redDot: {
        height: 8,
        width: 8,
        borderRadius: 4,
        backgroundColor: appTheme.COLORS.colorAC2929,
    },
});