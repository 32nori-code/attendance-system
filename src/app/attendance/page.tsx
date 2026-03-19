"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Employee = { id: number; employeeCode: string; name: string };

type AttendanceRecord = {
  id: number;
  employeeId: number;
  date: string;
  clockIn: string;
  clockOut: string | null;
  breakMinutes: number;
  note: string | null;
  employee: Employee;
};

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeId, setEmployeeId] = useState("");
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const router = useRouter();

  useEffect(() => { fetch("/api/employees").then((r) => r.json()).then(setEmployees); }, []);

  const loadRecords = () => {
    const params = new URLSearchParams();
    if (employeeId) params.set("employeeId", employeeId);
    if (month) params.set("month", month);
    fetch(`/api/attendance?${params}`).then((r) => r.json()).then(setRecords);
  };

  useEffect(() => { loadRecords(); }, []);

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
    return `${d.getMonth() + 1}/${d.getDate()}（${weekdays[d.getDay()]}）`;
  };

  const calcWorkHours = (r: AttendanceRecord): string => {
    if (!r.clockOut) return "-";
    const diffMs = new Date(r.clockOut).getTime() - new Date(r.clockIn).getTime();
    const workMinutes = diffMs / (1000 * 60) - r.breakMinutes;
    const hours = Math.max(0, workMinutes / 60);
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m === 0 ? `${h}時間` : `${h}時間${m}分`;
  };

  const totalMinutes = records.reduce((sum, r) => {
    if (!r.clockOut) return sum;
    const diffMs = new Date(r.clockOut).getTime() - new Date(r.clockIn).getTime();
    return sum + Math.max(0, diffMs / (1000 * 60) - r.breakMinutes);
  }, 0);
  const totalH = Math.floor(totalMinutes / 60);
  const totalM = Math.round(totalMinutes % 60);

  const handleDelete = async (id: number) => {
    if (!confirm("この勤怠記録を削除しますか？")) return;
    await fetch(`/api/attendance/${id}`, { method: "DELETE" });
    loadRecords();
  };

  const selectClass = "w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <h1 className="text-xl md:text-2xl font-bold mb-6">勤怠一覧</h1>

      <div className="flex flex-col md:flex-row gap-3 mb-5 md:items-end">
        <div>
          <label className="block text-sm font-medium mb-1">従業員</label>
          <select className={selectClass} value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
            <option value="">すべて</option>
            {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.employeeCode} - {emp.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">月</label>
          <input type="month" className={selectClass} value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <button className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover" onClick={loadRecords}>検索</button>
      </div>

      <div className="bg-white border border-border rounded-lg p-4 md:p-6">
        <div className="mb-3 text-sm text-muted">
          月合計勤務時間: <strong>{totalM === 0 ? `${totalH}時間` : `${totalH}時間${totalM}分`}</strong>（{records.length}件）
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[700px]">
            <thead>
              <tr>
                {["日付", "従業員", "出勤", "退勤", "休憩", "勤務時間", "備考", "操作"].map((h) => (
                  <th key={h} className="bg-bg px-3 py-2.5 text-left text-sm font-semibold border-b border-border whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2.5 text-sm border-b border-border whitespace-nowrap">{formatDate(r.date)}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{r.employee.name}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{formatTime(r.clockIn)}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{formatTime(r.clockOut)}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{r.breakMinutes}分</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{calcWorkHours(r)}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{r.note || ""}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">
                    <div className="flex gap-1">
                      <button className="px-2.5 py-1 bg-white border border-border text-gray-900 rounded-md text-xs font-medium hover:bg-bg" onClick={() => router.push(`/attendance/${r.id}/edit`)}>編集</button>
                      <button className="px-2.5 py-1 bg-danger text-white rounded-md text-xs font-medium hover:bg-danger-hover" onClick={() => handleDelete(r.id)}>削除</button>
                    </div>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan={8} className="px-3 py-6 text-sm text-center text-muted border-b border-border">勤怠記録がありません</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
