import Joi from "joi";

const registerSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),

  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required(),

  firstName: Joi.string().trim().min(2).max(50).required(),

  lastName: Joi.string().trim().min(2).max(50).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({});
const logoutSchema = Joi.object({});

export { registerSchema, loginSchema, refreshSchema, logoutSchema };
