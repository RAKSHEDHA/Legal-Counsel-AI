import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/database/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ threadId: string }> }
) {
  try {
    const { threadId } = await params;

    // First check if thread exists
    const thread = await prisma.thread.findUnique({ where: { id: threadId } });
    if (!thread) {
      return NextResponse.json({ error: "Thread not found" }, { status: 404 });
    }

    // Delete the thread from Prisma (metadata)
    // Prisma will automatically cascade to any related tables if configured in schema.
    await prisma.thread.delete({
      where: {
        id: threadId,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Database deletion operation failed:", error);
    return NextResponse.json({ error: "Failed to delete thread records" }, { status: 500 });
  }
}
