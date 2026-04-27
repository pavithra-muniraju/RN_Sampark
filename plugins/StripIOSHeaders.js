const { withInfoPlist } = require("@expo/config-plugins");

const StripIOSHeaders = (config) => {
  return withInfoPlist(config, (config) => {
    const infoPlist = config.modResults;

    delete infoPlist.NSLocationAlwaysAndWhenInUseUsageDescription;
    delete infoPlist.NSLocationAlwaysUsageDescription;
    delete infoPlist.NSUserActivityTypes;
    delete infoPlist.NSMicrophoneUsageDescription;
    config.modResults.UIUserInterfaceStyle = "Light";
    return config;
  });
};

module.exports = StripIOSHeaders;
