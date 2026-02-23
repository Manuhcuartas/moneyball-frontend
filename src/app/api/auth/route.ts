import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const { password } = await request.json();
    const expected = process.env.AUTH_PASSWORD;

    if (!expected || password !== expected) {
        return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set("auth", "1", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
}
