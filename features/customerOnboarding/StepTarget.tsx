import FloatingLabelInput from "@/components/mobile/FloatiingLableInput";
import { useState } from "react";
import { LayoutAnimation } from "react-native";
import Expandable from "../customers/components/Expandable";

const StepTarget = () => {
  const [open, setOpen] = useState({
    slab: true,
    partGroup: false,
    valueKit: false,
  });

  const toggle = (k: keyof typeof open) => {
    LayoutAnimation.easeInEaseOut();
    setOpen((p) => ({ ...p, [k]: !p[k] }));
  };

  return (
    <>
      {/* Slab Based Target */}
      <Expandable
        title="Slab Based Target"
        open={open.slab}
        onToggle={() => toggle("slab")}
      >
        <FloatingLabelInput label="Target" value="" onChangeText={() => {}} />
        <FloatingLabelInput
          label="HHML Customer Category"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="GSTIN Category"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Invoice Type"
          value=""
          onChangeText={() => {}}
        />
      </Expandable>

      {/* Part Group Chain Rocket Kit Target */}
      <Expandable
        title="Part Group Chain Rocket Kit Target"
        open={open.partGroup}
        onToggle={() => toggle("partGroup")}
      >
        <FloatingLabelInput label="Target" value="" onChangeText={() => {}} />
        <FloatingLabelInput
          label="Chain Sprocket Kit Actual"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Current Achievement %"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Incentive Achieved"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Max Incentive Achievable"
          value=""
          onChangeText={() => {}}
        />
      </Expandable>

      {/* Value Kit Target */}
      <Expandable
        title="Value Kit Target"
        open={open.valueKit}
        onToggle={() => toggle("valueKit")}
      >
        <FloatingLabelInput label="Target" value="" onChangeText={() => {}} />
        <FloatingLabelInput
          label="Value Kit Actual"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Current Achievement %"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Incentive Achieved"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Max Incentive Achievable"
          value=""
          onChangeText={() => {}}
        />
      </Expandable>
    </>
  );
};

export default StepTarget;
