import "dotenv/config";
import StripIOSHeaders from "./plugins/StripIOSHeaders";
export default {
  expo: {
    name: "Sampark",
    slug: "sampark",
    scheme: "sampark", 
    icon: "./assets/images/Sampark_App_Logo.png",
    version: "1.11.0",
    ios: {
      bundleIdentifier: "com.hero.samparkd",
      buildNumber: "1",
      config: {
        googleMapsApiKey: process.env.GOOGLE_MAPS_KEY,
      },
      infoPlist: {
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: false,
          NSAllowsLocalNetworking: false
        },
        NSLocationWhenInUseUsageDescription:
          "$(PRODUCT_NAME) needs your location to mark attendance and check-in.",
      }
    },

    android: {
      package: "com.hero.samparkd",
      versionCode: 9,
      minSdkVersion: 29,
      permissions: ["ACCESS_FINE_LOCATION"],
      config: {
        googleMaps: {
          apiKey: process.env.GOOGLE_MAPS_KEY,
        },
      },
    },

    web: {
      favicon: "./assets/images/Sampark_App_Logo.png",
      meta: {
        viewport: "width=1280, initial-scale=1",
      },
      manifest: {
        name: "Sampark Web",
        short_name: "Sampark",
        icons: [
          {
            src: "./assets/images/Sampark_App_Logo.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    },
    "plugins": [
      StripIOSHeaders,
      [
        "expo-router",
        {
          "headers": {
            "X-Frame-Options": "DENY",
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "X-XSS-Protection": "1; mode=block",
            "Cross-Origin-Embedder-Policy": "credentialless",
            "Cross-Origin-Opener-Policy": "same-origin",
            "Cache-Control": "no-store"
          }
        }
      ],
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/Sampark_App_Logo.png",
          "imageWidth": 210,
          "resizeMode": "contain",
          "backgroundColor": "#ffffff",
          "dark": {
            "backgroundColor": "#000000"
          }
        }
      ],
      [
        "expo-build-properties",
        {
          "android": {
            "minSdkVersion": 29,
            "buildArchs": ["arm64-v8a", "armeabi-v7a"],
            "enableBundleCompression": false,
            "enableMinifyInReleaseBuilds": true,
            "enableShrinkResourcesInReleaseBuilds": true,
            "enablePngCrunchInReleaseBuilds": false,
            "useLegacyPackaging": false,
            "networkInspector": false,
            "useDayNightTheme": false,
            "usesCleartextTraffic": false,
          },
          "ios": {
            "ccacheEnabled": true,
            "privacyManifestAggregationEnabled": true,
            "networkInspector": false
          }
        }
      ]
    ],
    extra: {
      API_BASE_URL: process.env.API_BASE_URL,
      OFFER_SECURITY_UTIL_KEY: process.env.OFFER_SECURITY_UTIL_KEY,
      OFFER_SECURITY_UTIL_INIT_VECTOR:
        process.env.OFFER_SECURITY_UTIL_INIT_VECTOR,
      SECRET_KEY: process.env.SECRET_KEY,
      SSL_PRIMARY_HASH: process.env.SSL_PRIMARY_HASH,
      SSL_DOMAIN: process.env.SSL_DOMAIN,
      SSL_BACKUP_HASH: process.env.SSL_BACKUP_HASH,
      DRUTA_API_URL: process.env.DRUTA_API_URL,
      DRUTA_APIM_SUBSCRIPTION_KEY: process.env.DRUTA_APIM_SUBSCRIPTION_KEY,
    },
  },
};