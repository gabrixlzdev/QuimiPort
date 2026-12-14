type Environment = Record<string, unknown> & {
  JWT_SECRET?: string;
  JWT_EXPIRES_IN?: string;
  ADMIN_INITIAL_LOGIN?: string;
  ADMIN_INITIAL_PASSWORD?: string;
};

export function validateEnvironment(config: Environment): Environment {
  const jwtSecret =
    typeof config.JWT_SECRET === 'string' ? config.JWT_SECRET.trim() : '';

  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET deve contar pelo menos 32 caracteres.');
  }

  const jwtExpiresIn =
    typeof config.JWT_EXPIRES_IN === 'string'
      ? config.JWT_EXPIRES_IN.trim()
      : '';

  if (!/^[1-9]\d*[smhd]$/i.test(jwtExpiresIn)) {
    throw new Error(
      'JWT_EXPIRES_IN deve ser uma duração positiva como 15m, 12h ou 1d.',
    );
  }

  const adminInitialLogin =
    typeof config.ADMIN_INITIAL_LOGIN === 'string'
      ? config.ADMIN_INITIAL_LOGIN.trim()
      : '';
  const adminInitialPassword =
    typeof config.ADMIN_INITIAL_PASSWORD === 'string'
      ? config.ADMIN_INITIAL_PASSWORD
      : '';

  if (Boolean(adminInitialLogin) !== Boolean(adminInitialPassword)) {
    throw new Error(
      'ADMIN_INITIAL_LOGIN e ADMIN_INITIAL_PASSWORD devem ser fornecidos juntos.',
    );
  }

  if (adminInitialPassword && adminInitialPassword.length < 12) {
    throw new Error(
      'ADMIN_INITIAL_PASSWORD deve conter pelo menos 12 caracteres.',
    );
  }

  return {
    ...config,
    JWT_SECRET: jwtSecret,
    JWT_EXPIRES_IN: jwtExpiresIn,
    ADMIN_INITIAL_LOGIN: adminInitialLogin || undefined,
    ADMIN_INITIAL_PASSWORD: adminInitialPassword || undefined,
  };
}
