
import Pill from "@/components/admin/ui/Pill";
import appTheme, { COLORS } from "@/constants/theme";
import { router } from "expo-router";
import { MapPin, MoreVertical, Phone, User } from "lucide-react-native";
import { useState } from "react";
import {
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Portal } from "react-native-paper";
import ActionMenuDropdown from "./ActionMenuDropdown";
import FeedbackModal from "./UI/FeedbackModal";

type Customer = {
  name: string;
  location: string;
  id: string;
  phone: string;
  subtype: string;
  pdse: string;
  status: "Approved" | "Pending" | "Rejected";
  lat?: number;
  lng?: number;
  archived?: boolean
};

type Props = {
  data: Customer[];
};

const UserIcon = User as any;
const MapPinIcon = MapPin as any;
const MoreVerticalIcon = MoreVertical as any;
const PhoneIcon = Phone as any;

/** ✅ Column layout */
const COLUMN_FLEX = {
  customer: 2,
  id: 1,
  contact: 1,
  subtype: 1,
  pdse: 1.2,
  status: 1,
  map: 0.7,
};

const ITEMS_PER_PAGE = 5;

export default function CustomerTableData({ data }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [archiveModalVisible, setarchiveModalVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null);
  const [selectedUser, setSelectedUser] = useState<Customer | null>(null);
  /** ✅ Pagination */
  const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);
  const [actionMenuUserId, setActionMenuUserId] = useState<string | null>(null);

  const paginatedData = data.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  /**  Open Google Maps */
  const showMap = async (cust: Customer) => {
    let url = "";

    if (cust.lat && cust.lng) {
      url = `geo:${cust.lat},${cust.lng}`;
    } else {
      const encoded = encodeURIComponent(cust.location);
      url = `geo:0,0?q=${encoded}`;
    }

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      Linking.openURL(url);
    } else {
      const fallback = `https://www.google.com/maps/search/?api=1&query=${cust.location}`;
      Linking.openURL(fallback);
    }
  };

  /** ✅ Status pill */
  const renderStatusPill = (status: string) => {
    switch (status?.toUpperCase()) {
      case "APPROVED":
        return (
          <Pill
            text="Approved"
            backgroundColor={appTheme.COLORS.colorE7FFEE}
            textColor={appTheme.COLORS.color1E1E1E}
            dotColor={appTheme.COLORS.color09AE35}
          />
        );
      case "REJECTED":
        return (
          <Pill
            text="Rejected"
            backgroundColor={appTheme.COLORS.colorFFE2E2}
            textColor={appTheme.COLORS.color1E1E1E}
            dotColor={appTheme.COLORS.colorAC2929}
          />
        );
      default:
        return (
          <Pill
            text="Pending"
            backgroundColor={appTheme.COLORS.colorFFFBE0}
            textColor={appTheme.COLORS.color1E1E1E}
            dotColor={appTheme.COLORS.colorFFE229}
          />
        );
    }
  };

  /** ✅ Row renderer */
  const renderItem = ({ item }: { item: Customer }) => {
    const isMenuOpen = actionMenuUserId === item.id;

    return (
      <View style={[styles.tableRow, isMenuOpen && { zIndex: 50 }]}>
        {/* CUSTOMER */}
        <Pressable style={[styles.cell, { flex: COLUMN_FLEX.customer }]}
          onPress={() => router.push(`/customers/all-customers/profile/${item.id}?tab=Profile`)}>
          <View >
            <View style={styles.tdCustomer}>
              {/* <View style={styles.userIcon}>
            <UserIcon size={14} color={appTheme.COLORS.color000000} />
          </View> */}
              <View style={styles.userIcon}>
                <User width={12} height={12} fill={COLORS.color1E1E1E} />
              </View>
              <View>
                <Text style={[styles.td, styles.bold]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.td} numberOfLines={1}>
                  {item.location}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>


        {/* ID */}
        <View style={[styles.cell, { flex: COLUMN_FLEX.id }]}>
          <Text style={styles.td} numberOfLines={1}>
            {item.id}
          </Text>
        </View>

        {/* CONTACT */}
        <View style={[styles.cell, { flex: 1.1 }]}>
          <View style={styles.colRow}>

            {/* <PhoneIcon size={14} color={appTheme.COLORS.color000000} /> */}

            <View style={styles.phoneIconBox}>
              <Phone
                width={14}
                height={14}
                fill={COLORS.color1E1E1E}
              />
            </View>
            <Text style={[styles.td, styles.phone]} numberOfLines={1}>
              {item.phone}
            </Text>
          </View>
        </View>

        {/* SUBTYPE */}
        <View style={[styles.cell, { flex: COLUMN_FLEX.subtype }]}>
          <Text style={styles.td} numberOfLines={1}>
            {item.subtype}
          </Text>
        </View>

        {/* PDSE */}
        <View style={[styles.cell, { flex: COLUMN_FLEX.pdse }]}>
          <Text
            style={[styles.td,]}

          >{item.pdse.split(",").join("\n")}

          </Text>
        </View>

        {/* STATUS */}
        <View style={[styles.cell, { flex: COLUMN_FLEX.status }]}>
          {renderStatusPill(item.status)}
        </View>

        {/* MAP */}
        <View style={[styles.cell, { flex: COLUMN_FLEX.map, zIndex: isMenuOpen ? 50 : 1 }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
            <TouchableOpacity onPress={() => showMap(item)}>
              <MapPinIcon size={16} color={appTheme.COLORS.color000000} />
            </TouchableOpacity>
            <Pressable
              onPress={(e) => {
                if (isMenuOpen) {
                  setActionMenuUserId(null);
                  setMenuPosition(null);
                  return;
                }

                const { pageX, pageY } = e.nativeEvent;

                setMenuPosition({ x: pageX, y: pageY });
                setActionMenuUserId(item.id);
              }}
            >
              <MoreVerticalIcon size={16} />
            </Pressable>


          </View>
        </View>


      </View>
    )
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.tableHeader}>
        <View style={[styles.cell, { flex: COLUMN_FLEX.customer }]}>
          <Text style={styles.th}>Customer Name</Text>
        </View>
        <View style={[styles.cell, { flex: COLUMN_FLEX.id }]}>
          <Text style={styles.th}>Customer ID</Text>
        </View>
        <View style={[styles.cell, { flex: COLUMN_FLEX.contact }]}>
          <Text style={styles.th}>Contact</Text>
        </View>
        <View style={[styles.cell, { flex: COLUMN_FLEX.subtype }]}>
          <Text style={styles.th}>Subtype</Text>
        </View>
        <View style={[styles.cell, { flex: COLUMN_FLEX.pdse }]}>
          <Text style={styles.th}>PDSE</Text>
        </View>
        <View style={[styles.cell, { flex: COLUMN_FLEX.status }]}>
          <Text style={styles.th}>Status</Text>
        </View>
        <View style={[styles.cell, { flex: COLUMN_FLEX.map }]}>
          <Text style={styles.th}>Map</Text>
        </View>
      </View>

      {/* LIST */}
      <FlatList
        data={paginatedData}
        keyExtractor={(item, index) => item.id || index.toString()}
        renderItem={renderItem}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />
      <Portal>
        <FeedbackModal
          visible={archiveModalVisible}
          variant="warning"
          title="Are you sure?"
          subtitle="This will Archive the Customer in archived list, including most of their profile information"
          onClose={() => {
            setarchiveModalVisible(false);
            setSelectedUser(null);
          }}
          onConfirm={() => {
            if (selectedUser) {
              selectedUser.archived = !selectedUser.archived;
            }
            setarchiveModalVisible(false);
            setSelectedUser(null);
          }}
        />
      </Portal>

      <Portal>
        {actionMenuUserId && menuPosition && (
          <>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => {
                setActionMenuUserId(null);
                setMenuPosition(null);
              }}
            />

            <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
              <View
                style={{
                  position: "absolute",
                  top: menuPosition.y,
                  left: menuPosition.x - 130,
                  zIndex: 9999,
                  elevation: 9999,
                }}
              >
                <ActionMenuDropdown
                  id={actionMenuUserId}
                  onClose={() => {
                    setActionMenuUserId(null);
                    setMenuPosition(null);
                  }}
                  onarchive={() => {
                    setActionMenuUserId(null);
                    setMenuPosition(null);
                    setSelectedUser(
                      data.find((u) => u.id === actionMenuUserId) || null
                    );
                    setarchiveModalVisible(true);
                  }}
                />
              </View>
            </View>
          </>
        )}
      </Portal>

      {/* PAGINATION */}
      <View style={styles.paginationContainer}>
        <Text style={styles.pageInfo}>
          Page {currentPage} of {totalPages}
        </Text>

        <View style={styles.paginationButtons}>
          <Text
            style={[
              styles.pageButton,
              currentPage === 1 && styles.disabled,
            ]}
            onPress={() =>
              currentPage > 1 && setCurrentPage(currentPage - 1)
            }
          >
            Prev
          </Text>

          <Text
            style={[
              styles.pageButton,
              currentPage === totalPages && styles.disabled,
            ]}
            onPress={() =>
              currentPage < totalPages && setCurrentPage(currentPage + 1)
            }
          >
            Next
          </Text>
        </View>
      </View>


    </View>
  );
}

/** STYLES */
const styles = StyleSheet.create({
  container: { flex: 1, },

  tableHeader: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderBottomWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  tableRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    alignItems: "center",
  },

  cell: {
    justifyContent: "center",
  },

  th: {
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color1E1E1E,
  },

  td: {
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    color: appTheme.COLORS.color1E1E1E,
  },

  bold: {
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },

  phone: {
    color: appTheme.COLORS.color545454,
  },

  tdCustomer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  colRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  userIcon:
  {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  phoneIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  pageInfo: {
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    marginHorizontal: 10
  },

  paginationButtons: {
    flexDirection: "row",
    gap: 12,
  },

  pageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    borderRadius: 6,
  },

  disabled: {
    opacity: 0.4,
  },
});