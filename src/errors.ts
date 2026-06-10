export class AuthError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "AuthError";
  }
}

export class NetworkError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "NetworkError";
  }
}

export class ApiError extends Error {
  apiError: string;
  apiMsg: string;

  constructor(apiError: string, apiMsg: string) {
    super(`${apiError}: ${apiMsg}`);
    this.name = "ApiError";
    this.apiError = apiError;
    this.apiMsg = apiMsg;
  }
}

export class RateLimitError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "RateLimitError";
  }
}

export class InputError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "InputError";
  }
}

const exitCodeMap = new Map<new (...args: any[]) => Error, number>([
  [AuthError, 1],
  [NetworkError, 2],
  [ApiError, 3],
  [RateLimitError, 4],
  [InputError, 5],
]);

export function exitCode(err: Error): number {
  return exitCodeMap.get(err.constructor as new (...args: any[]) => Error) ?? 7;
}
