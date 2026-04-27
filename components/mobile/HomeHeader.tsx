import appTheme from "@/constants/theme";
import { useAppSelector } from "@/hooks";
import { getName } from "@/services/authStorage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BellIcon from "../../assets/images/svg/BellIcon.svg";
import SearchIcon from "../../assets/images/svg/SearchIcon.svg";
/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface Props {
  onSearchPress: () => void;
  onProfilePress: () => void;
  showCartIcon?: boolean;
};

/* -------------------------------------------------------------------------- */

const HomeHeader = ({
  onSearchPress,
  onProfilePress,
  showCartIcon = false,
}: Props) => {
  const [name, setName] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const user = useAppSelector((state) => state.auth.user);
  const role = user?.role == 'PDSE' ? 'pdse' : 'pdsm';
  const unreadCount = useAppSelector(
    (state) => state.notifications.unreadCount
  );

  useEffect(() => {
    (async () => {
      const userName = await getName();
      setName(userName);
    })();
  }, []);

  const handleSearchPress = () => {
    if (isPressed) return;

    setIsPressed(true);
    onSearchPress?.();

    setTimeout(() => {
      setIsPressed(false);
    }, 1000);
  };

  return (
    <View style={styles.headerBox}>
      <View style={styles.profileContainer}>
        <TouchableOpacity onPress={onProfilePress}>
          <Image
            source={require("../../assets/images/user.jpg")}
            style={styles.profile}
          />
        </TouchableOpacity>

        <Text style={styles.greeting} numberOfLines={1}
          ellipsizeMode="tail"
        >Hi {name}!</Text>
      </View>

      <View style={styles.rightIcons}>
        <TouchableOpacity
          style={[
            styles.iconBtn,
            isPressed && { opacity: 0.5, marginLeft: 0 } // optional visual feedback
          ]}
          onPress={handleSearchPress}
          disabled={isPressed}
        >
          <SearchIcon width={22} height={22} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push(`/${role}/(stack)/notifications/notifications-screen`)}>
          <BellIcon width={22} height={22} />
          {unreadCount > 0 && <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{unreadCount}</Text>
          </View>}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HomeHeader;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({

  headerBox: {
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // flex: 1
    marginTop: 10
  },

  profileContainer: {
    flexDirection: "row",
    alignItems: "center",
    // marginTop: 10,
    flex: 1,
    minWidth: 0,
  },

  profile: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorD9D9D9,
    borderRadius: 16,
  },

  greeting: {
    fontSize: 18,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 10,
    flexShrink: 1,
  },

  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 20,
  },

  iconBtn: {
    // marginLeft: 20,

  },

  icon: {
    width: 22,
    height: 22,
  },

  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "red",
    position: "absolute",
    right: -2,
    top: -2,
  },

  countBadge: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    position: "absolute",
    right: -8,
    top: -4,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    backgroundColor: "#AC2929",
  },
  countBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: "bold",
  },
});