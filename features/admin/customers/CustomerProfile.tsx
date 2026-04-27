import { COLORS, FONT_FAMILY, SIZES } from "@/constants/theme";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import ProfileHeader from "./components/ProfileHeader";
import ProfileSidebar, { PROFILE_TABS } from "./components/ProfileSidebar";
import ActivityHistoryTab from "./tabs/ActivityHistoryTab";
import AssignedTeamTab from "./tabs/AssignedTeamTab";
import CustomerInfoTab from "./tabs/CustomerInfoTab";
import OrdersTab from "./tabs/OrdersTab";
import ScheduleTab from "./tabs/ScheduleTab";
import SchemesTab from "./tabs/SchemesTab";

interface CustomerProfileProps {
  customerId: string;
}

export default function CustomerProfile({ customerId }: CustomerProfileProps) {

      // 1. Read the tab from the URL parameters (e.g., ?tab=Activity History)
      const params = useLocalSearchParams();
      const activeTab = (params.tab as string) || PROFILE_TABS[0]; // Default to first tab if none in URL
    
      // 2. Instead of setting local state, we update the URL parameter
      const handleTabChange = (newTab: string) => {
        router.setParams({ tab: newTab });
      };

      
        const renderActiveTabContent = () => {
          switch (activeTab) {
            case 'Profile':
              return <CustomerInfoTab />;
            case 'Assigned Team': 
              return <AssignedTeamTab />;
            case 'Schemes':
              return <SchemesTab />;
            case 'Orders':
              return <OrdersTab />;
            case 'Schedule':
              return <ScheduleTab />;
            case 'Activity History':
              return <ActivityHistoryTab />;
            default:
              // Fallback for Assigned Customers or any other undefined tabs
              return (
                <View style={styles.placeholderContainer}>
                  <Text style={styles.placeholderText}>{activeTab} is under construction</Text>
                </View>
              );
          }
        };
      

    return (
        <View style={styles.container}>
              <ProfileHeader 
                customerId={customerId}
                name="Rose Auto Spares"
                role="Retailer"
                status="Approved"
                phNo="9678765678"
                location="Delhi"
              />
        
              <View style={styles.contentLayout}>
                <ProfileSidebar activeTab={activeTab} onTabChange={handleTabChange} />
                
                <View style={styles.mainContent}>
                  {renderActiveTabContent()}
                </View>
              </View>
            </View>
    )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 9, // Scaled from 12
    paddingBottom:0,
    backgroundColor: COLORS.colorF4F8FC,
  },
  contentLayout: {
    flexDirection: 'row',
    gap: 9, // Scaled from 24
    flex: 1,
  },
  mainContent: {
    flex: 1,
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 6, // Scaled from 8
    padding: 18, // Scaled from 24
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // 👉 Mapped L (18px) to S (13px)
  placeholderText: {
    fontSize: SIZES.fontSizeS, 
    color: COLORS.color8C8C8C,
    fontFamily: FONT_FAMILY.archivoRegular,
  }
});