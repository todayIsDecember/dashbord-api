export class HTTPError extends Error {
    statusCode;
    context;
    constructor(statusCode, message, context) {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.context = context;
    }
}
//# sourceMappingURL=http-error.class.js.map