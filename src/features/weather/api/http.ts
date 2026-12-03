import { z } from "zod";

const REQUEST_TIMEOUT_MS = 12_000;

export class ApiResponseError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ApiResponseError";
  }
}

export async function requestJson<T>(
  input: URL | string,
  schema: z.ZodSchema<T>,
  signal?: AbortSignal,
): Promise<T> {
  const timeoutSignal = typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(REQUEST_TIMEOUT_MS) : undefined;
  const requestSignal =
    signal && timeoutSignal && typeof AbortSignal.any === "function"
      ? AbortSignal.any([signal, timeoutSignal])
      : signal ?? timeoutSignal;

  let response: Response;
  try {
    response = await fetch(input, { signal: requestSignal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    if (timeoutSignal?.aborted) {
      throw new ApiResponseError("Weather service request timed out.");
    }

    if (error instanceof TypeError) {
      throw new ApiResponseError("Weather service is currently unreachable.");
    }

    throw error;
  }

  if (!response.ok) {
    throw new ApiResponseError(`Weather service request failed (HTTP ${response.status})`, response.status);
  }

  const json: unknown = await response.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiResponseError("Weather service returned malformed data.");
  }

  return parsed.data;
}

