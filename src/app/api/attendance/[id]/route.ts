import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 勤怠記録詳細取得
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const record = await prisma.attendanceRecord.findUnique({
    where: { id: Number(id) },
    include: { employee: true },
  });

  if (!record) {
    return NextResponse.json({ error: "勤怠記録が見つかりません" }, { status: 404 });
  }

  return NextResponse.json(record);
}

// 勤怠記録更新
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { clockIn, clockOut, breakMinutes, note } = body;

  const record = await prisma.attendanceRecord.update({
    where: { id: Number(id) },
    data: {
      clockIn: clockIn ? new Date(clockIn) : undefined,
      clockOut: clockOut ? new Date(clockOut) : clockOut === null ? null : undefined,
      breakMinutes: breakMinutes !== undefined ? breakMinutes : undefined,
      note: note !== undefined ? note : undefined,
    },
    include: { employee: true },
  });

  return NextResponse.json(record);
}

// 勤怠記録削除
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.attendanceRecord.delete({ where: { id: Number(id) } });

  return NextResponse.json({ success: true });
}
