const { withAppBuildGradle, withXcodeProject } = require('@expo/config-plugins');

function addGradleObfuscation(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      config.modResults.contents += `

// === JS Obfuscation Hook ===
tasks.whenTaskAdded { task ->
    if (task.name == "bundleReleaseJsAndAssets") {
        task.doLast {
            println("🔒 Obfuscating JS bundle...")

            def bundleDir = "$buildDir/generated/assets/createBundleReleaseJsAndAssets"

            exec {
                workingDir rootDir
                commandLine "npx", "javascript-obfuscator",
                        bundleDir,
                        "--output", bundleDir,
                        "--compact", "true",
                        "--string-array", "true",
                        "--string-array-encoding", "base64",
                        "--rotate-string-array", "true",
                        "--control-flow-flattening", "false"
            }
        }
    }
}
`;
    }
    return config;
  });
}

function addXcodeObfuscation(config) {
  return withXcodeProject(config, (config) => {
    const project = config.modResults;

    const script = `
echo "🔒 Obfuscating JS bundle..."

JS_BUNDLE="$CONFIGURATION_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/main.jsbundle"

if [ -f "$JS_BUNDLE" ]; then
  npx javascript-obfuscator "$JS_BUNDLE" \
    --output "$JS_BUNDLE" \
    --compact true \
    --string-array true \
    --string-array-encoding base64 \
    --rotate-string-array true \
    --control-flow-flattening false
else
  echo "⚠️ JS bundle not found"
fi
`;

    const target = project.getFirstTarget().uuid;
    project.addBuildPhase(
      [],
      'PBXShellScriptBuildPhase',
      'Obfuscate JS Bundle',
      target,
      {
        shellPath: '/bin/sh',
        shellScript: script,
      }
    );

    return config;
  });
}

module.exports = function withObfuscation(config) {
  config = addGradleObfuscation(config);
  config = addXcodeObfuscation(config);
  return config;
};