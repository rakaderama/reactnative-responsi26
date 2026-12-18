const expoTransformer = require('@expo/metro-config/build/babel-transformer');

module.exports = {
  ...expoTransformer,
  transform(input) {
    const normalizedFilename = input.filename.replace(/\\/g, '/');

    if (normalizedFilename.includes('/expo-router/_ctx')) {
      input.options.customTransformOptions = {
        ...input.options.customTransformOptions,
        routerRoot: 'src/app',
      };
    }

    return expoTransformer.transform(input);
  },
};
