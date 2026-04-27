import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, FONT_SIZES } from '@/constants/theme';
import CustomButton from '@components/admin/ui/CustomButton';
import CsvPreviewTable from '@components/admin/Teams/CsvPreviewTable';
import { Download, FileUp, Trash2, AlertCircle } from 'lucide-react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker'; // 👉 IMPORT ADDED

const DownloadIcon = Download as any;
const UploadIcon = FileUp as any; 
const TrashIcon = Trash2 as any;
const AlertCircleIcon = AlertCircle as any;

export default function CreateMultipleUsersScreen() {
  const [previewVisible, setPreviewVisible] = useState(false);
  
  // 👉 Track which card is currently "selected" (Defaults to 'upload' based on Figma)
  const [activeCard, setActiveCard] = useState<'download' | 'upload'>('upload');
  
  // Upload States
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'uploaded'>('idle');
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  
  // Store the actual file selected by the user
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  // 👉 REAL FILE PICKER LOGIC
  const handleFilePick = async () => {
    setActiveCard('upload'); // Ensure the upload card is highlighted
    setHasError(false);
    
    try {
      // Open local file explorer (Filtered to CSVs)
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'application/vnd.ms-excel', '.csv'],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];

        // Validate File Size (Max 10MB)
        if (file.size && file.size > 10 * 1024 * 1024) {
          setHasError(true);
          return;
        }

        setSelectedFile(file);
        setUploadState('uploading');
        setProgress(15);

        // Simulate a smooth progress bar animation
        let currentProgress = 15;
        const interval = setInterval(() => {
          currentProgress += 25;
          if (currentProgress >= 100) {
            clearInterval(interval);
            setProgress(100);
            setUploadState('uploaded');
          } else {
            setProgress(currentProgress);
          }
        }, 400);
      }
    } catch (error) {
      console.error("Error picking file:", error);
    }
  };

  const handleRemoveFile = () => {
    setUploadState('idle');
    setProgress(0);
    setHasError(false);
    setSelectedFile(null);
  };

  return (
    <View style={styles.container}>
      
      <ScrollView 
        style={styles.scrollArea} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Upload User List</Text>
        <Text style={styles.pageSubtitle}>Upload multiple users using template</Text>

        {/* Error Banner */}
        {hasError && (
          <View style={styles.errorBanner}>
            <AlertCircleIcon size={16} color={COLORS.colorAC2929} />
            <Text style={styles.errorText}>Error in upload logs (File may exceed 10MB)</Text>
          </View>
        )}

        <View style={styles.cardsContainer}>
          {/* Download Template Card - Wrapped in Pressable to change active state */}
          <Pressable 
            style={[
              styles.uploadCard, 
              { borderColor: activeCard === 'download' ? COLORS.color1E1E1E : COLORS.colorEEEEEE }
            ]}
            onPress={() => setActiveCard('download')}
          >
            <DownloadIcon size={24} color={COLORS.color1E1E1E} /> 
            <Text style={styles.cardTitle}>Click Here</Text>
            <Text style={styles.cardSubtitle}>To download user template</Text>
            <Pressable>
              <Text style={styles.linkText}>Download</Text>
            </Pressable>
          </Pressable>

          {/* Upload File Card - Wrapped in Pressable to change active state */}
          <Pressable 
            style={[
              styles.uploadCard, 
              { borderColor: activeCard === 'upload' ? COLORS.color1E1E1E : COLORS.colorEEEEEE }
            ]}
            onPress={() => setActiveCard('upload')}
          >
            <UploadIcon size={24} color={COLORS.color1E1E1E} /> 
            <Text style={styles.cardTitle}>Select data file</Text>
            <Text style={styles.cardSubtitle}>File size should not be up to 10MB (.CSV)</Text>
            
            {uploadState === 'uploaded' ? (
              <CustomButton 
                title="Submit for approval" 
                onPress={() => {}} 
                style={{ marginTop: 6 }} 
              />
            ) : (
              <Pressable onPress={handleFilePick}>
                <Text style={styles.linkText}>Upload</Text>
              </Pressable>
            )}
          </Pressable>
        </View>

        {/* Uploaded File Item */}
        {uploadState !== 'idle' && selectedFile && (
          <View style={styles.fileRow}>
            <View style={styles.fileInfo}>
              {/* 👉 Dynamically showing the real name and size of the selected file */}
              <Text style={styles.fileName}>{selectedFile.name}</Text>
              <Text style={styles.fileSize}>
                {progress}% {uploadState === 'uploading' ? 'Uploading' : 'Uploaded'} • {selectedFile.size ? (selectedFile.size / (1024 * 1024)).toFixed(2) : '0.00'} MB
              </Text>
            </View>
            
            <View style={styles.fileActions}>
              {uploadState === 'uploading' ? (
                <View style={styles.progressBarTrack}>
                  <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                </View>
              ) : (
                <Pressable onPress={() => setPreviewVisible(true)}>
                  <Text style={styles.viewLinkText}>View uploaded file</Text>
                </Pressable>
              )}
              
              <Pressable style={styles.trashBtn} onPress={handleRemoveFile}>
                <TrashIcon size={16} color={COLORS.color1E1E1E} />
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      {/* STICKY FOOTER */}
      <View style={styles.stickyFooter}>
        <CustomButton title="Cancel" variant="outline" onPress={() => router.back()} />
        <CustomButton title="Save" onPress={() => router.back()} />
      </View>

      {/* Passing the selected file object down to your preview table component */}
      <CsvPreviewTable 
        visible={previewVisible} 
        onClose={() => setPreviewVisible(false)} 
        fileData={selectedFile} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.colorF4F8FC }, 
  scrollArea: { flex: 1 },
  scrollContent: { padding: 18, paddingBottom: 0, backgroundColor: COLORS.colorFFFFFF, margin: 8, marginBottom:0, borderRadius: 6 },
  
  pageTitle: { fontSize: SIZES.fontSizeS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  pageSubtitle: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginTop: 3, marginBottom: 23 }, 
  
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: COLORS.colorFFFFFF, borderWidth: 1, borderColor: COLORS.colorAC2929, borderRadius: 6, padding: 12, marginBottom: 18 },
  errorText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.colorAC2929 },

  cardsContainer: { maxWidth:500,gap: 18, marginBottom: 23 }, 
  
  uploadCard: {
    borderWidth: 1, 
    borderRadius: 9, 
    padding: 23, 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: COLORS.colorFFFFFF,
    // 👉 REMOVED: boxShadow
  },
  
  cardTitle: { fontSize: SIZES.fontSizeXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E, marginTop: 12 }, 
  cardSubtitle: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginTop: 3, marginBottom: 12 }, 
  linkText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E, textDecorationLine: 'underline' },

  fileRow: { maxWidth:500,flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.colorF4F8FC, borderRadius: 6, padding: 12, marginBottom: 23 },
  fileInfo: {},
  fileName: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  fileSize: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginTop: 3 }, 
  
  fileActions: { flexDirection: 'row', gap: 12, alignItems: 'center' }, 
  progressBarTrack: { width: 100, height: 6, backgroundColor: COLORS.colorEEEEEE, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#22C55E', borderRadius: 3 }, 
  
  viewLinkText: { color: COLORS.color1E1E1E, fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoMedium, textDecorationLine: 'underline' },
  trashBtn: { padding: 6, backgroundColor: COLORS.colorFFFFFF, borderRadius: 6, borderWidth: 1, borderColor: COLORS.colorEEEEEE }, 
  
  stickyFooter: {marginHorizontal:8, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: 18, backgroundColor: COLORS.colorF4F8FC, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE, 
    boxShadow: '0px 2px 24px 0px rgba(153, 172, 193, 0.62)' },
  });