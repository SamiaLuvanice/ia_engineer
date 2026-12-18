import { NextResponse } from "next/server";
import { signIn, SignInError } from "@/server/services/auth/signIn";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Má formatação de dados." },
      { status: 400 }
    );
  }

  try {
    const result = await signIn(
      body as { email: string; password: string }
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof SignInError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      if (err.code === "UNAUTHORIZED") {
        return NextResponse.json({ message: err.message }, { status: 401 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json({ message: "Erro interno." }, { status: 500 });
  }
}
