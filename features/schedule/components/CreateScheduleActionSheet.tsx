
import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import appTheme from "@/constants/theme";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";


/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface CreateScheduleActionSheetProps {
  visible: boolean;
  onClose: () => void;
  onEditSchedule: () => void;
  onCreateSchedule: () => void;
  onUploadSchedule: () => void;
  onDraftSchedules: () => void;
  onGroupLibrary: () => void;
}

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const CreateScheduleActionSheet = ({
  visible,
  onClose,
  onEditSchedule,
  onCreateSchedule,
  onUploadSchedule,
  onDraftSchedules,
  onGroupLibrary,
}: CreateScheduleActionSheetProps) => {
  if (!visible) return null;

  return (
    <EmptyModalComponent visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        <ScrollView contentContainerStyle={styles.container}>

          {/* <ActionItem
            icon={<Feather name="edit-2" size={22} color="#2E2E2E" />}
            title="Edit My Schedule"
            onPress={onEditSchedule}
          /> */}

          <ActionItem
            icon={
              <MaterialCommunityIcons
                name="calendar-plus"
                size={22}
                color="#2E2E2E"
              />
            }
            title="Create New Schedule"
            onPress={onCreateSchedule}
          />

          {/* <ActionItem
            icon={<Feather name="upload" size={22} color="#2E2E2E" />}
            title="Upload Schedule"
            onPress={onUploadSchedule}
          /> */}

          {/* <ActionItem
            icon={
              <MaterialCommunityIcons
                name="calendar-edit"
                size={22}
                color="#2E2E2E"
              />
            }
            title="Draft Schedules"
            onPress={onDraftSchedules}
          /> */}

          {/* <ActionItem
            icon={<Feather name="users" size={22} color="#2E2E2E" />}
            title="Group Library"
            onPress={onGroupLibrary}
          /> */}

        </ScrollView>
      </View>
    </EmptyModalComponent>
  );
};

export default CreateScheduleActionSheet;

/* -------------------------------------------------------------------------- */
/*                              ACTION ITEM                                   */
/* -------------------------------------------------------------------------- */

interface ActionItemProps {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
}

const ActionItem = ({ icon, title, onPress }: ActionItemProps) => {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.left}>
        {icon}
        <Text style={styles.title}>{title}</Text>
      </View>

      <Feather name="chevron-right" size={22} color="#8E8E8E" />
    </TouchableOpacity>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    minHeight: 150
  },

  container: {
    paddingVertical: 12,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 18,
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
  },

  title: {
    fontSize: 17,
    marginLeft: 14,
    color: "#2E2E2E",
    fontWeight: "500",
  },
});