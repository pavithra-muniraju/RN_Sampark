import { CustomLoaderPillsType } from '@/components/mobile/CustomLoaderPillsType';
import { Ionicons } from '@expo/vector-icons';
import {
  BarcodeScanningResult,
  CameraType,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

import { addToCart } from '@/db/cartRepo';
import { getPartByBarcode, getParts, Part } from '@/db/partsRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { showSuccess } from '@/utils/toast';
import { NoProductFound } from './components/NoProductFound';
import { ScanFailed } from './components/ScanFailed';
import { ScanResultModal } from './components/ScanResultModal';



const SCAN_TIMEOUT_MS = 8000;

const ScanProductScreen = () => {
  const router = useRouter();
  const [facing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();

  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;

  const [flashOn, setFlashOn] = useState(false);
  const [scanned, setScanned] = useState(false);

  const [showFailedModal, setShowFailedModal] = useState(false);
  const [showNoProductModal, setShowNoProductModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);

  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');

  const [scannedPart, setScannedPart] = useState<Part | null>(null);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission]);

  // useEffect(() => {
  //   if (permission?.granted && !scanned) {
  //     timeoutRef.current = setTimeout(() => {
  //       if (!scanned) {
  //         setShowFailedModal(true);
  //       }
  //     }, SCAN_TIMEOUT_MS);
  //   }
  //   return () => {
  //     if (timeoutRef.current) clearTimeout(timeoutRef.current);
  //   };
  // }, [permission?.granted, scanned]);

  const processBarcode = (barcode: string) => {
    if (!barcode.trim()) return;

    setScanned(true);
    setShowFailedModal(false);
    setShowManualEntry(false);
    setManualBarcode('');

    console.log('barcode :>> ', barcode);

    // Extract code after the 3rd slash
    const barcodeParts = barcode.split('/');
    const searchCode = barcodeParts.length > 3 ? barcodeParts[3] : barcode.trim();

    console.log('searchCode :>> ', typeof searchCode, searchCode);
    const part = getPartByBarcode(searchCode.trim());
    console.log('part :>> ', part);

    if (part) {
      setScannedPart(part);
      setShowResultModal(true);
    } else {
      setShowNoProductModal(true);
    }
  };

  const onBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (scanned) return;
    processBarcode(data);
  };

  const reset = () => {
    setScanned(false);
    setScannedPart(null);
    setShowFailedModal(false);
    setShowNoProductModal(false);
    setShowResultModal(false);
    setShowManualEntry(false);
    setManualBarcode('');
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <CustomLoaderPillsType />
        <Text style={{ color: '#fff', marginTop: 20 }}>
          Initializing camera...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Camera permission required</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={{ color: 'blue', marginTop: 10 }}>
            Grant permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const parts = getParts(20, 0);

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing={facing}
        onBarcodeScanned={scanned ? undefined : onBarcodeScanned}
        enableTorch={flashOn}
      />

      <SafeAreaView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>Scan Barcode</Text>

        <TouchableOpacity onPress={() => setFlashOn(!flashOn)}>
          <Ionicons
            name={flashOn ? 'flash' : 'flash-outline'}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
      </SafeAreaView>

      <View style={styles.hint}>
        <Text style={styles.hintText}>Point camera at barcode</Text>
      </View>

      <ScanFailed
        visible={showFailedModal}
        onClose={reset}
        onScanAgain={reset}
        onTypeSearch={() => {
          setShowFailedModal(false);
          // setShowManualEntry(true);
          router.push({ pathname: '/pdse/(stack)/take-order/search-products/search-products-screen', params: {} })
        }}
      />

      <NoProductFound
        visible={showNoProductModal}
        onClose={reset}
        onScanAgain={reset}
      />

      <ScanResultModal
        visible={showResultModal}
        product={scannedPart}
        onClose={reset}
        onAddToCart={() => {
          console.log("Add to cart:", scannedPart?.id);
          if (scannedPart && customerId) {
            const pdse = getPdseCodeSync() || "";
            addToCart(pdse, customerId, scannedPart.sku_external_id, 1, scannedPart.price);
            showSuccess({ title: 'Add to Cart', message: "Iteam Added to Cart", position: "top" });
            setShowResultModal(false);
            router.replace({
              pathname: '/pdse/(stack)/cart/cart-screen',
              params: { fromScan: 'true' }
            });
          }
          reset();
        }}
        onViewDetails={(sku_external_id) => {
          router.push({
            pathname: '/pdse/(stack)/take-order/product-details/product-details-screen',
            params: { sku_external_id: sku_external_id }
          })
          reset();
        }}
      />

      {/* {showManualEntry && (
        <View style={styles.manualOverlay}>
          <View style={styles.manualBox}>
            <TextInput
              placeholder="Enter barcode"
              value={manualBarcode}
              onChangeText={setManualBarcode}
              keyboardType="numeric"
              onSubmitEditing={() => processBarcode(manualBarcode)}
            />
          </View>
        </View>
      )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    // height: 100,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { color: '#fff', fontSize: 18, fontWeight: '600' },
  hint: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 12,
    borderRadius: 20,
  },
  hintText: { color: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  manualOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  manualBox: {
    backgroundColor: '#fff',
    padding: 20,
    width: '80%',
    borderRadius: 12,
  },
});

export default ScanProductScreen;
