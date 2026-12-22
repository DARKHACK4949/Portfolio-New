/** Static export: the whole site builds to plain files in /out, so it can live on Vercel, Netlify or GitHub Pages. */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  reactStrictMode: true,
};
export default nextConfig;
