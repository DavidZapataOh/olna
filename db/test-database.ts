// Tests run on their own database so they can never touch stored leads.
export function testDatabaseUrl(databaseUrl: string) {
  const url = new URL(databaseUrl);
  url.pathname = '/olna_test';
  return url.toString();
}
