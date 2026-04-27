import React from "react";
import { Text, TextProps } from "react-native";

interface HighlightTextProps extends TextProps {
  text: string;
  highlight: string;
  style?: any;
  highlightStyle?: any;
}

export const HighlightText = ({ text, highlight, style, highlightStyle, ...props }: HighlightTextProps) => {
  if (!highlight) return <Text style={style} {...props}>{text}</Text>;

  const regex = new RegExp(`(${highlight})`, "gi");
  const parts = text.split(regex);

  return (
    <Text style={style} {...props}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <Text key={i} style={[highlightStyle, style]}>
            {part}
          </Text>
        ) : (
          <Text key={i}>{part}</Text>
        )
      )}
    </Text>
  );
};
