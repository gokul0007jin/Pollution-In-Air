/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Support GLSL shader imports
    config.module.rules.push({
      test: /\.(glsl|vert|frag)$/,
      use: 'raw-loader',
      exclude: /node_modules/,
    });
    return config;
  },
  images: {
    domains: ['tile.openstreetmap.org'],
  },
};

module.exports = nextConfig;
