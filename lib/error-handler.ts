/**
 * Comprehensive Error Handling Utilities
 * Provides consistent error responses and user-friendly messages
 */

export class AppError extends Error {
  constructor(
    message: string,
    public code: string = "UNKNOWN_ERROR",
    public statusCode: number = 500,
    public details?: Record<string, any>
  ) {
    super(message)
    this.name = "AppError"
  }
}

// Error types
export const ErrorCode = {
  // Authentication
  AUTH_REQUIRED: "AUTH_REQUIRED",
  AUTH_FAILED: "AUTH_FAILED",
  SESSION_EXPIRED: "SESSION_EXPIRED",
  
  // Database
  DB_ERROR: "DB_ERROR",
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  
  // File Upload
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
  UPLOAD_FAILED: "UPLOAD_FAILED",
  
  // Network
  NETWORK_ERROR: "NETWORK_ERROR",
  TIMEOUT: "TIMEOUT",
  
  // General
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const

type ErrorCode = typeof ErrorCode[keyof typeof ErrorCode]

// User-friendly error messages
const errorMessages: Record<ErrorCode, { en: string; ar: string }> = {
  AUTH_REQUIRED: {
    en: "You must be logged in to perform this action",
    ar: "يجب أن تكون مسجل دخول للقيام بهذا الإجراء",
  },
  AUTH_FAILED: {
    en: "Authentication failed. Please try again.",
    ar: "فشل المصادقة. حاول مرة أخرى.",
  },
  SESSION_EXPIRED: {
    en: "Your session has expired. Please log in again.",
    ar: "انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.",
  },
  DB_ERROR: {
    en: "Database error. Please try again later.",
    ar: "خطأ في قاعدة البيانات. حاول لاحقاً.",
  },
  NOT_FOUND: {
    en: "Item not found.",
    ar: "العنصر غير موجود.",
  },
  VALIDATION_ERROR: {
    en: "Invalid input. Please check your information.",
    ar: "إدخال غير صحيح. تحقق من المعلومات.",
  },
  FILE_TOO_LARGE: {
    en: "File is too large. Maximum size is 5MB.",
    ar: "الملف كبير جداً. الحد الأقصى 5MB.",
  },
  INVALID_FILE_TYPE: {
    en: "Invalid file type. Please upload an image.",
    ar: "نوع ملف غير صحيح. أرسل صورة.",
  },
  UPLOAD_FAILED: {
    en: "Upload failed. Please try again.",
    ar: "فشل التحميل. حاول مرة أخرى.",
  },
  NETWORK_ERROR: {
    en: "Network error. Check your connection.",
    ar: "خطأ في الشبكة. تحقق من اتصالك.",
  },
  TIMEOUT: {
    en: "Request timed out. Please try again.",
    ar: "انتهت مهلة الطلب. حاول مرة أخرى.",
  },
  UNKNOWN_ERROR: {
    en: "An unexpected error occurred.",
    ar: "حدث خطأ غير متوقع.",
  },
}

export function getUserFriendlyMessage(code: ErrorCode, language: "en" | "ar" = "en"): string {
  return errorMessages[code]?.[language] || errorMessages.UNKNOWN_ERROR[language]
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

export function handleError(error: unknown): AppError {
  if (isAppError(error)) {
    return error
  }

  if (error instanceof Error) {
    // Handle specific error types
    if (error.message.includes("Network")) {
      return new AppError(error.message, ErrorCode.NETWORK_ERROR, 503)
    }
    if (error.message.includes("timeout")) {
      return new AppError(error.message, ErrorCode.TIMEOUT, 408)
    }
    if (error.message.includes("not found")) {
      return new AppError(error.message, ErrorCode.NOT_FOUND, 404)
    }

    return new AppError(error.message, ErrorCode.UNKNOWN_ERROR, 500)
  }

  return new AppError("An unknown error occurred", ErrorCode.UNKNOWN_ERROR, 500)
}

// API Response type
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: Record<string, any>
  }
}

export function createSuccessResponse<T>(data: T): ApiResponse<T> {
  return { success: true, data }
}

export function createErrorResponse(error: AppError): ApiResponse {
  return {
    success: false,
    error: {
      code: error.code,
      message: error.message,
      details: error.details,
    },
  }
}
