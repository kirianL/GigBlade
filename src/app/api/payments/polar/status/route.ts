import { getApp } from "@/lib/composition/app";
import { errorResponse } from "@/lib/http/errors";
import { requirePanelActor } from "@/lib/http/panel-request";
import { createRequestId } from "@/lib/http/request-id";

export async function GET(request: Request) {
  const requestId = createRequestId();

  try {
    const actor = await requirePanelActor(request);
    const status = await getApp().getPolarBillingStatus(actor);

    return Response.json(
      { status },
      {
        status: 200,
        headers: {
          "x-request-id": requestId,
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    return errorResponse(error, requestId);
  }
}
