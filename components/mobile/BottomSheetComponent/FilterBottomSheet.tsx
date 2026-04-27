import { Strings } from "@/constants/Constant";
import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import appTheme, { FONT_FAMILY } from "../../../constants/theme";
import { deviceWidth } from "../../../utilities/dimensions";
import CommonAccordian from "../CommonAccordian";
import { EmptyModalComponent } from "../EmptyModalComponent";

/* -------------------------------------------------------------------------- */
/* TYPES */
/* -------------------------------------------------------------------------- */

type FilterType = "radio" | "checkbox" | "dropdown";

export type FilterSection = {
  title: string;
  type: FilterType;
  options: string[];
  dropdownOptions?: string[];
  dropdownOptionsType?: FilterType;
};

type SelectedFilters = {
  [sectionTitle: string]: string | string[] | null | Option;
};

type Props = {
  visible: boolean;
  filterConfig: FilterSection[];
  onClose: () => void;
  onApply: (selected: SelectedFilters) => void;
  appliedFilters?: SelectedFilters;
};
type Option = {
  title: string;
  option: string[];
};
/* -------------------------------------------------------------------------- */

const FilterBottomSheet = ({
  visible,
  onClose,
  onApply,
  filterConfig,
  appliedFilters = {},
}: Props) => {
  console.log(filterConfig)
  const buildInitial = (): SelectedFilters => {
    const initial: SelectedFilters = {};
    filterConfig.forEach((section) => {
      initial[section.title] = (section.type === "radio" || section.type === "dropdown") ? null : [];
    });
    return initial;
  };

  const [selected, setSelected] = useState<SelectedFilters>(buildInitial());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  console.log(selected)
  /* ----------------------------- LIFECYCLE ----------------------------- */
  useEffect(() => {
    if (visible) {
      const initial = buildInitial();

      const merged: SelectedFilters = { ...initial };
      console.log(appliedFilters, "appliedFilters");

      if (appliedFilters) {
        Object.keys(appliedFilters).forEach((key) => {
          merged[key] = appliedFilters[key];
        });
      }
      setSelected(merged);
      setActiveIndex(0);
    }
  }, [visible]); // ✅ ADD THIS

  /* ------------------------------ ACTIONS ------------------------------- */
  const toggleOption = (
    sectionTitle: string,
    option: string | Option,
    type: FilterType,
    dropdownOptions?: string | undefined,
    parentFilterType?: FilterType
  ) => {
    setSelected((prev) => {
      const copy = { ...prev };

      if (type === "radio") {
        copy[sectionTitle] = copy[sectionTitle] === option ? null : option;
      }
      else if (type === "dropdown") {
        copy[sectionTitle] = copy[sectionTitle]?.title === option
          ? null
          : {
            "title": option,
            "option": []
          };
      }
      else if (type === "checkbox" && parentFilterType === "dropdown") {
        const arr: string[] = (copy[sectionTitle])?.hasOwnProperty("option")
          ? [...(copy[sectionTitle]?.option as string[])]
          : [];
        const index = arr.indexOf(dropdownOptions);
        if (index === -1) {
          arr.push(dropdownOptions);
        } else {
          arr.splice(index, 1);
        }

        copy[sectionTitle] = {
          ...copy[sectionTitle],
          option: arr,
        };
      }
      else {
        const arr: string[] = Array.isArray(copy[sectionTitle])
          ? [...(copy[sectionTitle])]
          : [];

        const index = arr.indexOf(option);
        if (index === -1) {
          arr.push(option);
        } else {
          arr.splice(index, 1);
        }

        copy[sectionTitle] = arr;
      }
      return copy;
    });
  };

  const handleClear = () => {
    setSelected(buildInitial());
  };

  const handleApply = () => {
    onApply(selected);
  };

  const activeSection = filterConfig[activeIndex];

  return (
    <EmptyModalComponent visible={visible} onClose={onClose} scrollEnabled maxHeight="88%">
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{Strings.FILTERS}</Text>
          <TouchableOpacity onPress={onClose}>
            <Image
              source={require("../../../assets/images/filter-close-circle.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        {/* Body */}
        <View style={styles.contentRow}>
          <View style={styles.leftNav}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {filterConfig.map((section, index) => {
                const active = index === activeIndex;
                return (
                  <TouchableOpacity
                    key={section.title}
                    onPress={() => setActiveIndex(index)}
                    style={[styles.leftItem, active && styles.leftItemActive]}
                  >
                    <View style={[styles.leftIndicator, active && styles.leftIndicatorActive]} />
                    <Text style={[styles.leftLabel, active && styles.leftLabelActive]}>
                      {section.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.rightContent}>
            {activeSection.title === "Last Dispatch" && (
              <Text style={styles.dispatchTile}>No Dispatch in :</Text>
            )}

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {activeSection.options.map((option) => {
                const currentValue = selected[activeSection.title];
                const isSelected =
                  (activeSection.type === "radio" || activeSection.type === "dropdown")
                    ? currentValue === option : Array.isArray(currentValue) && currentValue.includes(option)
                if (activeSection.type === "dropdown") {
                  return (
                    <CommonAccordian
                      title={option}
                      key={option}
                      expanded={currentValue?.title === option}
                      onPress={() => toggleOption(activeSection?.title, option, activeSection?.type)}
                    >
                      {activeSection?.dropdownOptions?.map((dropOption) => {
                        const dropIsSelected =
                          Array.isArray(currentValue?.option) && currentValue?.option?.includes(dropOption);
                        return (
                          <TouchableOpacity
                            key={dropOption}
                            onPress={() => toggleOption(activeSection?.title, option, activeSection?.dropdownOptionsType, dropOption, activeSection?.type)}
                            style={styles.optionRow}
                          >
                            <View style={[styles.checkbox, dropIsSelected && styles.checkboxChecked]}>
                              {dropIsSelected && <Feather name="check" size={16} color="#fff" />}
                            </View>
                            <Text style={styles.optionText}>{dropOption}</Text>
                          </TouchableOpacity>
                        );
                      })}

                    </CommonAccordian>
                  )
                }
                else {
                  return (
                    <TouchableOpacity
                      key={option}
                      onPress={() => toggleOption(activeSection.title, option, activeSection.type)}
                      style={styles.optionRow}
                    >
                      {activeSection.type === "checkbox" ? (
                        <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                          {isSelected && <Feather name="check" size={16} color="#fff" />}
                        </View>
                      ) : (
                        <View style={[styles.radio, isSelected && styles.radioChecked]}>
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                      )}

                      <Text style={styles.optionText}>{option}</Text>
                    </TouchableOpacity>
                  );
                }

              })}
            </ScrollView>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.clearText}>{Strings.CLEAR_ALL}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyText}>{Strings.APPLY}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default FilterBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },

  sheet: {
    // width: "100%",
    // maxHeight: "88%",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 15,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },

  headerTitle: {
    fontSize: 20,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  closeIcon: {
    width: 24,
    height: 24,
  },

  contentRow: {
    flexDirection: "row",
    minHeight: 360,
  },

  leftNav: {
    width: deviceWidth * 0.35,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  leftItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  leftItemActive: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },

  leftIndicator: {
    width: 4,
    height: 48,
    marginRight: 12,
    borderRadius: 3,
    backgroundColor: "transparent",
  },

  leftIndicatorActive: {
    backgroundColor: appTheme.COLORS.colorAC2929,
  },

  leftLabel: {
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 10,
    fontWeight: "600",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  leftLabelActive: {
    color: appTheme.COLORS.color1E1E1E,
  },

  rightContent: {
    flex: 1,
    paddingLeft: 20,
    paddingRight: 18,
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },

  optionText: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginLeft: 12,
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#BFBFBF",
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: "#1E1E1E",
    borderColor: "#1E1E1E",
  },

  checkMark: {
    color: "#fff",
    fontSize: 12,
  },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 12,
    borderWidth: 1.25,
    borderColor: appTheme.COLORS.color1E1E1E,
    alignItems: "center",
    justifyContent: "center",
  },

  radioChecked: {
    borderColor: "#1E1E1E",
  },

  radioDot: {
    width: 12.5,
    height: 12.5,
    borderRadius: 6.25,
    backgroundColor: "#1E1E1E",
  },

  footer: {
    flexDirection: "row",
    padding: 18,
    paddingBottom: 8,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: appTheme.COLORS.colorEEEEEE,
  },

  clearButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  clearText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  applyButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: appTheme.COLORS.color1E1E1E,
    alignItems: "center",
    justifyContent: "center",
  },

  applyText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  dispatchTile: {
    fontSize: 14,
    fontWeight: '600',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont,
    marginTop: 10,
  },
});
