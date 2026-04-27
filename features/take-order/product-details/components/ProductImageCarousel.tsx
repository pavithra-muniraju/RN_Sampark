import React, { useState } from 'react';
import { Dimensions, Image, ScrollView, StyleSheet, View } from 'react-native';

interface ProductImageCarouselProps {
    images?: string[];
}

const { width } = Dimensions.get('window');

export default function ProductImageCarousel({ images = [] }: ProductImageCarouselProps) {
    const [activeSlide, setActiveSlide] = useState(0);

    // Fallback image if none provided
    const displayImages = images.length > 0 ? images : ['https://via.placeholder.com/400x400.png?text=No+Image'];

    const handleScroll = (event: any) => {
        const slide = Math.ceil(event.nativeEvent.contentOffset.x / event.nativeEvent.layoutMeasurement.width);
        if (slide !== activeSlide) {
            setActiveSlide(slide);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerIcons}>
                {/* Icons will be overlayed by main screen header or handled there. 
                   Design shows back button and share/heart on top of image sometimes 
                   or distinct header. ListHeader usually scrolls *with* content. 
                   Let's assume the screen header is separate or absolute. 
                   For now, just the carousel.
               */}
            </View>
            <ScrollView
                pagingEnabled
                horizontal
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                style={styles.scrollView}
            >
                {displayImages.map((img, index) => (
                    <Image
                        key={index}
                        source={{ uri: img }}
                        style={styles.image}
                        resizeMode="contain"
                    />
                ))}
            </ScrollView>
            <View style={styles.pagination}>
                {displayImages.map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            index === activeSlide ? styles.activeDot : styles.inactiveDot
                        ]}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 300,
        backgroundColor: '#fff',
        position: 'relative',
        width: '95%',
        borderBottomRightRadius: 12,
        borderBottomLeftRadius: 12,
        alignSelf: 'center',
        marginBottom: 10,
 
    },
    headerIcons: {
        // Placeholder for absolute positioned icons if needed inside component
    },
    scrollView: {
        width: '100%',
        height: '100%',
     
    },
    image: {
        width: width, // Full width
        height: 300,
    },
    pagination: {
        flexDirection: 'row',
        position: 'absolute',
        bottom: 16,
        alignSelf: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: '#111827',
    },
    inactiveDot: {
        backgroundColor: '#D1D5DB',
    },
});
