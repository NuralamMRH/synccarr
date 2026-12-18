const { withProjectBuildGradle } = require("expo/config-plugins");

const MARKER = "SyncCarrRnscreensCacheFix";
const GRADLE_FIX = `
allprojects {
  tasks.configureEach { task ->
    if (task.project.path == ':react-native-screens') {
      task.outputs.doNotCacheIf('${MARKER}') { true }
    }
  }
}
`;

module.exports = function withReactNativeScreensCacheFix(config) {
  return withProjectBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== "groovy") {
      throw new Error(
        "withReactNativeScreensCacheFix only supports Groovy build.gradle"
      );
    }
    if (!cfg.modResults.contents.includes(MARKER)) {
      cfg.modResults.contents = `${cfg.modResults.contents.trimEnd()}\n${GRADLE_FIX}`;
    }
    return cfg;
  });
};
