import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 出勤/退勤打刻
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { employeeId, action } = body; // action: "clockIn" | "clockOut"

  if (!employeeId || !action) {
    return NextResponse.json(
      { error: "従業員IDとアクションは必須です" },
      { status: 400 }
    );
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const existing = await prisma.attendanceRecord.findUnique({
    where: {
      employeeId_date: {
        employeeId: Number(employeeId),
        date: today,
      },
    },
  });

  if (action === "clockIn") {
    if (existing) {
      return NextResponse.json(
        { error: "本日は既に出勤打刻済みです" },
        { status: 409 }
      );
    }

    const record = await prisma.attendanceRecord.create({
      data: {
        employeeId: Number(employeeId),
        date: today,
        clockIn: now,
        breakMinutes: 60,
      },
      include: { employee: true },
    });

    return NextResponse.json(record, { status: 201 });
  }

  if (action === "clockOut") {
    if (!existing) {
      return NextResponse.json(
        { error: "本日の出勤記録がありません" },
        { status: 400 }
      );
    }
    if (existing.clockOut) {
      return NextResponse.json(
        { error: "本日は既に退勤打刻済みです" },
        { status: 409 }
      );
    }

    const record = await prisma.attendanceRecord.update({
      where: { id: existing.id },
      data: { clockOut: now },
      include: { employee: true },
    });

    return NextResponse.json(record);
  }

  return NextResponse.json({ error: "無効なアクションです" }, { status: 400 });
}
