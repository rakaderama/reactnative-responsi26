module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@expo/vector-icons$': '<rootDir>/__mocks__/expo-vector-icons.tsx',
    '^expo-router$': '<rootDir>/__mocks__/expo-router.tsx',
    '^expo-splash-screen$': '<rootDir>/__mocks__/expo-splash-screen.ts',
    '^expo-constants$': '<rootDir>/__mocks__/expo-constants.ts',
    '^expo-location$': '<rootDir>/__mocks__/expo-location.ts',
    '^firebase/(.*)$': '<rootDir>/__mocks__/firebase.ts',
    '^.*assets/html/map\\.html$': '<rootDir>/__mocks__/map-html.js',
    '^react-native-maps$': '<rootDir>/__mocks__/react-native-maps.tsx',
    '^react-native-webview$': '<rootDir>/__mocks__/react-native-webview.tsx',
    '^react-native-safe-area-context$': '<rootDir>/__mocks__/safe-area-context.tsx',
  },
};
