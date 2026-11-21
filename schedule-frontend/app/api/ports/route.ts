
import { NextRequest, NextResponse } from "next/server";

import { getPorts } from "../../../lib/api";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";

  try {
    const response = await getPorts(query, 20);

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "PORTS_FETCH_FAILED",
          message: "Не удалось загрузить список портов",
        },
      },
      { status: 502 },
    );
  }
}
