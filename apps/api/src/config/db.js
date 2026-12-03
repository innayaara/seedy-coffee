import knex from 'knex';
import knexConfig from '../../knexfile.js';
import { postProcessResponse, wrapIdentifier } from './caseMappers.js';

// Mapper camelCase hanya dipasang di runtime aplikasi, bukan di knexfile (CLI migrasi),
// karena tabel internal knex_migrations memakai nama kolom snake_case asli.
export const db = knex({
  ...knexConfig,
  wrapIdentifier,
  postProcessResponse,
});
