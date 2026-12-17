import { NextResponse } from "next/server";
import { signUp, SignUpError } from "@/server/services/auth/signUp";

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
    await signUp(body as {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      confirmPassword: string;
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof SignUpError) {
      if (err.code === "BAD_REQUEST") {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      if (err.code === "CONFLICT") {
        return NextResponse.json({ message: err.message }, { status: 409 });
      }
      return NextResponse.json({ message: err.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "Erro interno." },
      { status: 500 }
    );
  }
}
