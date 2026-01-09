const API_KEY = '9c434d293188c52b6880a2647a63e9d7';
const BASE_URL = 'https://gnews.io/api/v4';

/**
 * Helper function to retry API calls on 500 errors
 */
const fetchWithRetry = async (url, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);
      
      if (response.status === 500 && i < maxRetries - 1) {
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        continue;
      }
      
      return response;
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
};

/**
 * Fetch N news articles
 * @param {number} max - Maximum number of articles to fetch
 * @param {string} lang - Language code (default: 'en')
 * @param {string} country - Country code (default: 'us')
 * @returns {Promise} Array of articles
 */
export const fetchArticles = async (max = 10, lang = 'en', country = 'us', category = 'general') => {
  try {
    // Using top-headlines endpoint to fetch N articles
    const url = `${BASE_URL}/top-headlines?category=${category}&lang=${lang}&country=${country}&max=${max}&apikey=${API_KEY}`;
    const response = await fetchWithRetry(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error ${response.status}:`, errorText);
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    return data.articles || [];
  } catch (error) {
    console.error('Error fetching articles:', error);
    throw error;
  }
};

/**
 * Search articles by keywords
 * @param {string} query - Search keywords
 * @param {number} max - Maximum number of articles to fetch
 * @param {string} lang - Language code (default: 'en')
 * @returns {Promise} Array of articles
 */
export const searchArticles = async (query, max = 10, lang = 'en', country = 'us') => {
  try {
    const url = `${BASE_URL}/search?q=${encodeURIComponent(query)}&lang=${lang}&country=${country}&max=${max}&apikey=${API_KEY}`;
    const response = await fetchWithRetry(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error ${response.status}:`, errorText);
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    return data.articles || [];
  } catch (error) {
    console.error('Error searching articles:', error);
    throw error;
  }
};

/**
 * Find article by title or author
 * @param {string} searchTerm - Title or author name to search for
 * @param {number} max - Maximum number of articles to fetch for searching
 * @returns {Promise} Array of matching articles
 */
export const findArticleByTitleOrAuthor = async (searchTerm, max = 50) => {
  try {
    // First, fetch a larger set of articles to search through
    const articles = await fetchArticles(max);
    
    // Filter articles by title or author (case-insensitive)
    const searchLower = searchTerm.toLowerCase();
    const matchingArticles = articles.filter(article => {
      const titleMatch = article.title?.toLowerCase().includes(searchLower);
      const authorMatch = article.source?.name?.toLowerCase().includes(searchLower) ||
                         article.author?.toLowerCase().includes(searchLower);
      return titleMatch || authorMatch;
    });
    
    return matchingArticles;
  } catch (error) {
    console.error('Error finding article:', error);
    throw error;
  }
};

