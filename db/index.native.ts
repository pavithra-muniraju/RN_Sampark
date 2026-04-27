import * as SQLite from "expo-sqlite";
export const db = SQLite.openDatabaseSync("parts.db");
db.execSync('PRAGMA journal_mode = WAL');