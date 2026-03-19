import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 従業員詳細取得
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const employee = await prisma.employee.findUnique({
    where: { id: Number(id) },
  });

  if (!employee) {
    return NextResponse.json({ error: "従業員が見つかりません" }, { status: 404 });
  }

  return NextResponse.json(employee);
}

// 従業員更新
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { employeeCode, name, department, position, isActive } = body;

  if (!employeeCode || !name || !department || !position) {
    return NextResponse.json(
      { error: "従業員番号、氏名、部署、役職は必須です" },
      { status: 400 }
    );
  }

  const existing = await prisma.employee.findFirst({
    where: { employeeCode, NOT: { id: Number(id) } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "この従業員番号は既に使用されています" },
      { status: 409 }
    );
  }

  const employee = await prisma.employee.update({
    where: { id: Number(id) },
    data: { employeeCode, name, department, position, isActive: isActive ?? true },
  });

  return NextResponse.json(employee);
}

// 従業員削除
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const hasRecords = await prisma.attendanceRecord.count({
    where: { employeeId: Number(id) },
  });

  if (hasRecords > 0) {
    // 勤怠記録がある場合は論理削除
    await prisma.employee.update({
      where: { id: Number(id) },
      data: { isActive: false },
    });
  } else {
    await prisma.employee.delete({ where: { id: Number(id) } });
  }

  return NextResponse.json({ success: true });
}
