import EmbeddedPostgres from "embedded-postgres";
import path from "node:path";

const port = 5433;
const pg = new EmbeddedPostgres({
  databaseDir: path.join(process.cwd(), ".pgdata"),
  user: "guudle",
  password: "guudle",
  port,
  persistent: true,
});

try {
  await pg.initialise();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!/already|exists|initdb/i.test(message)) throw error;
}

await pg.start();

try {
  await pg.createDatabase("guudle");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!/already exists/i.test(message)) throw error;
}

console.log(`PostgreSQL is listening on localhost:${port}/guudle`);
await new Promise(() => {});
