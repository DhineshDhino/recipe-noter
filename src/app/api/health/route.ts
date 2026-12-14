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
    mode: getCloudMode(),
    capabilities: getCloudCapabilities(),
  });
}
