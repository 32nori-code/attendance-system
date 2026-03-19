"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type TodayEmployee = {
  employee: { id: number; employeeCode: string; name: string; department: string };
  record: { clockIn: string; clockOut: string | null } | null;
  status: "absent" | "clocked-in" | "clocked-out";
};

type DashboardData = {
  employeeCount: number;
  workDays: number;
  totalWorkHours: number;
  avgWorkHours: number;
  todayStatus: TodayEmployee[];
};

const statusLabel: Record<string, string> = {
  "absent": "未出勤",
  "clocked-in": "出勤中",
  "clocked-out": "退勤済",
};

const statusBadge: Record<string, string> = {
  "absent": "inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500",
  "clocked-in": "inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800",
  "clocked-out": "inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800",
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="text-xl md:text-2xl font-bold mb-6">ダッシュボード</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
        {[
          { label: "従業員数", value: data ? `${data.employeeCount}名` : "..." },
          { label: "今月の出勤日数", value: data ? `${data.workDays}日` : "..." },
          { label: "総勤務時間", value: data ? `${data.totalWorkHours}h` : "..." },
          { label: "平均勤務時間", value: data ? `${data.avgWorkHours}h` : "..." },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-border rounded-lg p-4 md:p-5 text-center">
            <div className="text-xs md:text-sm text-muted mb-1">{stat.label}</div>
            <div className="text-lg md:text-2xl font-bold tabular-nums">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-border rounded-lg p-4 md:p-6 mb-4">
        <h2 className="text-lg font-bold mb-4">本日の出勤状況</h2>
        {data ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[500px]">
              <thead>
                <tr>
                  {["従業員番号", "氏名", "部署", "状態", "出勤", "退勤"].map((h) => (
                    <th key={h} className="bg-bg px-3 py-2.5 text-left text-sm font-semibold border-b border-border whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.todayStatus.map((item) => (
                  <tr key={item.employee.id}>
                    <td className="px-3 py-2.5 text-sm border-b border-border">{item.employee.employeeCode}</td>
                    <td className="px-3 py-2.5 text-sm border-b border-border">{item.employee.name}</td>
                    <td className="px-3 py-2.5 text-sm border-b border-border">{item.employee.department}</td>
                    <td className="px-3 py-2.5 text-sm border-b border-border">
                      <span className={statusBadge[item.status]}>{statusLabel[item.status]}</span>
                    </td>
                    <td className="px-3 py-2.5 text-sm border-b border-border">{item.record ? formatTime(item.record.clockIn) : "-"}</td>
                    <td className="px-3 py-2.5 text-sm border-b border-border">{item.record ? formatTime(item.record.clockOut) : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>読み込み中...</p>
        )}
      </div>

      <div className="bg-white border border-border rounded-lg p-4 md:p-6">
        <h2 className="text-lg font-bold mb-4">クイックアクセス</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/clock" className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover no-underline">出退勤打刻</Link>
          <Link href="/employees/new" className="inline-flex items-center px-4 py-2 bg-white border border-border text-gray-900 rounded-md text-sm font-medium hover:bg-bg no-underline">従業員登録</Link>
          <Link href="/attendance" className="inline-flex items-center px-4 py-2 bg-white border border-border text-gray-900 rounded-md text-sm font-medium hover:bg-bg no-underline">勤怠一覧</Link>
        </div>
      </div>
    </div>
  );
}
