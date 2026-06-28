import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function badRequest(message: string, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status: 400 });
}

export function notFound(message = "Bulunamadı") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function serverError(message = "Bir şeyler ters gitti") {
  return NextResponse.json({ error: message }, { status: 500 });
}

/** Bilinen hataları (zod, Error) uygun HTTP yanıtına çevirir. */
export function toErrorResponse(err: unknown) {
  if (err instanceof ZodError) {
    return badRequest("Geçersiz veri", err.issues);
  }
  if (err instanceof Error) {
    return badRequest(err.message);
  }
  return serverError();
}
