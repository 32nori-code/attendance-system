import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 勤怠一覧取得
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get("employeeId");
  const month = searchParams.get("month"); // YYYY-MM 形式
  const date = searchParams.get("date"); // YYYY-MM-DD 形式

  const where: Record<string, unknown> = {};

  if (employeeId) {
    where.employeeId = Number(employeeId);
  }

  if (month) {
    const [y, m] = month.split("-").map(Number);
    where.date = {
      gte: new Date(y, m - 1, 1),
      lt: new Date(y, m, 1),
    };
  } else if (date) {
    const d = new Date(date);
    where.date = {
      gte: new Date(d.getFullYear(), d.getMonth(), d.getDate()),
      lt: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1),
    };
  }

  const records = await prisma.attendanceRecord.findMany({
    where,
    include: { employee: true },
    orderBy: [{ date: "desc" }, { employeeId: "asc" }],
  });

  return NextResponse.json(records);
}

// 勤怠記録作成
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { employeeId, date, clockIn, clockOut, breakMinutes, note } = body;

  if (!employeeId || !date || !clockIn) {
    return NextResponse.json(
      { error: "従業員、日付、出勤時刻は必須です" },
      { status: 400 }
    );
  }

  const dateObj = new Date(date);
  const existing = await prisma.attendanceRecord.findUnique({
    where: {
      employeeId_date: {
        employeeId: Number(employeeId),
        date: dateObj,
      },
    },
  });

  if (existing) {
    return NextResponse.json(
      { error: "この日付の勤怠記録は既に存在します" },
      { status: 409 }
    );
  }

  const record = await prisma.attendanceRecord.create({
    data: {
      employeeId: Number(employeeId),
      date: dateObj,
      clockIn: new Date(clockIn),
      clockOut: clockOut ? new Date(clockOut) : null,
      breakMinutes: breakMinutes ?? 60,
      note: note || null,
    },
    include: { employee: true },
  });

  return NextResponse.json(record, { status: 201 });
}
