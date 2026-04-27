import { COLORS } from '@/constants/theme';
import { FlatList, FlatListProps, StyleSheet, View } from 'react-native';
import Pagination from './Pagination';

interface DataTableProps<T> extends FlatListProps<T> {
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  hidePagination?: boolean;
}

export default function DataTable<T>({ 
  currentPage = 1, 
  totalPages = 1, 
  onPageChange = () => {}, 
  hidePagination = false,
  style,
  ...flatListProps 
}: Readonly<DataTableProps<T>>) {
  return (
    <View style={[styles.container, style]}>
      <FlatList
        {...flatListProps}
        contentContainerStyle={[{ paddingBottom: hidePagination ? 18 : 0 }, flatListProps.contentContainerStyle]} // Scaled from 24
      />
      {!hidePagination && totalPages > 0 && (
        <View style={styles.footer}>
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={onPageChange} 
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 6, // Scaled from 8
    overflow: 'hidden',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.colorEEEEEE,
    backgroundColor: COLORS.colorFFFFFF,
  }
});