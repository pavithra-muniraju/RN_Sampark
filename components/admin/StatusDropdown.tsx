import appTheme from "@/constants/theme";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { DimensionValue, Pressable, StyleSheet, Text, View } from "react-native";

const ChevronDownIcon = ChevronDown as any;
const ChevronUpIcon = ChevronUp as any;

interface StatusDropdownProps {
  selectedStatus: string;
  onSelect: (status: string) => void;
  width?: DimensionValue; 
}

const OPTIONS = ["All", "Approved", "Pending", "Rejected"];

export default function StatusDropdown({ selectedStatus, onSelect, width = '100%' }: Readonly<StatusDropdownProps>) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (status: string) => {
    onSelect(status);
    setIsOpen(false);
  };

  const renderContent = (status: string) => {
    if (status === "All") {
      return <Text style={styles.textAll}>All</Text>;
    }

    let bgColor = appTheme.COLORS.colorFFFFFF;
    let dotColor = appTheme.COLORS.color1E1E1E;
    let textColor = appTheme.COLORS.color1E1E1E;

    if (status === "Approved") {
      bgColor = appTheme.COLORS.colorE7FFEE;
      dotColor = appTheme.COLORS.color09AE35;
      textColor = appTheme.COLORS.color1E1E1E;
    } else if (status === "Pending") {
      bgColor = appTheme.COLORS.colorFFFBE0;
      dotColor = appTheme.COLORS.colorFFE229; 
      textColor = appTheme.COLORS.color1E1E1E; 
    } else if (status === "Rejected") {
      bgColor = appTheme.COLORS.colorFFE2E2;
      dotColor = appTheme.COLORS.colorAC2929;
      textColor = appTheme.COLORS.color1E1E1E;
    }

    return (
      <View style={[styles.pill, { backgroundColor: bgColor }]}>
        <View style={[styles.pillDot, { backgroundColor: dotColor }]} />
        <Text style={[styles.pillText, { color: textColor }]}>{status}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { width }]}>
      
      {/* DROPDOWN TRIGGER */}
      <Pressable style={styles.triggerBox} onPress={() => setIsOpen(!isOpen)}>
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          {renderContent(selectedStatus)}
        </View>
        {isOpen ? (
          <ChevronUpIcon size={12} color={appTheme.COLORS.color1E1E1E} /> // Scaled from 16
        ) : (
          <ChevronDownIcon size={12} color={appTheme.COLORS.color1E1E1E} /> // Scaled from 16
        )}
      </Pressable>

      {/* DROPDOWN MENU POPOVER & OVERLAY */}
      {isOpen && (
        <>
          {/* 👉 ISSUE #12 FIX: Invisible overlay to catch outside clicks */}
          <Pressable 
            style={styles.overlay} 
            onPress={() => setIsOpen(false)} 
          />
          
          <View style={styles.dropdownMenu}>
            {OPTIONS.map((item, index) => {
              const isSelected = selectedStatus === item;
              const isLast = index === OPTIONS.length - 1;
              
              return (
                <Pressable
                  key={item}
                  style={[styles.dropdownItem, isLast && { borderBottomWidth: 0 }]}
                  onPress={() => handleSelect(item)}
                >
                  {/* Custom Radio Button matching Figma */}
                  <View style={styles.radioOuter}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  
                  {renderContent(item)}
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 1000, // Ensures the dropdown renders above the table below it
  },
  triggerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 8,
    padding: 8, 
    paddingLeft:13,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  
  overlay: {
    position: 'fixed', 
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999, // Sits right behind the dropdownMenu (1000)
    cursor: 'default',
  } as any,

  dropdownMenu: {
    position: 'absolute',
    top: 35, // Scaled from 48
    right: 0, 
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 6, // Scaled from 8
    paddingVertical: 4, // Scaled from 6
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: 3 }, // Scaled from 4
    shadowOpacity: 0.1,
    shadowRadius: 9, // Scaled from 12
    elevation: 5,
    zIndex: 1000, 
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 28, // Scaled from 39
    paddingHorizontal: 9, // Scaled from 12
    borderBottomWidth: 0.5,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
    gap: 7, // Scaled from 10
  },
  radioOuter: {
    width: 12, // Scaled from 16
    height: 12, // Scaled from 16
    borderRadius: 6, // Scaled from 8
    borderWidth: 1,
    borderColor: appTheme.COLORS.color8C8C8C, 
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  radioInner: {
    width: 6, // Scaled from 8
    height: 6, // Scaled from 8
    borderRadius: 3, // Scaled from 4
    backgroundColor: appTheme.COLORS.color1E1E1E, 
  },

  textAll: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color8C8C8C,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular, 
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4, // Scaled from 6
    paddingHorizontal: 8, 
    paddingVertical: 5, 
    borderRadius: 30, 
  },
  pillDot: {
    width: 6, // Scaled from 6
    height: 6, // Scaled from 6
    borderRadius: 4, // Scaled from 3
  },

  pillText: {
    fontSize: appTheme.SIZES.fontSizeXS, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
});