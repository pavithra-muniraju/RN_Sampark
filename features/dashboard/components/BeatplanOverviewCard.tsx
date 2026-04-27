
import appTheme from "@/constants/theme";
import DonutChart from "@/features/dashboard/components/DonutChart";
import ViewDetailsButton from "@/features/dashboard/components/ViewDetailsButton";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

const COLORS = {
  card: "#FFF",
  green: "#16A34A",
  red: "#B91C1C",
  yellow: "#FACC15",
  text: "#111",
  lightGray: "#E5E7EB",
  blueBg: "#DCE6F1",
};

interface Props {
  scheduled: number;
  completed: number;
  notVisited: number;
  verified: number;
  unverified: number;
  adherenceRate: number;
  onViewDetails: () => void;
}

const BeatplanOverviewCard = ({
  scheduled,
  completed,
  notVisited,
  verified,
  unverified,
  adherenceRate,
  onViewDetails,
}: Props) => {

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Visits Overview</Text>

      <View style={styles.row}>
        <View style={{ alignItems: "center" }}>
          {/* <CircularProgress percent={percent} color={COLORS.green} /> */}
          <DonutChart
                values={[
                    { value: completed, color: appTheme.COLORS.color09AE35 },
                    { value: notVisited, color: appTheme.COLORS.colorAC2929 },
                ]}
                total={scheduled}
                centerText={scheduled.toString()}
                centerSubText="Scheduled Visits"
            />
        </View>

        <View style={{ gap: 24}}>
          <Legend color={appTheme.COLORS.color09AE35} label="Visits Completed" value={completed} />
          <Legend color={appTheme.COLORS.colorAC2929} label="Not Visited" value={notVisited} />
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.subHeading}>
        out of {completed} visits, you have :
      </Text>

      <View style={styles.statRow}>
        <VisitStatBox
          title={`${verified} visits`}
          subtitle="GPS Verified"
          color={appTheme.COLORS.color09AE35}
          icon="checkmark-circle"
        />
        <VisitStatBox
          title={`${unverified} visits`}
          subtitle="Unverified"
          color={'#FFE229'}
          icon="alert-circle"
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.adherenceRateText}>
          Schedule Adherence rate:{" "}
          <Text style={styles.adherenceRateValue}>{adherenceRate}%</Text>
        </Text>
        <ViewDetailsButton onPress={onViewDetails} />
      </View>
    </View>
  );
};

const Legend = ({ color, label, value }: { color: string; label: string; value: number }) => (
  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
    <View style={{ width: 8, height: 8, borderRadius: 22, backgroundColor: color, marginRight: 8 }} />
    <Text style={{ fontSize: 12, fontFamily: appTheme.FONT_FAMILY.archivoFont, color: appTheme.COLORS.color545454 }}>
      {label} <Text style={{ fontWeight: "700", color: appTheme.COLORS.color1E1E1E }}>{value}</Text>
    </Text>
  </View>
);

const VisitStatBox = ({ title, subtitle, color, icon }: { title: string; subtitle: string; color: string; icon: string }) => (
  <View style={styles.statBox}>
    <Text style={styles.statTitle}>{title}</Text>
    
    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4, gap: 4 }}>
    <Text style={styles.statsSubTitle}>{subtitle}</Text>
    <Ionicons name={icon as any} size={13} color={color} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    marginBottom: 16
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: 'center'
  },
  centerText: {
    textAlign: "center",
    marginTop: 8
  },
  divider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginVertical: 16
  },
  subHeading: {
    fontSize: 12,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 12,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  statBox: {
    width: "48%",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },
  statTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    fontWeight: "700",
  },
  statsSubTitle: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  footer: {
    marginTop: 16,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    padding: 12,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  adherenceRateText: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  adherenceRateValue: {
    fontSize: 12,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
});

export default BeatplanOverviewCard;
