import Joi from 'joi';

export const createPlayerSchema = Joi.object({
  id: Joi.number().optional(),
  name: Joi.string().required(),
});

export const createGameSchema = Joi.object({
  id: Joi.string().optional().allow(''),
  name: Joi.string().required(),
  players: Joi.array().items(createPlayerSchema).length(1),
});

export const updatePlayerSchema = Joi.object({
  id: Joi.number().required(),
  name: Joi.string().required(),
});

export const updateGameSchema = Joi.object({
  id: Joi.string().required(),
  name: Joi.string().required(),
  status: Joi.string().optional().allow(''),
  players: Joi.array().items(updatePlayerSchema),
});
