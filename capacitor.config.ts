import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tkvocalfx.app',
  appName: 'TK Vocal FX',
  webDir: 'dist',
  android: {
    allowMixedContent: false
  }
};

export default config;
