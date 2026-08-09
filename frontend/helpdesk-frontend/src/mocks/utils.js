export function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function genId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export class ApiError extends Error {
  constructor(message, status = 400, fieldErrors = null) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
