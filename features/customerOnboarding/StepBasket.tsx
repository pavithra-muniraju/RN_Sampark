import FloatingLabelInput from "@/components/mobile/FloatiingLableInput";
import { useState } from "react";
import { LayoutAnimation } from "react-native";
import Expandable from "../customers/components/Expandable";

const StepBasket = () => {
  const [open, setOpen] = useState({
    b1: true,
    b2: false,
  });

  const toggle = (k: keyof typeof open) => {
    LayoutAnimation.easeInEaseOut();
    setOpen((p) => ({ ...p, [k]: !p[k] }));
  };

  return (
    <>
      {/* Basket 1 */}
      <Expandable
        title="Basket 1"
        open={open.b1}
        onToggle={() => toggle("b1")}
      >
        <FloatingLabelInput label="Target" value="" onChangeText={() => {}} />
        <FloatingLabelInput
          label="Basket 1 Actual"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Clutch Actual"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Clutch Assembly Kit Actual"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Piston Ring Kit Actual"
          value=""
          onChangeText={() => {}}
        />
        <FloatingLabelInput
          label="Max Incentive Achievable"
          value=""
          onChangeText={() => {}}
        />
      </Expandable>

      {/* Basket 2 */}
      <Expandable
        title="Basket 2"
        open={open.b2}
        onToggle={() => toggle("b2")}
      >
        <FloatingLabelInput label="Target" value="" onChangeText={() => {}} />
        <FloatingLabelInput
          label="Basket 2 Actual"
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

export default StepBasket;
