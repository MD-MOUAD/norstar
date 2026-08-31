import AppError from "../utils/AppError.js";
import { HTTP_STATUS } from "../config/constants.js";

const validate =
  (schema, property = "body") =>
  (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      return next(
        new AppError(
          "Validation failed",
          HTTP_STATUS.BAD_REQUEST,
          error.details.map((detail) => detail.message),
        ),
      );
    }
    req[property] = value;

    return next();
  };

export default validate;
