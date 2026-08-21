import { NoForgetsDatabase } from '../data/database';
import { DexieRoutineRepository } from '../data/DexieRoutineRepository';

export const routineDatabase = new NoForgetsDatabase();
export const routineRepository = new DexieRoutineRepository(routineDatabase);
