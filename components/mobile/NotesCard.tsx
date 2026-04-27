import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface NotesCardProps {
  date: string;
  time: string;
  txt: string;
}

/* -------------------------------------------------------------------------- */
/*                                NOTES CARD                                  */
/* -------------------------------------------------------------------------- */

const NotesCard = ({ date, time, txt }: NotesCardProps) => {
  return (
    <View style={styles.card}>
      <View style={styles.noteTiming}>
        <View style={styles.noteIconPill}>
          <Image
            source={require("../../assets/images/account-note.png")}
            style={styles.noteIcon}
          />
        </View>

        <View style={styles.timing}>
          <Text style={styles.subLabel}>
            {date} <Text style={styles.verticalLine}>|</Text> {time}
          </Text>
          <Text style={styles.noteText}>{txt}</Text>
        </View>
      </View>
      {/* <View>
        <Image
          source={require("../assets/images/arrow-right.png")}
          style={styles.arrow}
        />
      </View> */}
    </View>
  );
};

export default NotesCard;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

  },

  arrow: {
    height: 16,
    width: 16,
  },

  noteTiming: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  noteIconPill: {
    height: 40,
    width: 40,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },

  noteIcon: {
    height: 24,
    width: 24,
  },

  timing: {
    marginLeft: 15,
    flex: 1,
    flexShrink: 1,
  },

  subLabel: {
    color: appTheme.COLORS.color1E1E1E,
    marginTop: 2,
  },

  noteText: {
    marginTop: 4,
    fontSize: 14,
    flex: 1,
  },

  verticalLine: {
    color: appTheme.COLORS.colorDEDEDE,
  },
});
