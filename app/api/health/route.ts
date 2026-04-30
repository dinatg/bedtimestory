export async function GET() {
  const haveKey = Boolean(process.env.OPENROUTER_API_KEY);
  return Response.json({ ok: true, openrouterKeyConfigured: haveKey });
}
