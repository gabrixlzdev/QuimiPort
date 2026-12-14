import { describe, expect, it } from 'vitest';
import { validateEnvironment } from './env.validation.js';

const validConfig = {
  JWT_SECRET: 'a'.repeat(32),
  JWT_EXPIRES_IN: '1d',
};

describe('validateEnvironment', () => {
  it('aceita e exporta a configuração JWT necessária', () => {
    expect(validateEnvironment(validConfig)).toMatchObject(validConfig);
  });

  it('rejeita um segredo JWT ausente ou curto', () => {
    expect(() =>
      validateEnvironment({ ...validConfig, JWT_SECRET: '' }),
    ).toThrow('JWT_SECRET');
    expect(() =>
      validateEnvironment({ ...validConfig, JWT_SECRET: 'too-short' }),
    ).toThrow('JWT_SECRET');
  });

  it('rejeita uma duração de expiração JWT inválida', () => {
    expect(() =>
      validateEnvironment({ ...validConfig, JWT_EXPIRES_IN: 'forever' }),
    ).toThrow('JWT_EXPIRES_IN');
  });

  it('exige que as credenciais do administrador inicial sejam fornecidas juntas', () => {
    expect(() =>
      validateEnvironment({
        ...validConfig,
        ADMIN_INITIAL_LOGIN: 'admin',
      }),
    ).toThrow('devem ser fornecidos juntos');
  });

  it('rejeita uma senha fraca para o administrador inicial', () => {
    expect(() =>
      validateEnvironment({
        ...validConfig,
        ADMIN_INITIAL_LOGIN: 'admin',
        ADMIN_INITIAL_PASSWORD: 'short',
      }),
    ).toThrow('pelo menos 12 caracteres');
  });
});
