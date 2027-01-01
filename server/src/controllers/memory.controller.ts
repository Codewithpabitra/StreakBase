import type { NextFunction, Request, Response } from "express";
import { createMemory, listMemories, removeMemory } from "../services/memory.service.js";
import { parseMemory } from "../validators/memory.validator.js";

const getUserId = (req: Request) => {
  const userId = req.session.userId;
  if (!userId) throw new Error("No user ID in session");
  return String(userId);
};

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(await listMemories(getUserId(req)));
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parseMemory(req.body);
    if (!req.file || !data) {
      res.status(400).json({ message: "A photo and a valid date are required." });
      return;
    }
    res.status(201).json(await createMemory(getUserId(req), req.file.buffer, data));
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const removed = await removeMemory(getUserId(req), String(req.params.id));
    res.sendStatus(removed ? 204 : 404);
  } catch (error) {
    next(error);
  }
};