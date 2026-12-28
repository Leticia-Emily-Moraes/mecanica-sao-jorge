import { randomUUID as uuidDoNode } from 'node:crypto';

export const randomUUID = jest.fn((): string => uuidDoNode());
