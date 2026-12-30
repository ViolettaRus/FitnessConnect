const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const path = require("path");

module.exports = (_env, { mode } = {}) => {
  const remote = (name, env, port, path) => {
    const url = process.env[env] || (mode === "production" ? `/remotes/${path}/remoteEntry.js` : `http://localhost:${port}/remoteEntry.js`);
    return `${name}@${url}`;
  };
  return {
  entry: "./src/index.ts",
  output: {
    publicPath: "/",
    clean: true,
  },
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx"],
  },
  module: {
    rules: [
      {
        test: /\.[tj]sx?$/,
        loader: "babel-loader",
        exclude: /node_modules/,
        options: {
          presets: [
            "@babel/preset-env",
            ["@babel/preset-react", { runtime: "automatic" }],
            "@babel/preset-typescript",
          ],
        },
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "host",
      filename: "remoteEntry.js",
      exposes: {
        "./shared": "./src/shared",
        "./shared/components": "./src/shared/components",
      },
      remotes: {
        mfeMain: remote("mfeMain", "MFE_MAIN_URL", 5174, "main"),
        mfeProgress: remote("mfeProgress", "MFE_PROGRESS_URL", 5175, "progress"),
        mfeCoach: remote("mfeCoach", "MFE_COACH_URL", 5176, "coach"),
        mfePlan: remote("mfePlan", "MFE_PLAN_URL", 5177, "plan"),
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.2.0" },
        "react-dom": { singleton: true, requiredVersion: "^18.2.0" },
        "react-router-dom": { singleton: true, requiredVersion: "^6.22.0" },
        "@reduxjs/toolkit": { singleton: true, requiredVersion: "^2.12.0" },
        "react-redux": { singleton: true, requiredVersion: "^9.3.0" },
      },
    }),
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),
  ],
  devServer: {
    port: 5173,
    proxy: [{ context: ["/api"], target: process.env.API_TARGET || "http://localhost:8080" }],
    historyApiFallback: true,
    hot: true,
  },
  };
};
