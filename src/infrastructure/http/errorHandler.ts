import type { NextFunction, Request, Response } from "express";
import { ConflictError } from "../../domain/errors/ConflictError";
import { NotFoundError } from "../../domain/errors/NotFoundError";
import { ValidationError } from "../../domain/errors/ValidationError";

const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT = 409;
const HTTP_INTERNAL_SERVER_ERROR = 500;
const BODY_PARSER_JSON_FAILURE = "entity.parse.failed";

interface ErrorResponse {
  readonly status: number;
  readonly message: string;
}

const MALFORMED_JSON_RESPONSE: ErrorResponse = {
  status: HTTP_BAD_REQUEST,
  message: "Malformed JSON body"
};

const INTERNAL_SERVER_ERROR_RESPONSE: ErrorResponse = {
  status: HTTP_INTERNAL_SERVER_ERROR,
  message: "Internal server error"
};

const HTTP_STATUS_BY_ERROR_TYPE = [
  { errorType: ValidationError, status: HTTP_BAD_REQUEST },
  { errorType: NotFoundError, status: HTTP_NOT_FOUND },
  { errorType: ConflictError, status: HTTP_CONFLICT }
] as const;

export function errorHandler(
  error: unknown,
  request: Request,
  response: Response,
  next: NextFunction
): void {
  const { status, message } = toErrorResponse(error);
  response.status(status).json({ message });
}

function toErrorResponse(error: unknown): ErrorResponse {
  if (isMalformedJsonError(error)) {
    return MALFORMED_JSON_RESPONSE;
  }
  if (!(error instanceof Error)) {
    return INTERNAL_SERVER_ERROR_RESPONSE;
  }
  const status = findStatusOf(error);
  if (status === undefined) {
    return INTERNAL_SERVER_ERROR_RESPONSE;
  }
  return { status, message: error.message };
}

function findStatusOf(error: Error): number | undefined {
  return HTTP_STATUS_BY_ERROR_TYPE.find(({ errorType }) => error instanceof errorType)?.status;
}

function isMalformedJsonError(error: unknown): boolean {
  return error instanceof SyntaxError && "type" in error && error.type === BODY_PARSER_JSON_FAILURE;
}
