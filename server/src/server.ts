import mysql from 'mysql2/promise';
import { createApp } from './app';

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval: true,
});

const origins: string[] = (
  process.env.CORS_ORIGINS ?? 'https://0x-denken.github.io'
).split(',');
const port = Number(process.env.PORT || 4000);

createApp(db, { origins }).listen(port, '0.0.0.0', () =>
  console.log(`listening on ${port}`),
);
