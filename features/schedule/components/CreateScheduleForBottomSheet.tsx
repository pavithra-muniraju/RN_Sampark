
import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import appTheme from "@/constants/theme";
import { getName, getPdseCode, getRole } from "@/services/authStorage.native";
import { useFetchPdsmTeamMutation } from "@/services/fetchPdsmTeam";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";


/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export type scheduleUserOption = {
  id: string;
  name: string;
  role?: string;
};

interface CreateScheduleForBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: (value?: TeamMember, team?: TeamMember[]) => void;
}

interface TeamMember {
  teamCode: string | null;
  teamName: string | null;
  teamRole: string;
}

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const CreateScheduleForBottomSheet = ({
  visible,
  onClose,
  onApply,
}: CreateScheduleForBottomSheetProps) => {
  const [selected, setSelected] = useState<TeamMember | null>(null);
  const [fetchPdsmTeam, { isLoading }] = useFetchPdsmTeamMutation();
  const [team, setTeam] = useState<TeamMember[]>([]);

    useEffect(() => {
      if(visible){
        getPdsmTeam();
      }
  }, [visible])

  if (!visible) return null;


const getPdsmTeam = async () => {
    try {
      const pdseCode = await getPdseCode();
      const role = await getRole();

      const res = await fetchPdsmTeam({
        userCode: pdseCode,
        role,
        fetchType: "child",
      }).unwrap();

      const flattenTeam = (users: any[]): any[] => {
        let result: any[] = [];

        users.forEach((user) => {
          result.push({
            teamCode: user.teamCode,
            teamName: user.teamName,
            teamRole: user.teamRole,
          });

          if (user.teamUsers?.length) {
            result = result.concat(flattenTeam(user.teamUsers));
          }
        });

        return result;
      };

      if (res?.success) {
        const normalizedTeam = flattenTeam(res.teamUsers || []);
        console.log("FULL TEAM--", normalizedTeam);

            const me: TeamMember = {
        teamCode: pdseCode,
        teamName: await getName(),
        teamRole: "(Me)",
      };
      
      setTeam([me, ...normalizedTeam]);
      }
    } catch (error) {
      console.log("TEAM ERROR:", error);
    }
  };

  return (
    <EmptyModalComponent visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Create Schedule For</Text>

          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close-circle" size={30} color={appTheme.COLORS.color545454} />
          </TouchableOpacity>
        </View>

        <View style={styles.separator} />

        {/* Options */}
        <ScrollView contentContainerStyle={styles.content}>
          {!team.length && isLoading && (
            <ActivityIndicator size={24} color={appTheme.COLORS.color1E1E1E} style={{ marginTop: 20 }} />
          )}
          {team.map(item => {
            const isSelected = selected?.teamCode === item.teamCode;

            return (
              <TouchableOpacity
                key={item.teamCode}
                style={styles.optionRow}
                activeOpacity={0.8}
                onPress={() => setSelected(item)}
              >
                <MaterialIcons name={isSelected ? 'radio-button-on' : 'radio-button-off'} size={30} color={appTheme.COLORS.color1E1E1E} />

                <View style={styles.textContainer}>
                  <Text style={styles.optionText}>{item.teamName}</Text>

                  {item.teamRole.length > 0 && item.teamRole != null && (
                    <Text style={styles.roleText}>{item.teamRole}</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.applyBtn, !selected && { opacity: 0.5 }]}
            disabled={!selected}
            onPress={() => {
              if (selected) {
                onApply(selected, team);
                onClose();
              }
            }}
          >
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default CreateScheduleForBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
  },

  closeIcon: {
    width: 24,
    height: 24,
  },

  separator: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
  },

  content: {
    paddingHorizontal: 18,
    paddingVertical: 10,
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },

  textContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 14,
  },

  optionText: {
    fontSize: 15,
    color: appTheme.COLORS.color545454,
  },

  roleText: {
    fontSize: 13,
    color: appTheme.COLORS.color09AE35,
    marginLeft: 6,
  },

  radioIcon: {
    width: 20,
    height: 20,
  },

  footer: {
    paddingVertical: 8,
    paddingHorizontal: 18,
  },

  applyBtn: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  applyText: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "600",
  },
});