import { isAgentOperation } from "@/lib/agents/catalog";
import { runAgentOperation } from "@/lib/server/agent-operation";

export const dynamic = "force-dynamic";

async function handle(request: Request, { params }: { params: Promise<{ operation: string }> }) {
  const { operation } = await params;
  if (!isAgentOperation(operation)) return Response.json({ error: "operation_not_found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return runAgentOperation(request, operation);
}

export const GET = handle;
export const POST = handle;
