import Joi from 'joi';

export const MAX_MESSAGE_LENGTH = 300;
const MAX_HISTORY = 10;
const MAX_HISTORY_CONTENT = 500;

export const chatBody = Joi.object({
  message: Joi.string().trim().min(1).max(MAX_MESSAGE_LENGTH).required(),
  history: Joi.array()
    .items(
      Joi.object({
        role: Joi.string().valid('user', 'assistant').required(),
        content: Joi.string().trim().max(MAX_HISTORY_CONTENT).required(),
      }),
    )
    .max(MAX_HISTORY)
    .default([]),
});
