/** @type {import('next').NextConfig} */

// GitHub Actions exposes GITHUB_REPOSITORY as "owner/repository".
// For a project site, assets need the repository name as a base path.
// For a user/organization site (owner.github.io), no base path is needed.
const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
const isUserOrOrgSite = repository?.toLowerCase() === `${process.env.GITHUB_REPOSITORY?.split("/")[0]?.toLowerCase()}.github.io`;
const basePath = process.env.GITHUB_ACTIONS === "true" && repository && !isUserOrOrgSite
  ? `/${repository}`
  : "";

const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
