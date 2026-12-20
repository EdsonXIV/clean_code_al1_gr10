import { ValidationError } from "../../domain/errors/ValidationError";

const TAGS_QUERY_FIELD = "tags";

type RequestBody = Readonly<Record<string, unknown>>;

export class InvalidRequestError extends ValidationError {
  constructor(message: string) {
    super(message);
  }
}

export function requireString(body: unknown, field: string): string {
  const value = readField(body, field);
  if (value === undefined) {
    throw missingFieldError(field);
  }
  return expectString(value, field);
}

export function requireNumber(body: unknown, field: string): number {
  const value = readField(body, field);
  if (value === undefined) {
    throw missingFieldError(field);
  }
  if (!isFiniteNumber(value)) {
    throw new InvalidRequestError(`Field "${field}" must be a number`);
  }
  return value;
}

export function optionalString(body: unknown, field: string): string | undefined {
  const value = readField(body, field);
  if (value === undefined) {
    return undefined;
  }
  return expectString(value, field);
}

export function optionalBoolean(body: unknown, field: string, defaultValue: boolean): boolean {
  const value = readField(body, field);
  if (value === undefined) {
    return defaultValue;
  }
  if (typeof value !== "boolean") {
    throw new InvalidRequestError(`Field "${field}" must be a boolean`);
  }
  return value;
}

export function optionalStringArray(body: unknown, field: string): string[] {
  const value = readField(body, field);
  if (value === undefined) {
    return [];
  }
  return expectStringArray(value, field);
}

export function parseTagsQuery(raw: unknown): string[] {
  if (raw === undefined) {
    return [];
  }
  if (typeof raw === "string") {
    return normalizeTags([raw]);
  }
  return normalizeTags(expectStringArray(raw, TAGS_QUERY_FIELD));
}

function normalizeTags(values: readonly string[]): string[] {
  const result: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (trimmed === "") {
      continue;
    }
    if (!result.includes(trimmed)) {
      result.push(trimmed);
    }
  }
  return result;
}

function readField(body: unknown, field: string): unknown {
  return toRequestBody(body)[field];
}

function toRequestBody(body: unknown): RequestBody {
  return isRequestBody(body) ? body : {};
}

function isRequestBody(body: unknown): body is RequestBody {
  return typeof body === "object" && body !== null && !Array.isArray(body);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((element) => typeof element === "string");
}

function expectString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new InvalidRequestError(`Field "${field}" must be a string`);
  }
  return value;
}

function expectStringArray(value: unknown, field: string): string[] {
  if (!isStringArray(value)) {
    throw new InvalidRequestError(`Field "${field}" must be an array of strings`);
  }
  return value;
}

function missingFieldError(field: string): InvalidRequestError {
  return new InvalidRequestError(`Field "${field}" is required`);
}
