import assert from "node:assert/strict";
import postgres from "postgres";
process.loadEnvFile(".env.local");
assert.equal(process.env.LOCAL_DEMO, "true");
assert.equal(new URL(process.env.DATABASE_URL).host, "127.0.0.1:55432");
const sql = postgres(process.env.DATABASE_URL);
const rollback = new Error("Rollback local probe");
try {
  await sql.begin(async (tx) => {
    await tx`create role conf_probe nologin`;
    await tx`grant usage on schema conf to conf_probe`;
    await tx`grant select on all tables in schema conf to conf_probe`;
    await tx`insert into conf.entries(edition,kind,email,details) values (2027,'contact','probe@example.test','{}')`;
    await tx`set local role conf_probe`;
    const rows = await tx`select * from conf.entries`;
    assert.equal(rows.length, 0);
    assert.equal((await tx`select * from conf.editions`).length, 0);
    throw rollback;
  });
} catch (e) {
  if (e !== rollback) throw e;
  console.log("Default-deny policies passed");
} finally {
  await sql.end();
}
