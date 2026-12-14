import { describe, expect, it } from 'vitest';
import { normalizarLogin } from './usuario.entity.js';

describe('normalizarLogin', () => {
  it('corta espaços em branco e normaliza o caso do login', () => {
    expect(normalizarLogin('  Operador.01  ')).toBe('operador.01');
  });
});
