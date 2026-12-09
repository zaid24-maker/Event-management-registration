// Usage anywhere: throw new HttpError(404, "Event not found")
export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}