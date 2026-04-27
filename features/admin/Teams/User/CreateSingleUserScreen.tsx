import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import CustomButton from '@components/admin/ui/CustomButton';
import CustomDatePicker from '@components/admin/ui/CustomDatePicker'; // <-- Imported new component
import CustomInput from '@components/admin/ui/CustomInput';
import CustomSelect from '@components/admin/ui/CustomSelect';
import FeedbackModal from '@components/admin/ui/FeedbackModal';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function CreateSingleUserScreen() {
  const [successVisible, setSuccessVisible] = useState(false);
  
  // All fields initialize completely empty
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [empId, setEmpId] = useState('');
  const [role, setRole] = useState('');
  const [reportsTo, setReportsTo] = useState('');
  
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [cluster, setCluster] = useState('');
  
  // Date State (Removed showDatePicker state since component handles it internally)
  const [doj, setDoj] = useState('');

  const handleSave = () => {
    setSuccessVisible(true);
  };

  return (
    <View style={styles.container}>
      
      {/* SCROLLABLE FORM AREA */}
      <ScrollView 
        style={styles.scrollArea} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.pageTitle}>Create Single User</Text>

          <View style={styles.formGrid}>
            {/* Left Column */}
            <View style={styles.column}>
              <CustomInput 
                label="User Name" 
                required 
                placeholder="" 
                value={userName} 
                onChangeText={setUserName} 
              />
              <CustomInput 
                label="Password" 
                placeholder="****************" 
                secureTextEntry 
                value={password} 
                onChangeText={setPassword} 
              />
              <CustomInput 
                label="Emp-RoleID" 
                placeholder="" 
                value={empId} 
                onChangeText={setEmpId} 
              />
              <CustomInput 
                label="Role" 
                placeholder="" 
                value={role} 
                onChangeText={setRole} 
              />
              <View style={{ zIndex: 100 }}>
                <CustomSelect 
                  label="Reports to" 
                  value={reportsTo} 
                  options={['Manager A', 'Manager B', 'Manager C']} 
                  onSelect={setReportsTo} 
                />
              </View>
            </View>

            {/* Right Column */}
            <View style={styles.column}>
              <CustomInput 
                label="Mobile Number" 
                required 
                placeholder="" 
                value={mobile} 
                onChangeText={setMobile} 
              />
              <CustomInput 
                label="Email" 
                placeholder="" 
                value={email} 
                onChangeText={setEmail} 
              />
              <View style={{ zIndex: 110 }}>
                <CustomSelect 
                  label="Select Designation" 
                  value={designation} 
                  options={['APSM', 'ZPSM', 'HO', 'TPSM', 'PDSM', 'PDSE', 'HGPD', 'PD']} 
                  onSelect={setDesignation} 
                />
              </View>
              <CustomInput 
                label="Team cluster" 
                placeholder="" 
                value={cluster} 
                onChangeText={setCluster} 
              />
              
              {/* --- NEW CLEAN DATE INPUT ROW --- */}
              <View style={{ zIndex: 50 }}>
                <CustomDatePicker 
                  label="Date of Joining" 
                  value={doj} 
                  onSelect={setDoj} 
                  placeholder="YYYY-MM-DD"
                />
              </View>
              {/* ----------------------------- */}

            </View>
          </View>
        </View>
      </ScrollView>

      {/* STICKY FOOTER */}
      <View style={styles.stickyFooter}>
        <CustomButton 
          title="Cancel" 
          variant="outline" 
          style={{backgroundColor:COLORS.colorF4F8FC}} 
          onPress={() => router.back()} 
        />
        <CustomButton title="Save" onPress={handleSave} />
      </View>

      {/* SUCCESS MODAL */}
      <FeedbackModal 
        visible={successVisible}
        variant="success"
        title="User Added"
        subtitle="Your form has been successfully submitted"
        onClose={() => {
          setSuccessVisible(false);
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.colorF4F8FC, padding:8 }, 
  scrollArea: { flex: 1 },
  scrollContent: {  paddingBottom: 0 },
  card: { backgroundColor: COLORS.colorFFFFFF, borderRadius: 6, padding: 23 }, 
  
  pageTitle: { 
    fontSize: SIZES.fontSizeS, 
    fontFamily: FONT_FAMILY.ArchivoSemiBold, 
    color: COLORS.color1E1E1E, 
    marginBottom: 23,
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.colorEEEEEE, 
    paddingBottom: 12 
  }, 
  
  formGrid: { flexDirection: 'row', gap: 23, zIndex: 10 }, 
  column: { flex: 1, gap: 12 }, 

  stickyFooter: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: 18, backgroundColor: COLORS.colorF4F8FC, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE, 
    boxShadow: '0px 2px 24px 0px rgba(153, 172, 193, 0.62)' },
});