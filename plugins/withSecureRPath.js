const { withXcodeProject } = require('@expo/config-plugins');

module.exports = (config) => {
  return withXcodeProject(config, (config) => {
    const xcodeProject = config.modResults;
    const configurations = xcodeProject.pbxProjectSection();

    for (const key in configurations) {
      if (typeof configurations[key] === 'object') {
        const buildSettings = configurations[key].buildSettings;
        if (buildSettings) {
          // 1. Remove insecure/unnecessary rpaths
          // 2. Ensure LD_RUNPATH_SEARCH_PATHS is minimized
          buildSettings['LD_RUNPATH_SEARCH_PATHS'] = [
            '$(inherited)',
            '@executable_path/Frameworks'
          ];
        }
      }
    }
    return config;
  });
};
