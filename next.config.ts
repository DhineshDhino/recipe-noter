import type { NextConfig } from "next";
import { execSync } from "node:child_process";

const getGitCommitMessage = (): string => {
  const envMsg = process.env.VERCEL_GIT_COMMIT_MESSAGE?.split("\n")[0]?.trim();
  if (envMsg) return envMsg;
  try {
    return execSync("git log -1 --pretty=%s", { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
};

const commitSha =
  (process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "").slice(0, 7) ||
  "local";
const commitMessage =
  getGitCommitMessage() || "What 2 Cook cooking & voice workspace";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: process.env.npm_package_version || "0.1.0",
    NEXT_PUBLIC_BUILD_SHA: commitSha,
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString().slice(0, 10),
    NEXT_PUBLIC_BUILD_MESSAGE: commitMessage,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
