# News App

A simple React Native mobile app that interacts with the GNews API to fetch and search news articles.

## Features

- **Fetch N Articles**: Get top headlines by specifying the number of articles to fetch (1-100)
- **Search by Keywords**: Search for articles using keywords
- **Find by Title/Author**: Find articles by matching title or author name

## Requirements

- **Node.js**: Version 20.19.4 or higher (required for Expo SDK 54)
- **npm**: Version 9 or higher
- **Expo Go**: App version supporting SDK 54

## Setup

1. **Install/Upgrade Node.js** (if needed):
   - Download Node.js 20.x or higher from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version` (should show v20.x.x or higher)

2. Install dependencies:
```bash
npm install
```

3. Start the Expo development server:
```bash
npm start
```

4. Run on your device:
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `a` for Android emulator
   - Or press `i` for iOS simulator

## Troubleshooting

If you encounter `TypeError: configs.toReversed is not a function`:
- This error occurs when using Node.js version 18 or lower
- **Solution**: Upgrade to Node.js 20.19.4 or higher (required for Expo SDK 54)

## Project Structure

```
NewsApp/
├── App.js                 # Main app component with navigation
├── services/
│   └── gnewsApi.js       # GNews API service functions
├── screens/
│   ├── FetchArticlesScreen.js
│   ├── SearchScreen.js
│   └── FindArticleScreen.js
└── components/
    └── ArticleCard.js    # Reusable article card component
```

## API Key

The app uses the GNews API with the provided API key. The API key is configured in `services/gnewsApi.js`.

## Technologies Used

- React Native
- Expo
- React Navigation
- GNews API

