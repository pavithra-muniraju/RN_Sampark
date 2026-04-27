import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Platform, } from 'react-native';
import { MOCK_USERS, STATS } from './mockData';
import StatCard from '@components/admin/Teams/StatCard';
import CustomButton from '@components/admin/ui/CustomButton';
import UserFilterModal from '@components/admin/Teams/UserFilterModal';
import ActionMenuDropdown from '@components/admin/Teams/ActionMenuDropdown';
import FeedbackModal from '@components/admin/ui/FeedbackModal';
import DataTable from '@components/admin/ui/DataTable';
import UserHierarchyScreen from './UserHierarchyScreen';
import { COLORS, SIZES, FONT_FAMILY, } from '@/constants/theme';
import { router } from 'expo-router';
import {DownloadIcon, SearchIcon, FilterIcon, ListIcon, NetworkIcon, Phone, User, MoreVertical, AlertCircle} from '@assets/images/svg/'

const ZIndexedCellRenderer = ({ children, index, style, ...props }: any) => {
  return (
    <View 
      style={[
        style, 
        // Forces earlier rows to stack higher than later rows!
        { zIndex: 1000 - index, position: 'relative', elevation: 1000 - index } 
      ]} 
      {...props}
    >
      {children}
    </View>
  );
};

export default function UserListScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'hierarchy'>('list');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [createMenuVisible, setCreateMenuVisible] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [downloadModalVisible, setDownloadModalVisible] = useState(false);
  const [actionMenuUserId, setActionMenuUserId] = useState<string | null>(null);

  const [activeFilters, setActiveFilters] = useState<{teams: string[], status: string[], designations: string[]}>({
    teams: [], status: [], designations: []
  });

  let filteredData = MOCK_USERS;
  if (searchQuery) {
    filteredData = filteredData.filter(u => 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.contact.includes(searchQuery)
    );
  }
  if (activeFilters.teams.length > 0) {
    filteredData = filteredData.filter(u => activeFilters.teams.includes(u.team));
  }
  if (activeFilters.status.length > 0) {
    filteredData = filteredData.filter(u => activeFilters.status.includes(u.status));
  }
  if (activeFilters.designations.length > 0) {
    filteredData = filteredData.filter(u => activeFilters.designations.includes(u.designation));
  }

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedUsers = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = () => setDeleteModalVisible(false);
  const handleDownload = () => setDownloadModalVisible(false);

  const renderUserRow = ({ item }: { item: typeof MOCK_USERS[0] }) => {
    const isMenuOpen = actionMenuUserId === item.id;
    
    return (
      // Added zIndex logic to the row itself so the open menu overlaps the row below it
      <View style={[styles.tableRow, isMenuOpen && { zIndex: 50 }]}>

        <Pressable 
          style={[styles.cell, { flex: 2 }]}
          onPress={() => router.push(`/Teams/User/profile/${item.id}?tab=Profile`)}
        >
          <View style={{ gap: 12, flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.avatarPill}>
              <User width={14} height={14} fill={COLORS.color1E1E1E} />
            </View>
            <View style={{gap:4}}>
              <Text style={[styles.primaryText, ]}>
                {item.name}
              </Text>
              <Text style={styles.secondaryText}>Designation : {item.designation}</Text>
            </View>
          </View>
        </Pressable>

        <View style={[styles.cell, { flex: 1 }]}>
          <Text style={styles.primaryText}>{item.empId}</Text>
        </View>

        <View style={[styles.cell, { flex: 1}]}>
          <View style={{ gap: 9, flexDirection:'row' }}>
            <View style={styles.phoneIconBox}>
              <Phone 
                width={14} 
                height={14} 
                fill={COLORS.color1E1E1E} 
              />
            </View>
            <Text style={styles.primaryText}>{item.contact}</Text>
          </View>
        </View>

        <View style={[styles.cell, { flex: 1 }]}>
          <Text style={styles.primaryText}>{item.reportsTo}</Text>
        </View>
        
        {/* Added zIndex to the cell holding the dropdown */}
        <View style={[styles.cell, { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: isMenuOpen ? 50 : 1 }]}>
          <Text style={styles.primaryText}>{item.lastLogin}</Text>
          <Pressable 
            style={styles.actionBtn}
            onPress={() => setActionMenuUserId(isMenuOpen ? null : item.id)}
          >
            <MoreVertical width={2} height={10} fill={COLORS.color000000} />
          </Pressable>

          {isMenuOpen && (
            <>
              {/* Invisible Overlay to close the menu when clicking outside */}
              {Platform.OS === 'web' && (
                <Pressable style={styles.overlay} onPress={() => setActionMenuUserId(null)} />
              )}
              
              <ActionMenuDropdown 
                userId={item.id}
                onClose={() => setActionMenuUserId(null)}
                onDelete={() => {
                  setActionMenuUserId(null); // Close menu before opening modal
                  setDeleteModalVisible(true);
                }}
              />
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.statsContainer}>
        <StatCard title="Total Users" value={STATS.total} type="total" />
        <StatCard title="Active Users" value={STATS.active} type="active" />
        <StatCard title="In Active Users" value={STATS.inactive} type="inactive" />
      </View>

      <View style={styles.mainContent}>
        
        <UserFilterModal 
          visible={filterVisible} 
          onClose={() => setFilterVisible(false)} 
          onApply={(filters) => {
            setActiveFilters(filters);
            setCurrentPage(1); 
          }}
        />

        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.pageTitle}>Manage Users</Text>
            <Text style={styles.pageSubtitle}>View complete profile of customer</Text>
          </View>
          
          <View style={styles.createMenuContainer}>
            <CustomButton 
              title="Create New" 
              onPress={() => setCreateMenuVisible(!createMenuVisible)} 
            />
            {createMenuVisible && (
              <>
                {/* Invisible Overlay to close Create menu when clicking outside */}
                {Platform.OS === 'web' && (
                  <Pressable style={styles.overlay} onPress={() => setCreateMenuVisible(false)} />
                )}
                <View style={styles.createDropdown}>
                  <Pressable style={({ pressed }) => [styles.createDropdownItem, {borderBottomWidth:1,borderBottomColor:COLORS.colorEEEEEE}, pressed && { backgroundColor: COLORS.colorF4F8FC }]} onPress={() => { setCreateMenuVisible(false); router.push('/Teams/User/create-single'); }}>
                    <Text style={styles.createDropdownText}>Single User</Text>
                  </Pressable>
                  <Pressable style={({ pressed }) => [styles.createDropdownItem, pressed && { backgroundColor: COLORS.colorF4F8FC }]} onPress={() => { setCreateMenuVisible(false); router.push('/Teams/User/create-multiple'); }}>
                    <Text style={styles.createDropdownText}>Multiple Users</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>

        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <SearchIcon width={12} height={12} stroke={COLORS.color8C8C8C} strokeWidth={2.5} />
            <TextInput 
              placeholder="Search by Phone no. or Name"
              style={styles.searchInput}
              placeholderTextColor={COLORS.color8C8C8C}
              value={searchQuery}
              onChangeText={(txt) => { setSearchQuery(txt); setCurrentPage(1); }}
            />
          </View>

          <View style={styles.actionsBox}>
            <Pressable style={styles.iconBtn} onPress={() => setFilterVisible(true)}>
              <FilterIcon height={14} width={14} strokeWidth={1.2} stroke={COLORS.color1E1E1E}  />
              <Text style={styles.iconBtnText}>Filters</Text>
            </Pressable>

            <View style={styles.toggleGroup}>
              <Pressable style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]} onPress={() => setViewMode('list')}>
                <ListIcon 
                  width={20} 
                  height={20} 
                  stroke={viewMode === 'list' ? COLORS.colorFFFFFF : COLORS.color1E1E1E} 
                />
              </Pressable>
              <Pressable style={[styles.toggleBtn, viewMode === 'hierarchy' && styles.toggleBtnActive]} onPress={() => setViewMode('hierarchy')}>
                <NetworkIcon 
                  width={20} 
                  height={20} 
                  fill={viewMode === 'hierarchy' ? COLORS.colorFFFFFF : COLORS.color1E1E1E} 
                />              
              </Pressable>
            </View>

            <Pressable style={styles.iconBtn} onPress={() => setDownloadModalVisible(true)}>
              <DownloadIcon width={18} height={18} strokeWidth={2.5} color={COLORS.color1E1E1E} />
              <Text style={styles.iconBtnText}>Download</Text>
            </Pressable>
          </View>
        </View>

        {viewMode === 'list' ? (
          <>
            <View style={styles.tableHeader}>
              <Text style={[styles.thText, { flex: 2, paddingLeft: 9 }]}>User Names</Text>
              <Text style={[styles.thText, { flex: 1 }]}>User ID</Text>
              <Text style={[styles.thText, { flex: 1 }]}>Contact</Text>
              <Text style={[styles.thText, { flex: 1 }]}>Reports To</Text>
              <Text style={[styles.thText, { flex: 1 }]}>Last Login</Text>
            </View>

            <DataTable 
              data={paginatedUsers}
              keyExtractor={(item: any) => item.id}
              renderItem={renderUserRow}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}

              // 👉 THE MAGIC FIX: Passed by reference!
              CellRendererComponent={ZIndexedCellRenderer}

              ListEmptyComponent={
                <View style={styles.emptyWrapper}>
                  <View style={styles.emptyIconWrapper}>
                    <AlertCircle width={32} height={32} stroke={COLORS.colorAC2929} strokeWidth={2.5} />
                  </View>
                  <View style={styles.emptyTextWrapper}>
                    <Text style={styles.emptyTitle}>No User Found</Text>
                    <Text style={styles.emptySubtitle}>We couldn't find a User Name {"\n"}
                      <Text style={{color:COLORS.colorAC2929}}>"{searchQuery}"</Text>
                    </Text>
                  </View>
                </View>
              }
            />
          </>
        ) : (
          <UserHierarchyScreen />
        )}
      </View>
      
      <FeedbackModal 
        visible={deleteModalVisible} variant="warning" title="Are you sure?" subtitle="Are you sure you want to delete this user?"
        onClose={() => setDeleteModalVisible(false)} onConfirm={handleDelete}
      />

      <FeedbackModal 
        visible={downloadModalVisible} variant="warning" title="Are you sure?" subtitle={`This will download the current list of users (${filteredData.length}) in CSV format.`}
        onClose={() => setDownloadModalVisible(false)} onConfirm={handleDownload}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, paddingBottom:0, backgroundColor: COLORS.colorF4F8FC, gap: 12 }, 

  statsContainer: { flexDirection: 'row', gap: 12, maxWidth: 696 },

  mainContent: { flex: 1, padding: 12, paddingVertical:0, backgroundColor: COLORS.colorFFFFFF, borderRadius: 6, position: 'relative' },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop:18, paddingBottom:24, zIndex: 10 },
  headerLeft: { gap: 8, },
  pageTitle: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  pageSubtitle: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color8C8C8C, }, 
  createMenuContainer: { position: 'relative', zIndex: 100 },
  createDropdown: { position: 'absolute', top: 35, right: 0, backgroundColor: COLORS.colorFFFFFF, borderRadius: 6, width: 117, paddingVertical: 6, boxShadow: '0px 3px 9px rgba(0, 0, 0, 0.1)' as any, zIndex: 100 },
  createDropdownItem: { paddingVertical: 9, paddingHorizontal: 12 }, 
  createDropdownText: { textAlign:'center',fontSize: SIZES.fontSizeXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color1E1E1E },
  
  // NEW: Full screen invisible overlay for closing dropdowns
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 } as any,

  toolbar: { flexDirection: 'row', justifyContent: 'flex-start', gap: 16, paddingBottom:16, },
  searchBox: {flex:1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, padding: 8, width: 310, gap: 14 }, 
  searchInput: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, outlineStyle: 'none' } as any,
  actionsBox: {flex:3, flexDirection: 'row', gap: 16 }, 
  iconBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.color1E1E1E, borderRadius: 8, paddingVertical:7, paddingHorizontal: 14, }, 
  iconBtnText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  toggleGroup: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4,paddingVertical:4, gap: 4, borderWidth: 1, borderColor: COLORS.color1E1E1E, borderRadius: 8, overflow: 'hidden' }, 
  toggleBtn: { justifyContent: 'center', alignItems: 'center', padding: 5, borderRadius: 4, backgroundColor: COLORS.colorFFFFFF },
  toggleBtnActive: { backgroundColor: COLORS.color1E1E1E },

  tableHeader: { flexDirection: 'row', marginBottom: 16 }, 
  thText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  
  tableRow: { flexDirection: 'row', borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 8, gap: 10, borderColor: COLORS.colorEEEEEE, alignItems: 'center' }, 
  cell: { justifyContent: 'center', position: 'relative' },
  avatarPill: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.colorDAFDD2, justifyContent: 'center', alignItems: 'center' }, 
  phoneIconBox: { width: 28, height: 28, padding:4, borderRadius: 20, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' }, 
  
  primaryText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  secondaryText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, }, 
  
  actionBtn: {  }, 

  emptyWrapper:{paddingTop: 42, paddingHorizontal:50, gap:24, alignItems: 'center'},
  emptyIconWrapper: { width: 56, height: 56, borderRadius: 10, backgroundColor: COLORS.colorFFE2E2, justifyContent: 'center', alignItems: 'center',  }, 
  emptyTextWrapper:{gap:12,alignItems:'center'},
  emptyTitle: { fontSize: SIZES.fontSizeL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E,  }, 
  emptySubtitle: { textAlign:'center',lineHeight:22, fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 }
});