import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 従業員一覧取得
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search");
  const department = searchParams.get("department");
  const activeOnly = searchParams.get("activeOnly") !== "false";

  const where: Record<string, unknown> = {};
  if (activeOnly) {
    where.isActive = true;
  }
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { employeeCode: { contains: search } },
    ];
  }
  if (department) {
    where.department = department;
  }

  const employees = await prisma.employee.findMany({
    where,
    orderBy: { employeeCode: "asc" },
  });

  return NextResponse.json(employees);
}

// 従業員登録
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { employeeCode, name, department, position } = body;

  if (!employeeCode || !name || !department || !position) {
    return NextResponse.json(
      { error: "従業員番号、氏名、部署、役職は必須です" },
      { status: 400 }
    );
  }

  const existing = await prisma.employee.findUnique({ where: { employeeCode } });
  if (existing) {
    return NextResponse.json(
      { error: "この従業員番号は既に使用されています" },
      { status: 409 }
    );
  }

  const employee = await prisma.employee.create({
    data: { employeeCode, name, department, position },
  });

  return NextResponse.json(employee, { status: 201 });
}
