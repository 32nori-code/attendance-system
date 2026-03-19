import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 既存データ削除
  await prisma.attendanceRecord.deleteMany();
  await prisma.employee.deleteMany();

  // 従業員マスタ
  const employees = await Promise.all([
    prisma.employee.create({
      data: { employeeCode: "EMP-001", name: "田中太郎", department: "開発部", position: "部長" },
    }),
    prisma.employee.create({
      data: { employeeCode: "EMP-002", name: "佐藤花子", department: "開発部", position: "課長" },
    }),
    prisma.employee.create({
      data: { employeeCode: "EMP-003", name: "鈴木一郎", department: "営業部", position: "主任" },
    }),
    prisma.employee.create({
      data: { employeeCode: "EMP-004", name: "高橋美咲", department: "営業部", position: "一般" },
    }),
    prisma.employee.create({
      data: { employeeCode: "EMP-005", name: "伊藤健二", department: "総務部", position: "課長" },
    }),
  ]);

  // サンプル勤怠データ（今月の1日〜15日分）
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  for (const emp of employees) {
    for (let day = 1; day <= 15; day++) {
      const date = new Date(year, month, day);
      // 土日はスキップ
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const clockInHour = 8 + Math.floor(Math.random() * 2); // 8時 or 9時
      const clockInMinute = Math.floor(Math.random() * 30); // 0〜29分
      const clockIn = new Date(year, month, day, clockInHour, clockInMinute);

      const clockOutHour = 17 + Math.floor(Math.random() * 3); // 17〜19時
      const clockOutMinute = Math.floor(Math.random() * 60);
      const clockOut = new Date(year, month, day, clockOutHour, clockOutMinute);

      await prisma.attendanceRecord.create({
        data: {
          employeeId: emp.id,
          date: new Date(year, month, day),
          clockIn,
          clockOut,
          breakMinutes: 60,
          note: day === 1 ? "月初" : null,
        },
      });
    }
  }

  console.log("シードデータの投入が完了しました");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
