import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vn2000.app',
  appName: 'VN2000',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#f1f5f9',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
