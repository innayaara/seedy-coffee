import { db } from '../../config/db.js';

const PUBLIC_COLUMNS = ['id', 'name', 'email', 'role', 'isActive'];

export const findByEmail = (email) =>
  db('users')
    .where({ email })
    .first([...PUBLIC_COLUMNS, 'passwordHash']);

export const findById = (id) => db('users').where({ id }).first(PUBLIC_COLUMNS);

export const touchLastLogin = (id) =>
  db('users').where({ id }).update({ lastLoginAt: db.fn.now() });
