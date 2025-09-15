// components/ProductList.tsx
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';

type Product = {
  id: number;
  title: string;
  category: string;
};

const Category = [
  { label: "mens's clothing", value: "men's clothing" },
  { label: 'jewelery', value: 'jewelery' },
  { label: 'electronics', value: 'electronics' },
  { label: "womens's clothing", value: "women's clothing" },
];

const ProductList = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [Seletedcategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetch('https://fakestoreapi.com/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const c = Seletedcategory ? Seletedcategory.trim().toLowerCase() : '';

    if (!q && !c) return products;
    // if (!q && !c) return [];

    return products.filter(p => {
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      const matchesCategory = !c || p.category.toLowerCase() === c;

      return matchesCategory && matchesQuery;
    });
  }, [products, query, Seletedcategory]);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <View style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.category}>{item.category}</Text>
      </View>
    ),
    [],
  );

  if (loading) {
    return <ActivityIndicator size="large" style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by name or catagory"
        placeholderTextColor={'#eeebebff'}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.search}
      />

      <Dropdown
        data={Category}
        placeholder="select category"
        placeholderStyle={{ color: '#737171ff' }}
        search
        searchPlaceholder="Search..."
        value={Seletedcategory}
        onChange={item => setSelectedCategory(item.value)}
        labelField="label"
        valueField="value"
        style={{ borderWidth: 1 }}
      />
      <TouchableOpacity
        style={styles.clearFilterButton}
        onPress={() => {
          setSelectedCategory('');
          setQuery('');
        }}
      >
        <Text style={styles.filterText}>Clear Filters</Text>
      </TouchableOpacity>

      <FlatList
        data={filteredProducts}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={{ alignSelf: 'center', fontWeight: 'bold' }}>
            No Result
          </Text>
        }
      />
    </View>
  );
};

export default ProductList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  category: {
    fontSize: 14,
    color: 'gray',
  },
  search: {
    backgroundColor: '#908e8eff',
    padding: 10,
    borderRadius: 20,
    marginTop:30,
    marginBottom:30,
  },
  clearFilterButton: {
    backgroundColor: '#d00a0aff',
    padding: 5,
    margin: 'auto',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
  },
  filterText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
