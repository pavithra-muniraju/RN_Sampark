import appTheme from '@/constants/theme';
import { getPartById } from '@/db/partsRepo';
import { useAddToWishlistMutation, useGetWishlistQuery, useRemoveFromWishlistMutation } from '@/services/wishlist.api';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { SectionList, StatusBar, StyleSheet, TouchableOpacity, View, ViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HighlightsSection from './components/HighlightsSection';
import ProductImageCarousel from './components/ProductImageCarousel';
import ProductInfoHeader from './components/ProductInfoHeader';
import ProductTabs, { ProductTab } from './components/ProductTabs';

export default function ProductDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  console.log('params :>> ', params);
  const skuId = params.sku_external_id as string;

  const product = getPartById(skuId);

  const [activeTab, setActiveTab] = useState<ProductTab>('Details');
  const sectionListRef = useRef<SectionList>(null);
  const isProgrammaticScroll = useRef(false);

  const { data: wishlistItems } = useGetWishlistQuery();
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const isInWishlist = wishlistItems?.some(w => w.id === product?.id);

  const handleWishlistToggle = () => {
    if (!product) return;
    if (isInWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  // ListHeaderComponent content (Components above the tabs)
  const renderListHeader = () => (
    <View>
      {renderNavbar()}
      <ProductImageCarousel images={product.productImagePath ? [`https://uat-apim.heromotocorp.com/sampark/parts/${product.productImagePath}`] : []} />
      <ProductInfoHeader product={product} />
    </View>
  );

  // Single section for all tabbed content
  const sections = [
    {
      title: 'Details',
      data: ['Details', 'Classification'] as ProductTab[],
    }
  ];

  const handleTabPress = (tab: ProductTab) => {
    isProgrammaticScroll.current = true;
    setActiveTab(tab);

    // Find index of the tab in the data array
    const itemIndex = sections[0].data.indexOf(tab);

    if (itemIndex !== -1) {
      sectionListRef.current?.scrollToLocation({
        sectionIndex: 0,
        itemIndex: itemIndex,
        viewOffset: 56, // Height of the sticky tabs header
        animated: true,
      });
    }

    setTimeout(() => isProgrammaticScroll.current = false, 500);
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (isProgrammaticScroll.current) return;

    // Find the first visible item that is one of our tabs
    const visibleItem = viewableItems.find(v =>
      v.item && ['Details', 'Classification'].includes(v.item)
    );

    if (visibleItem) {
      setActiveTab(visibleItem.item as ProductTab);
    }
  }).current;

  // Viewability config
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 10
  }).current;

  const renderNavbar = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
        <Feather name="arrow-left" size={22} color={appTheme.COLORS.colorFFFFFF} />
      </TouchableOpacity>

      <View style={{ flexDirection: 'row' }}>
        <TouchableOpacity style={[styles.iconBtn, { marginRight: 10 }]} onPress={handleWishlistToggle}>
          <Ionicons
            name={isInWishlist ? "heart" : "heart-outline"}
            size={22}
            color={isInWishlist ? "#EF4444" : appTheme.COLORS.colorFFFFFF}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <Feather name="share-2" size={18} color={appTheme.COLORS.colorFFFFFF} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!product) return null;

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" />


      <SectionList
        ref={sectionListRef}
        sections={sections}
        keyExtractor={(item) => item}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderListHeader}
        renderItem={({ item }) => {
          switch (item) {
            case 'Details': return <HighlightsSection data={product} title={"Details"} />;
            case 'Classification': return <HighlightsSection data={product} title={"Classification"} />;
            default: return null;
          }
        }}
        renderSectionHeader={() => (
          <ProductTabs activeTab={activeTab} onTabPress={handleTabPress} />
        )}
        stickySectionHeadersEnabled={true}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    zIndex: 10,
    alignSelf: 'center',
    width: '95%',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderTopRightRadius: 12,
    borderTopLeftRadius: 12,
  },
  iconBtn: {
    backgroundColor: appTheme.COLORS.color1E1E1E70,
    height: 32,
    width: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});