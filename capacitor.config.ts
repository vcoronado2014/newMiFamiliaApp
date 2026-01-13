import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.misaludfamiliar.com',
  appName: 'MiSaludFamiliar',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: "#13778E", 
      androidSplashResourceName: "ic_launcher", 
      androidScaleType: "CENTER_INSIDE",
      showSpinner: false
    },
    CapacitorHttp: {
      enabled: true 
    }
  }
};

export default config;
