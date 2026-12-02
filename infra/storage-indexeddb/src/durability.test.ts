import { describe, expect, it } from 'vitest';
import { keepOnDevice } from './durability';

const manager = (persisted: boolean, grant: boolean | Error) => {
  const asked: string[] = [];
  return {
    asked,
    storage: {
      persisted: async () => {
        asked.push('persisted');
        return persisted;
      },
      persist: async () => {
        asked.push('persist');
        if (grant instanceof Error) throw grant;
        return grant;
      },
    },
  };
};

describe('keepOnDevice', () => {
  it('asks for persistent storage, and reports the grant', async () => {
    const { storage, asked } = manager(false, true);
    expect(await keepOnDevice(storage)).toBe(true);
    expect(asked).toEqual(['persisted', 'persist']);
  });

  it('does not ask again once the data is already kept', async () => {
    const { storage, asked } = manager(true, true);
    expect(await keepOnDevice(storage)).toBe(true);
    expect(asked).toEqual(['persisted']);
  });

  it('reports a refusal', async () => {
    expect(await keepOnDevice(manager(false, false).storage)).toBe(false);
  });

  it('never fails where the browser cannot or will not keep it', async () => {
    expect(await keepOnDevice(undefined)).toBe(false);
    expect(await keepOnDevice({})).toBe(false);
    expect(await keepOnDevice(manager(false, new Error('locked down')).storage)).toBe(false);
  });
});
