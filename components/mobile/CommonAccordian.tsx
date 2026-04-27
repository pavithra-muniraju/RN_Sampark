
import { Image } from 'expo-image';
import React from 'react';
import { LayoutAnimation, Platform, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';
import appTheme, { COLORS } from '../../constants/theme';


type CommonAccordianProps = {
	title: string;
	children: React.ReactNode;
	expanded: boolean;
	onPress: () => void;
	style?: object;
	titleStyle?: object;
	contentStyle?: object;
};
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
const CommonAccordian: React.FC<CommonAccordianProps> = ({
	title,
	children,
	expanded,
	onPress,
	style = {},
	titleStyle = {},
	contentStyle = {},
}) => {
	const handlePress = () => {
		LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
		onPress();
	};

	return (
		<View style={[styles.container, style]}>
			<TouchableOpacity onPress={handlePress} style={styles.header} activeOpacity={0.7}>
				<Text style={[styles.title, titleStyle]}>{title}</Text>
				 <Image
                                source={require("../../assets/images/arrow-down2.png")}
                                style={styles.icon}
                              />
			</TouchableOpacity>
			{expanded && (
				<View style={[styles.content, contentStyle]}>
					{children}
				</View>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		marginVertical: 8,
		overflow: 'hidden',
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingVertical: 8,
	},
	title: {
	fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 12,
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
	},
	arrow: {
		fontSize: 18,
		color: COLORS.color8C8C8C,
		marginLeft: 8,
	},
	content: {
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderTopWidth: 1,
		borderTopColor: COLORS.colorE5E8EB,
	},
    icon: {
    width: 16,
    height: 16,
    marginLeft: 5,
  },
});

export default CommonAccordian;
