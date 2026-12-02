export const STATUS_SUCCESS_CODE = 200;
export const BAD_REQUEST_ERROR_CODE = 400;
export const UNAUTHORIZE_ERROR_CODE = 401;
export const FORBIDDEN = 403;
export const NOT_FOUND_ERROR_CODE = 404;
export const ALREADY_EXISTS_ERROR_CODE = 409;
export const VALIDATION_ERROR_CODE = 422;
export const SERVER_ERROR = 500;
export const ERROR_NOT_ACCEPTABLE = 406;

export const formatResponse = (
  status: any,
  success: boolean,
  message: string,
  data: any = null,
) => {
  return { status, success, message, data };
};



export const ROLE_TYPE_VALUES = ["Male", "Female", "Other"] as const;