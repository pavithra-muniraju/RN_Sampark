import Constants from "expo-constants";
import { initializeSslPinning } from 'react-native-ssl-public-key-pinning';
let isInitialized = false;

export const setupSSLPinning = async () => {
  if (isInitialized) return;
const { SSL_PRIMARY_HASH, SSL_DOMAIN, SSL_BACKUP_HASH } = Constants.expoConfig?.extra ?? {};
  try {
    await initializeSslPinning({
      [SSL_DOMAIN]: {
        includeSubdomains: true,
        publicKeyHashes: [
          SSL_PRIMARY_HASH,
          SSL_BACKUP_HASH,
        ],
      },
    });

    isInitialized = true;
    console.log('SSL Pinning initialized');
  } catch (error) {
    console.error('SSL Pinning failed:', error);
  }
};