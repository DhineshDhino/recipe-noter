import { getCloudCapabilities, getCloudMode } from '@/lib/env';

const jsonResponse = (data: unknown, options: { status?: number } = {}) => {
  if (typeof Response !== 'undefined' && typeof Response.json === 'function') {
    return Response.json(data, options);
  }
  return {
    status: options.status || 200,
    json: async () => data,
  } as Response;
};

export async function GET() {
  return jsonResponse({
    ok: true,
    app: 'what-2-cook',
    version: process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0',
    commitSha:
      (process.env.VERCEL_GIT_COMMIT_SHA || process.env.NEXT_PUBLIC_BUILD_SHA || 'local').slice(
        0,
        7
      ),
    commitMessage:
      (process.env.VERCEL_GIT_COMMIT_MESSAGE || process.env.NEXT_PUBLIC_BUILD_MESSAGE || '')
        .split('\n')[0]
        .trim() || null,
    buildTime: process.env.NEXT_PUBLIC_BUILD_TIME || null,
    mode: getCloudMode(),
    capabilities: getCloudCapabilities(),
  });
}
