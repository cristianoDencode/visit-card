export type ApiError = { code: string; message: string };

export function ok<T>(data: T, status = 200): Response {
  return Response.json({ data }, { status });
}

export function fail(status: number, code: string, message: string): Response {
  const error: ApiError = { code, message };
  return Response.json({ error }, { status });
}
