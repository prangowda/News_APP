import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { fetchArticles } from '../services/gnewsApi';
import ArticleCard from '../components/ArticleCard';

const FetchArticlesScreen = () => {
  const [numArticles, setNumArticles] = useState('10');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    const num = parseInt(numArticles);
    if (isNaN(num) || num < 1 || num > 100) {
      Alert.alert('Error', 'Please enter a number between 1 and 100');
      return;
    }

    setLoading(true);
    try {
      const fetchedArticles = await fetchArticles(num);
      setArticles(fetchedArticles);
      if (fetchedArticles.length === 0) {
        Alert.alert('Info', 'No articles found');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch articles. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Number of Articles:</Text>
        <TextInput
          style={styles.input}
          value={numArticles}
          onChangeText={setNumArticles}
          keyboardType="numeric"
          placeholder="Enter number (1-100)"
        />
        <TouchableOpacity
          style={styles.button}
          onPress={handleFetch}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Fetch Articles</Text>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={articles}
        keyExtractor={(item, index) => item.url || index.toString()}
        renderItem={({ item }) => <ArticleCard article={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading && (
            <Text style={styles.emptyText}>
              Enter a number and click "Fetch Articles" to load news
            </Text>
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  inputContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  list: {
    paddingVertical: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
});

export default FetchArticlesScreen;

