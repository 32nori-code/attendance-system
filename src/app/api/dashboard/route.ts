import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ダッシュボード集計データ
export async function GET() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = new Date(year, month, now.getDate());
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 1);

  // 従業員数
  const employeeCount = await prisma.employee.count({
    where: { isActive: true },
  });

  // 今月の勤怠記録
  const monthRecords = await prisma.attendanceRecord.findMany({
    where: {
      date: { gte: monthStart, lt: monthEnd },
    },
    include: { employee: true },
  });

  // 今月の出勤日数（ユニークな日付数）
  const uniqueDates = new Set(
    monthRecords.map((r) => r.date.toISOString().split("T")[0])
  );
  const workDays = uniqueDates.size;

  // 総勤務時間（退勤済みのみ）
  let totalWorkMinutes = 0;
  let completedRecords = 0;
  for (const r of monthRecords) {
    if (r.clockOut) {
      const diffMs = r.clockOut.getTime() - r.clockIn.getTime();
      const workMinutes = diffMs / (1000 * 60) - r.breakMinutes;
      totalWorkMinutes += Math.max(0, workMinutes);
      completedRecords++;
    }
  }

  const totalWorkHours = totalWorkMinutes / 60;
  const avgWorkHours = completedRecords > 0 ? totalWorkHours / completedRecords : 0;

  // 本日の出勤状況
  const todayRecords = await prisma.attendanceRecord.findMany({
    where: {
      date: { gte: today, lt: new Date(year, month, now.getDate() + 1) },
    },
    include: { employee: true },
  });

  const allEmployees = await prisma.employee.findMany({
    where: { isActive: true },
    orderBy: { employeeCode: "asc" },
  });

  const todayStatus = allEmployees.map((emp) => {
    const record = todayRecords.find((r) => r.employeeId === emp.id);
    let status: "absent" | "clocked-in" | "clocked-out" = "absent";
    if (record) {
      status = record.clockOut ? "clocked-out" : "clocked-in";
    }
    return {
      employee: emp,
      record,
      status,
    };
  });

  return NextResponse.json({
    employeeCount,
    workDays,
    totalWorkHours: Math.round(totalWorkHours * 10) / 10,
    avgWorkHours: Math.round(avgWorkHours * 10) / 10,
    todayStatus,
  });
}
