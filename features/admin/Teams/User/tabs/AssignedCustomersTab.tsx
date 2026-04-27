import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, TextInput, ScrollView } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, } from '@/constants/theme';
import { ChevronDown, ChevronUp, } from 'lucide-react-native';
import {SearchIcon} from '@assets/images/svg'
import Pill from '@components/admin/ui/Pill'

const ChevronDownIcon = ChevronDown as any;
const ChevronUpIcon = ChevronUp as any;

const MOCK_ASSIGNED_DATA = [
  {
    id: '500657P20',
    assignedTo: 'Abhinav Tiwari',
    count: 128,
    customers: [
      { id: 'c1', name: 'Rose Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },
      { id: 'c2', name: 'ABC Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },
      { id: 'c3', name: 'XYZ Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },
      { id: 'c4', name: 'Rose Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' }, // Added a 4th to test scrolling
      { id: 'c5', name: 'Rose Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },
      { id: 'c6', name: 'Rose Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },
      { id: 'c7', name: 'Rose Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },
      { id: 'c8', name: 'Rose Auto spares', location: 'Thanjavur, Tamil Nadu', type: 'Retailer', status: 'Approved' },

    ]
  },
  {
    id: '500657P21',
    assignedTo: 'Abhinav Tiwari',
    count: 128,
    customers: []
  }
];

export default function AssignedCustomersTab() {
  const [expandedId, setExpandedId] = useState<string | null>('500657P20');
  const [searchQuery, setSearchQuery] = useState('');

  const renderCustomer = ({ item }: { item: any }) => (
    <View style={styles.customerCard}>
      <View style={styles.customerLeft}>
        <View style={styles.imagePlaceholder}>
           <View style={{ backgroundColor: '#ccc', width: '100%', height: '100%' }} />
        </View>
        <View style={{gap:4}}>
          <Text style={styles.customerName}>{item.name}</Text>
          <Text style={styles.customerLoc}>{item.location}</Text>
        </View>
      </View>
      
      <Text style={styles.customerType}>{item.type}</Text>

      <Pill
        text={item.status}
        textColor={COLORS.color1E1E1E}
        backgroundColor={COLORS.colorE7FFEE}
        dotColor={COLORS.color09AE35}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Assigned Customers</Text>
      </View>

      {/* 1. Wrapped the accordion list in a ScrollView */}
      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
      >
        {MOCK_ASSIGNED_DATA.map((section) => {
          const isExpanded = expandedId === section.id;
          return (
            <View key={section.id} style={styles.accordionSection}>
              <Pressable 
                style={styles.accordionHeader} 
                onPress={() => {
                  setExpandedId(isExpanded ? null : section.id);
                  setSearchQuery('');
                }}
              >
                <View>
                  <Text style={styles.userId}>#ID <Text style={{ color: COLORS.colorAC2929 }}>{section.id}</Text></Text>
                  <Text style={styles.userSubText}>{section.count} Active Customer(s) Assigned to {section.assignedTo}</Text>
                </View>
                {isExpanded ? <ChevronUpIcon size={15} color={COLORS.color545454} /> : <ChevronDownIcon size={15} color={COLORS.color545454} />}
              </Pressable>

              {isExpanded && (
                <View style={styles.accordionBody}>
                  <View style={styles.searchBox}>
                    <SearchIcon width={16} height={16} stroke={COLORS.color8C8C8C} />
                    <TextInput 
                      placeholder="Search by Name" 
                      style={styles.searchInput}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholderTextColor={COLORS.color8C8C8C}
                    />
                  </View>

                  {(() => {
                    const filteredCustomers = section.customers.filter(customer => 
                      customer.name.toLowerCase().includes(searchQuery.toLowerCase())
                    );

                    return (
                      <FlatList
                        data={filteredCustomers} // <-- Pass the filtered list here
                        keyExtractor={(item) => item.id}
                        renderItem={renderCustomer}
                        nestedScrollEnabled={true}
                        style={{ maxHeight: 200 }} 
                        showsVerticalScrollIndicator={true}
                        ListEmptyComponent={<Text style={styles.emptyText}>No customers found</Text>}
                      />
                    );
                  })()}

                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap:8 },
  scrollContainer: { flex: 1 }, // Added for the main scroll view

  header:{ borderBottomWidth:1, borderBottomColor:COLORS.colorEEEEEE, paddingBottom:16, marginBottom:4},
  title: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E,},

  accordionSection: { borderWidth: 1, padding:12, borderColor: COLORS.colorEEEEEE, borderRadius: 12, gap:12,  overflow: 'hidden', backgroundColor: COLORS.colorFFFFFF, marginBottom: 8 },
  accordionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap:8, backgroundColor: COLORS.colorFFFFFF },
  userId: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  userSubText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginTop: 3 },
  accordionBody: { gap:8 },
  
  searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, padding: 8, gap: 14, marginBottom: 4, maxWidth:310 },
  searchInput: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular,  } as any,
  
  customerCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8,marginBottom:8},
  customerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 2 },
  imagePlaceholder: { width: 32, height: 32, borderRadius: 16, overflow: 'hidden', backgroundColor: COLORS.colorEEEEEE },
  customerName: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  customerLoc: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  customerType: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, textAlign: 'center' },
  
  emptyText: { textAlign: 'center', padding: 15, color: COLORS.color8C8C8C, fontFamily: FONT_FAMILY.archivoRegular, fontSize: SIZES.fontSizeXM }
});