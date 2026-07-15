import { NextResponse } from "next/server";
import { getCategories, setCategory } from "@/lib/data/repository";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types";

export async function GET() {
  const categories = await getCategories();
  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Category>;
    if (!body.name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    const data: Category = {
      id: body.id || "cat-" + Math.random().toString(36).slice(2, 8),
      name: body.name,
      slug: body.slug || slugify(body.name),
      description: body.description,
      icon: body.icon,
      color: body.color,
      hidden: Boolean(body.hidden),
      order: Number(body.order) || 99,
      createdAt: body.createdAt || Date.now(),
    };
    await setCategory(data);
    return NextResponse.json({ success: true, id: data.id });
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
