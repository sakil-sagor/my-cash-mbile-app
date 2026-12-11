// import { ExpoConfig, ConfigContext } from 'expo/config';

// export default ({ config }: ConfigContext): ExpoConfig => ({
//   ...config,
//   name: 'my-cash-mobile',
//   slug: 'my-cash-mobile',
//   scheme: 'mycash',
//   version: '1.0.0',
//   orientation: 'portrait',
//   icon: './assets/icon.png',
//   userInterfaceStyle: 'light',
//   ios: {
//     supportsTablet: true,
//   },
//   android: {
//     adaptiveIcon: {
//       backgroundColor: '#E6F4FE',
//       foregroundImage: './assets/android-icon-foreground.png',
//       backgroundImage: './assets/android-icon-background.png',
//       monochromeImage: './assets/android-icon-monochrome.png',
//     },
//     predictiveBackGestureEnabled: false,
//   },
//   web: {
//     favicon: './assets/favicon.png',
//   },
//   plugins: ['expo-secure-store', 'expo-web-browser'],
//   extra: {
//     apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000',
//     googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
//     googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
//     googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
//   },
// });

import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,

  name: 'my-cash-mobile',
  slug: 'my-cash-mobile',
  scheme: 'mycash',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',

  ios: {
    supportsTablet: true,
  },

  android: {
    package: 'com.sakilsagor.mycashmobile',

    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },

    predictiveBackGestureEnabled: false,
  },

  web: {
    favicon: './assets/favicon.png',
  },

  plugins: [
    'expo-secure-store',
    'expo-web-browser',
    'expo-status-bar',
    '@react-native-community/datetimepicker',
  ],

  extra: {
    ...config.extra,

    apiUrl:
      process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000',

    googleWebClientId:
      process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',

    googleIosClientId:
      process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',

    googleAndroidClientId:
      process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',

    eas: {
      ...config.extra?.eas,
      projectId: '5757a6ae-d51a-4af6-85ec-708452c9271e',
    },
  },
});
