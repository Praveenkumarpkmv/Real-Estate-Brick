import { NextResponse } from "next/server";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  details?: unknown;
  pagination?: PaginationMeta;
  message?: string;
  [key: string]: unknown;
}

export function apiSuccess<T>(
  data: T,
  status = 200,
  options?: {
    pagination?: PaginationMeta;
    message?: string;
    [key: string]: unknown;
  }
) {
  const body: ApiResponse<T> = {
    success: true,
    data,
    ...(options || {}),
  };
  return NextResponse.json(body, { status });
}

export function apiError(
  message: string,
  status = 400,
  details?: unknown
) {
  const body: ApiResponse = {
    success: false,
    error: message,
    ...(details !== undefined ? { details } : {}),
  };
  return NextResponse.json(body, { status });
}

export function parsePaginationParams(searchParams: URLSearchParams, defaultLimit = 12) {
  const pageParam = parseInt(searchParams.get("page") || "1", 10);
  const limitParam = parseInt(searchParams.get("limit") || String(defaultLimit), 10);

  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const limit = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 100 ? limitParam : defaultLimit;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}
