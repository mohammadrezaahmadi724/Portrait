export class OrderEngineError extends Error {
  readonly code: string;
  readonly httpStatus: number;

  constructor(code: string, message: string, httpStatus = 400) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export function orderErrorResponse(err: unknown) {
  if (err instanceof OrderEngineError) {
    return { status: err.httpStatus, body: { error: err.code, message: err.message } };
  }
  return { status: 500, body: { error: "internal" } };
}