import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import ProfileHeader from '@components/admin/Teams/ProfileHeader';
import CustomButton from '@components/admin/ui/CustomButton';
import CustomDatePicker from '@components/admin/ui/CustomDatePicker'; // <-- New Component
import CustomInput from '@components/admin/ui/CustomInput';
import CustomSelect from '@components/admin/ui/CustomSelect';
import FeedbackModal from '@components/admin/ui/FeedbackModal';
import { router } from 'expo-router';
import { Calendar } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const CalendarIcon = Calendar as any;

interface EditUserScreenProps {
  userId: string;
}

export default function EditUserScreen({ userId }: Readonly<Readonly<EditUserScreenProps>>) {
  const [successVisible, setSuccessVisible] = useState(false);
  const [designation, setDesignation] = useState('PDSE');
  const [reportsTo, setReportsTo] = useState('Manish Varshney');
  
  // Date State (No longer need showDatePicker boolean here!)
  const [dateOfJoining, setDateOfJoining] = useState('2025-06-12');
  
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [cluster, setCluster] = useState('');

  const handleSave = () => {
    setSuccessVisible(true);
  };

  return (
    <View style={styles.container}>
      
        <View style={styles.headerInfo}>
          <ProfileHeader 
            userId={userId}
            name="Ashu Kumar"
            role="PDSE"
            designationTag="PDSE"
            rank="598th Rank"
            points="0.00 pts"
            showEditButton={false}
          />
        </View>

        <ScrollView 
          style={styles.scrollArea} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Edit Profile Details</Text>
          
          <View style={styles.formGrid}>
            {/* Left Column */}
            <View style={styles.column}>
              <CustomInput label="User Name" required value="Ashu Kumar" />
              <CustomInput label="Password" required value="****************" secureTextEntry />
              <CustomInput label="Role" value="PDSE" />
              <CustomSelect 
                label="Reports To" 
                value={reportsTo} 
                options={['Manish Varshney', 'Other Manager']} 
                onSelect={setReportsTo} 
              />
              
              {/* --- NEW CLEAN DATE INPUT ROW --- */}
              <View style={{ zIndex: 50 }}> 
                <CustomDatePicker 
                  label="Date of Joining" 
                  value={dateOfJoining} 
                  onSelect={setDateOfJoining} 
                />
              </View>
              {/* ----------------------------- */}

              <CustomInput 
                label="Team Cluster" 
                placeholder="Team Cluster" 
                value={cluster} 
                onChangeText={setCluster} 
              />
            </View>

            {/* Right Column */}
            <View style={styles.column}>
              <CustomInput label="Email" placeholder="Email" value={email} onChangeText={setEmail} />
              <CustomInput label="Mobile Number" placeholder="Mobile Number" value={mobile} onChangeText={setMobile} />
              <CustomInput label="Emp-RoleID" value="500210P55" />
              <CustomSelect 
                label="Designation" 
                value={designation} 
                options={['APSM', 'ZPSM', 'HO', 'TPSM', 'PDSM', 'PDSE', 'HGPD', 'PD']} 
                onSelect={setDesignation} 
              />
            </View>
          </View>
        </View>
      </ScrollView>
      
      {/* STICKY FOOTER */}
      <View style={styles.stickyFooter}>
        <Pressable 
          style={({ pressed }) => [styles.undoBtn, pressed && { opacity: 0.6 }]} 
          onPress={() => router.back()}
        >
          <Text style={styles.undoBtnText}>Undo</Text>
        </Pressable>
        <CustomButton title="Save Changes" onPress={handleSave} />
      </View>

      <FeedbackModal 
        visible={successVisible}
        variant="success"
        title="Saved Changes"
        subtitle="Your updated changes has been successfully submitted"
        onClose={() => {
          setSuccessVisible(false);
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.colorF4F8FC, padding: 12,paddingBottom:0, gap:12 }, 
  scrollArea: { flex: 1,  },
  scrollContent: {  gap: 18,  }, 
  headerInfo: { zIndex: 10 }, 
  card: { backgroundColor: COLORS.colorFFFFFF, borderRadius: 6, padding: 23 }, 
  cardTitle: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E, marginBottom: 23, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, paddingBottom: 12 }, 
  formGrid: { flexDirection: 'row', gap: 23 }, 
  column: { flex: 1, gap: 20 }, 
  stickyFooter: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: 18, backgroundColor: COLORS.colorF4F8FC, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE, 
    boxShadow: '0px 2px 24px 0px rgba(153, 172, 193, 0.62)' },
  undoBtn: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 6, borderWidth: 1, borderColor: COLORS.color1E1E1E, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
  undoBtnText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
});