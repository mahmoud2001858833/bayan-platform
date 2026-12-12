/**
 * Plain static files (out/). BAYAN_BASE_PATH=/bayan builds the copy served at afaqalilm.com/bayan/
 * (`npm run build:afaq`); without it the same files work at the root of any domain.
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath: process.env.BAYAN_BASE_PATH || "",
};

export default nextConfig;
