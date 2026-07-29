import { NextResponse } from "next/server";
import { db } from "@/db";
import { studyNotes } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const list = await db
      .select()
      .from(studyNotes)
      .orderBy(desc(studyNotes.createdAt));
    return NextResponse.json({ success: true, data: list });
  } catch (error) {
    console.error("Failed to fetch study notes:", error);
    return NextResponse.json({ success: false, data: [] }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      content,
      category = "Quran Reflection",
      reference = "",
      isFavorite = false,
    } = body;

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: "Title and content required" },
        { status: 400 }
      );
    }

    const inserted = await db
      .insert(studyNotes)
      .values({
        title,
        content,
        category,
        reference,
        isFavorite,
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] });
  } catch (error) {
    console.error("Failed to save note:", error);
    return NextResponse.json(
      { success: false, error: "Could not save note" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Note ID required" },
        { status: 400 }
      );
    }

    await db.delete(studyNotes).where(eq(studyNotes.id, Number(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete note:", error);
    return NextResponse.json(
      { success: false, error: "Could not delete note" },
      { status: 500 }
    );
  }
}
