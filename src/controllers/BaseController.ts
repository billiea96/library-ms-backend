import { Response } from "express";

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export abstract class BaseController {
  protected sendSuccess<T>(
    res: Response,
    data: T,
    message = "Success",
    statusCode = 200
  ): void {
    res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  protected sendWithPagination<T>(
    res: Response,
    data: T,
    pagination: Pagination,
    message = "Success",
    statusCode = 200
  ): void {
    res.status(statusCode).json({
      success: true,
      message,
      data,
      pagination,
    });
  }

  protected sendError(
    res: Response,
    message = "Internal Server Error",
    statusCode = 500
  ): void {
    res.status(statusCode).json({
      success: false,
      message,
    });
  }

  protected handleAsync(fn: Function) {
    return (req: any, res: Response) => {
      Promise.resolve(fn(req, res)).catch((err) => {
        console.error(err);
        this.sendError(res, err.message || "An unexpected error occurred");
      });
    };
  }

  protected getPaginationParams(req: any) {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;
    return { page, limit, offset };
  }

  protected getPaginationData(
    total: number,
    page: number,
    limit: number
  ): Pagination {
    const totalPages = Math.ceil(total / limit);
    return {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}
