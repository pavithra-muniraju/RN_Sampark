import { showError } from '@/utils/toast';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type UploadStatus = 'idle' | 'uploading' | 'done';

type PhotoUploadProps = {
  maxSizeMB?: number;
  mode?: 'gallery' | 'camera';
  onUpload: (file: {
    uri: string;
    name: string;
    type: string;
  }) => Promise<void>;
  selectedImage?: string | null;
  clearImage?: () => void;
};

export default function PhotoUpload({
  maxSizeMB = 5,
  mode = 'gallery',
  onUpload,
  selectedImage,
  clearImage = () => {},
}: Readonly<PhotoUploadProps>) {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileUri, setFileUri] = useState<string | null>(null);

  const pickImage = async () => {
    const permission =
      mode === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showError({
        title: 'Permission required',
        message: 'Permission is required to upload photo',
        position: 'top',
      });
      return;
    }

    const result =
      mode === 'camera'
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.8,
          });

    if (result.canceled) return;

    const asset = result.assets[0];

    if (asset.fileSize && asset.fileSize > maxSizeMB * 1024 * 1024) {
      showError({
        title: 'File too large',
        message: `Max size is ${maxSizeMB}MB`,
        position: 'top',
      });
      return;
    }

    const file = {
      uri: asset.uri,
      name: asset.fileName ?? 'photo.jpg',
      type: 'image/jpeg',
    };

    try {
      setStatus('uploading');
      simulateProgress();
      await onUpload(file);
      setFileName(file.name);
      setFileUri(file.uri);
      setProgress(100);
      setStatus('done');
    } catch {
      showError({
        title: 'Upload failed',
        message: '',
        position: 'top',
      });
      reset();
    }
  };

  const simulateProgress = () => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + 10;
      });
    }, 300);
  };

  const reset = () => {
    clearImage();
    setStatus('idle');
    setProgress(0);
    setFileName(null);
    setFileUri(null);
  };

  const title =
    mode === 'camera'
      ? 'Take Photo to Upload'
      : 'Choose a Photo to Upload';

  return (
    <View style={styles.container}>
      {/* IDLE */}
      {(status === 'idle' && !selectedImage) && (
        <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
          <View style={styles.leftIcon}>
            {mode === 'camera' ? (
              <Ionicons name="camera-outline" size={22} color="#333" />
            ) : (
              <Image
                source={require('../../../assets/images/document-upload.png')}
                style={styles.icon}
              />
            )}
          </View>

          <View style={styles.textWrap}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subTitle}>
              PNG or JPG up to {maxSizeMB} mb
            </Text>
          </View>

          {mode === 'gallery' && (
            <Text style={styles.actionText}>Browse</Text>
          )}
        </TouchableOpacity>
      )}

      {/* UPLOADING */}
      {status === 'uploading' && (
        <View style={styles.uploadBox}>
          <View style={styles.leftIcon}>
            <Image
              source={require('../../../assets/images/document-upload.png')}
              style={styles.icon}
            />
          </View>

          <View style={styles.textWrap}>
            <Text style={styles.title}>Uploading....</Text>
            <Text style={styles.subTitle}>
              Please wait till the file is uploaded
            </Text>

            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${progress}%` }]}
              />
            </View>
          </View>

          <TouchableOpacity onPress={reset}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* DONE */}
      {((status === 'done' || selectedImage ) && status != 'uploading') && (
        <View style={styles.fileRow}>
          <Image source={{ uri: selectedImage || fileUri! }} style={styles.thumbnail} />

          <View style={{ flex: 1 }}>
            <Text style={styles.fileName} numberOfLines={1}>
              {selectedImage ? 'Uploaded' : fileName}
            </Text>
            <Text style={styles.fileSize}>Uploaded</Text>
          </View>

          <TouchableOpacity onPress={reset}>
            <Ionicons name="trash-outline" size={22} color="#e53935" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    // marginVertical: 16,
    marginTop: 16
  },

  uploadBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#dcdcdc',
    backgroundColor: '#fafafa',
  },

  leftIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#eaf1fb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  icon: {
    width: 22,
    height: 22,
  },

  textWrap: {
    flex: 1,
  },

  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },

  subTitle: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },

  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },

  close: {
    fontSize: 18,
    paddingHorizontal: 6,
    color: '#444',
  },

  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginTop: 8,
    overflow: 'hidden',
  },

  progressFill: {
    height: 6,
    backgroundColor: '#1aa34a',
  },

  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },

  thumbnail: {
    width: 42,
    height: 42,
    borderRadius: 6,
    marginRight: 10,
  },

  fileName: {
    fontSize: 14,
    fontWeight: '500',
  },

  fileSize: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
});
