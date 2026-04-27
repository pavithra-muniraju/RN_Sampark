import appTheme from "@/constants/theme";
import { useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";

const CUSTOMER_INFO_DATA = [
    { id: '1', label: 'ID', value: '258033' },
    { id: '2', label: 'Email', value: '-' },
    { id: '3', label: 'Emp-Role ID', value: '500657' },
    { id: '4', label: 'Mobile', value: '7985372139' },
    { id: '5', label: 'Role', value: 'Manager' },
    { id: '6', label: 'GST Category', value: 'Unregistered' },
    { id: '7', label: 'HGPD/PD Code', value: '30008-03-RC-675' },
    { id: '8', label: 'GST Number', value: '27ABCDE1234F1Z5' },
];

const ADDRESS_DATA = [
    { id: '1', label: 'Pincode', value: '122001' },
    { id: '2', label: 'Distance (KMs)*', value: '-' },
    { id: '3', label: 'Shop No./Building Name/ Floor/ street*', value: 'Shop number 22, Sai Vikas lane' },
    { id: '4', label: 'Locality', value: 'Sector 52' },
    { id: '5', label: 'Taluka', value: 'Gurugram' },
    { id: '6', label: 'City', value: 'Gurugram' },
    { id: '7', label: 'District', value: 'Gurugram' },
    { id: '8', label: 'State', value: 'Haryana' },
];

const PRIMARY_CONTACT_DATA = [
    { id: '1', label: 'Associate Customers', value: 'Joginder Yadav' },
    { id: '2', label: 'Primary Contact Person Photo', value: 'Image 03.jpg', type: 'image', size: '84KB' },
    { id: '3', label: 'Primary Contact Person', value: 'Joginder Yadav' },
];

export default function CustomerInfoTab() {
    const [innerTab, setInnerTab] = useState<'info' | 'address' | 'contact'>('info');

    const [dataToRender, setDataToRender] = useState(CUSTOMER_INFO_DATA);

    const handleTabChange = (tab: 'info' | 'address' | 'contact') => {
        setInnerTab(tab);
        if (tab === 'info') {
            setDataToRender(CUSTOMER_INFO_DATA);
        } else if (tab === 'address') {
            setDataToRender(ADDRESS_DATA);
        } else if (tab === 'contact') {
            setDataToRender(PRIMARY_CONTACT_DATA);
        }
    };

    const renderItem = ({ item }: { item: { label: string, value: string, type?: string, size?: string } }) => (
        <View style={[styles.dataBox, innerTab === 'contact' && {marginBottom: -15}]}>
            <Text style={styles.label}>{item.label}</Text>
            {item.type === 'image' ? (
                <View style={styles.fileRow}>
                    <Image resizeMode="cover" source={require("../../../../assets/images/user.jpg")} style={styles.thumbnail} />

                    <View style={{ flex: 1 }}>
                        <Text style={styles.fileName} numberOfLines={1}>
                            {item.value}
                        </Text>
                        <Text style={styles.fileSize}>{item.size}</Text>
                    </View>
                </View>
                // <Image source={require("../../../../assets/images/Logo2.png")} alt="No Image" style={styles.image} />
            ) : (
                <Text style={styles.value}>{item.value}</Text>
            )}
        </View>
    );
    return (
        <View style={styles.container}>
            <View style={styles.tabHeader}>
                <Pressable onPress={() => { handleTabChange('info') }} style={styles.tabBtn}>
                    <Text style={[styles.tabText, innerTab === 'info' && styles.activeTabText]}>
                        Customer Information
                    </Text>
                    {innerTab === 'info' && <View style={styles.activeLine} />}
                </Pressable>
                <Pressable onPress={() => { handleTabChange('address') }} style={styles.tabBtn}>
                    <Text style={[styles.tabText, innerTab === 'address' && styles.activeTabText]}>
                        Address Details
                    </Text>
                    {innerTab === 'address' && <View style={styles.activeLine} />}
                </Pressable>
                <Pressable onPress={() => { handleTabChange('contact') }} style={styles.tabBtn}>
                    <Text style={[styles.tabText, innerTab === 'contact' && styles.activeTabText]}>
                        Primary Contact
                    </Text>
                    {innerTab === 'contact' && <View style={styles.activeLine} />}
                </Pressable>
            </View>

            <FlatList
                data={dataToRender}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={styles.gridContainer}
                renderItem={renderItem}
            />
        </View>


    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    tabHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: appTheme.COLORS.colorEEEEEE,
        marginBottom: 18,
        paddingBottom: 12,
        gap: 24,
    },
    tabBtn: {
        position: 'relative'
    },
    tabText: {
        fontSize: appTheme.SIZES.fontSizeXM,
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
        color: appTheme.COLORS.color545454
    },
    activeTabText: {
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold
    },
    activeLine: {
        position: 'absolute',
        bottom: -1,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: appTheme.COLORS.color1E1E1E
    },
    gridContainer: {
        gap: 18,
        paddingBottom: 18
    }, // Scaled from 24, 24
    dataBox: {
        flex: 1,
        marginBottom: 5,
        minWidth: '45%'
    }, // Scaled from 24

    // 👉 Mapped XS (12px) to 8px
    label: {
        fontSize: appTheme.FONT_SIZES.paragraph3,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        color: appTheme.COLORS.color545454,
        marginBottom: 6
    }, // Scaled from 8

    // 👉 Mapped XM (14px) to XXS (10px) and replaced fontWeight
    value: {
        fontSize: appTheme.SIZES.fontSizeS,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        color: appTheme.COLORS.color1E1E1E
    },
    image: {
        height: 60,
        width: 60,
        borderRadius: 30,
    },
    fileRow: {
        // width: '45%',
       marginBottom: -25,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        backgroundColor: appTheme.COLORS.colorF7F7F7,
    },

    thumbnail: {
        width: 42,
        height: 42,
        borderRadius: 6,
        marginRight: 10,
        resizeMode: 'cover'
    },

    fileName: {
        fontSize: appTheme.SIZES.fontSizeS,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        color: appTheme.COLORS.color545454,
    },

    fileSize: {
        fontSize: appTheme.SIZES.fontSizeXS,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        color: appTheme.COLORS.color545454,
        marginTop: 2,
    },
})