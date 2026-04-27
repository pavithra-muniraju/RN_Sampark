import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import { getCategoriesPaginated, getParts, Part, searchParts } from "@/db/partsRepo";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React from "react";
import {
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProductCard from "../components/products/ProductCard";
import SearchBar from "../components/SearchBar";
import { HighlightText } from "./components/HighlightText";
import NoProductFound from "./components/NoProductFound";
import SearchResultCard from "./components/SearchResultCard";


const RECENT_SEARCHES = [
    { id: "1", text: "Tyre" },
    { id: "2", text: "Steering wheel" },
    { id: "3", text: "Brake" },
    { id: "4", text: "Tank cov" },
];

const CATEGORY_ICON = require("../../../assets/images/eye.png");


const SearchProductsScreen = () => {
    const CATEGORY_PAGE_SIZE = 20;
    const [showAllCategories, setShowAllCategories] = React.useState(false);
    const [searchText, setSearchText] = React.useState("");
    const [categories, setCategories] = React.useState<
        { id: string; name: string }[]
    >([]);
    const [page, setPage] = React.useState(0);
    const [hasMore, setHasMore] = React.useState(true);
    const [loading, setLoading] = React.useState(false);
    const loadingRef = React.useRef(false);
    const [searchResults, setSearchResults] = React.useState<Part[]>([]);



    React.useEffect(() => {
        loadCategories();
    }, []);

    React.useEffect(() => {
        if (searchText.trim() === "") {
            setSearchResults([]);
            return;
        }

        const results = searchParts(searchText.trim());
        setSearchResults(results);
    }, [searchText]);

    const displayCategories = [
        ...categories.slice(0, 5),
        { id: "view_all", name: "View All" },
    ];

    const loadCategories = React.useCallback(() => {
        if (loadingRef.current || !hasMore) return;

        loadingRef.current = true;
        console.log("reached end");

        const data = getCategoriesPaginated(
            CATEGORY_PAGE_SIZE,
            page * CATEGORY_PAGE_SIZE
        );

        setCategories(prev => [...prev, ...data]);
        setPage(prev => prev + 1);
        setHasMore(data.length === CATEGORY_PAGE_SIZE);

        loadingRef.current = false;
    }, [page, hasMore]);



    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 8 }}>
                    <Ionicons name="arrow-back" size={24} color="#111" />
                </TouchableOpacity>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                    <SearchBar
                        autoFocus
                        onChangeText={setSearchText}
                        value={searchText}
                    />
                </View>
            </View>

            {searchText == "" && (
                <>
                    <View style={styles.recentHeader}>
                        <Text style={styles.heading}>Recent Searches</Text>
                        <TouchableOpacity>
                            <Text style={styles.clearAll}>Clear All</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.recentContainer}>
                        {RECENT_SEARCHES.map((item) => (
                            <TouchableOpacity key={item.id} style={styles.recentItem} onPress={() => setSearchText(item.text)}>
                                <Ionicons name="search-outline" size={18} color="#8A8A8A" />
                                <Text style={styles.recentText}>{item.text}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>


                    {/* Categories */}
                    <Text style={styles.heading}>Categories</Text>

                    <View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.categoryRow}
                        >
                            {displayCategories.map((item) => {
                                const isViewAll = item.id === "view_all";

                                return (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={[
                                            styles.categoryCard,
                                            isViewAll && styles.viewAllCard,
                                        ]}
                                        onPress={() => {
                                            if (isViewAll) {
                                                setShowAllCategories(true);
                                            } else {
                                                router.push({
                                                    pathname: "/pdse/(stack)/take-order/search-products/search-results-screen",
                                                    params: { categoryId: item.id },
                                                });
                                            }
                                        }}
                                    >
                                        <Image
                                            source={CATEGORY_ICON}
                                            style={styles.categoryIcon}
                                        />

                                        <Text style={styles.categoryText}>
                                            {isViewAll ? "View All" : item.name}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}

                        </ScrollView>
                    </View>

                    {/* Frequently Bought */}
                    <Text style={styles.heading}>Frequently bought by Nisha Motor..</Text>
                    <View style={{ flexGrow: 1 }}>
                        <FlatList
                            data={getParts(10, 0)}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={(item) => item.id}
                            contentContainerStyle={{ width: '50%' }}
                            renderItem={({ item }) => (
                                <View style={{ padding: 6 }}>
                                    <ProductCard item={item} />
                                </View>
                            )}
                        />
                    </View>

                </>
            )}

            {searchText !== "" && (
                <View style={{ flex: 1, marginTop: 16 }}>
                    {searchResults.length === 0 ? (
                        <NoProductFound searchText={searchText} />
                    ) : (
                        <>
                            {searchResults.slice(0, 3).map((item: Part) => (
                                <SearchResultCard
                                    key={item.id}
                                    image={item.productImagePath ? { uri: `https://uat-apim.heromotocorp.com/sampark/parts/${item.productImagePath}` } : CATEGORY_ICON}
                                    name={<HighlightText text={item.name} highlight={searchText} style={{ fontFamily: 'Archivo', fontSize: 14 }} highlightStyle={{ backgroundColor: 'yellow' }} />}
                                    sku={item.sku_external_id}
                                    tags={''}
                                    badge={''}
                                    searchText={searchText}
                                    onPress={() => router.push({
                                        pathname: '/pdse/(stack)/take-order/product-details/product-details-screen',
                                        params: { sku_external_id: item.sku_external_id }
                                    })}
                                />
                            ))}

                            {searchResults.length > 3 && (
                                <TouchableOpacity
                                    style={{ paddingVertical: 12 }}
                                    onPress={() =>
                                        router.push({
                                            pathname: '/pdse/(stack)/take-order/search-products/search-results-screen',
                                            params: { q: searchText },
                                        })
                                    }
                                >
                                    <Text style={{ fontFamily: "Archivo", fontSize: 14 }}>
                                        See all {searchResults.length} results for "{searchText}" →
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </>
                    )}
                </View>
            )}

            <EmptyModalComponent
                visible={showAllCategories}
                scrollEnabled={false}
                onClose={() => setShowAllCategories(false)}
            >
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>All Categories</Text>

                    <TouchableOpacity onPress={() => setShowAllCategories(false)}>
                        <Ionicons name="close" size={22} color="#111" />
                    </TouchableOpacity>
                </View>

                <View style={{ height: 1, backgroundColor: '#E5E7EB', marginHorizontal: 16, marginBottom: 16 }} />

                <FlatList
                    data={categories}
                    numColumns={4}
                    columnWrapperStyle={{ alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, justifyContent: 'space-between' }}
                    keyExtractor={item => item.id}
                    onEndReached={loadCategories}
                    onEndReachedThreshold={0.8}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.modalCategoryCard}
                            onPress={() => {
                                setShowAllCategories(false);
                                router.push({
                                    pathname: "/pdse/(stack)/take-order/search-products/search-results-screen",
                                    params: { categoryId: item.id, categoryName: item.name },
                                });
                            }}
                        >
                            <Image source={CATEGORY_ICON} style={styles.categoryIcon} />
                            <Text style={styles.categoryText}>{item.name}</Text>
                        </TouchableOpacity>
                    )}
                    ListFooterComponent={
                        hasMore ? (
                            <Text style={{ textAlign: "center", padding: 16 }}>
                                Loading…
                            </Text>
                        ) : null
                    }
                />


            </EmptyModalComponent>
        </SafeAreaView>
    );
};

export default SearchProductsScreen;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F4F8FC",
        paddingHorizontal: 16,
    },

    /* Heading */
    heading: {
        fontFamily: "Archivo",
        fontWeight: "700",
        fontSize: 18,
        lineHeight: 18,
        letterSpacing: 0,
        color: "#111",
        marginTop: 20,
        marginBottom: 12,
    },

    /* Categories */
    categoryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
    },

    categoryCard: {
        width: 80,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        alignItems: "center",
        paddingVertical: 12,
    },

    categoryIcon: {
        width: 32,
        height: 32,
        resizeMode: "contain",
        marginBottom: 8,
    },

    categoryText: {
        fontFamily: "Archivo",
        fontWeight: "600",
        fontSize: 12,
        lineHeight: 12,
        letterSpacing: 0,
        textAlign: "center",
        color: "#111",
    },

    /* Products */
    productRow: {
        marginBottom: 12,
    },

    /* Recent Searches */
    recentHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        // marginTop: 10,
    },

    clearAll: {
        fontFamily: "Archivo",
        fontSize: 14,
        fontWeight: "400",
        textDecorationLine: "underline",
        color: "#111",
    },

    recentContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginTop: 12,
    },

    recentItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
    },

    recentText: {
        fontFamily: "Archivo",
        fontWeight: "400",
        fontSize: 14,
        lineHeight: 14,
        letterSpacing: 0,
        color: "#111",
    },
    /* View All */
    viewAllCard: {
        justifyContent: "center",
    },

    /* Modal */
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 16,
        marginBottom: 16,
    },

    modalTitle: {
        fontFamily: "Archivo",
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
    },

    modalGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        paddingHorizontal: 16,
        paddingBottom: 24,
    },

    modalCategoryCard: {
        width: "22%",
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        alignItems: "center",
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },


});
