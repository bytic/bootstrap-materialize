const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const entry = (name) => [
  path.join(__dirname, `scss/${name}.scss`),
  path.join(__dirname, `js/${name}.js`),
];

module.exports = {
  entry: {
    // Theme styles only
    materialize: entry('materialize'),
    // Bootstrap, compiled with the theme's variables
    'materialize-vendors': entry('materialize-vendors'),
  },

  output: {
    path: path.join(__dirname, 'dist'),
    publicPath: '/dist/',
    filename: 'js/[name].js',
  },

  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          {
            loader: 'sass-loader',
            options: {
              sassOptions: {
                quietDeps: true,
                // Bootstrap 5 is written with @import
                silenceDeprecations: ['import', 'global-builtin', 'color-functions'],
              },
            },
          },
        ],
        sideEffects: true,
      },
    ],
  },

  plugins: [new MiniCssExtractPlugin({ filename: 'css/[name].css' })],

  performance: { hints: false },
};
