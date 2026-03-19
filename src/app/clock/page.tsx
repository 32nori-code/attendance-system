"use client";

import { useEffect, useState } from "react";

type Employee = {
  id: number;
  employeeCode: string;
  name: string;
  department: string;
};

type AttendanceRecord = {
  id: number;
  clockIn: string;
  clockOut: string | null;
};

export default function ClockPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch("/api/employees").then((r) => r.json()).then(setEmployees);
  }, []);

  useEffect(() => {
    if (!selectedId) { setTodayRecord(null); return; }
    const today = new Date().toISOString().split("T")[0];
    fetch(`/api/attendance?employeeId=${selectedId}&date=${today}`)
      .then((r) => r.json())
      .then((records: AttendanceRecord[]) => setTodayRecord(records.length > 0 ? records[0] : null));
  }, [selectedId, message]);

  const handleClock = async (action: "clockIn" | "clockOut") => {
    setLoading(true); setMessage(""); setError("");
    const res = await fetch("/api/attendance/clock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId: Number(selectedId), action }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error); return; }
    setMessage(action === "clockIn" ? "出勤を記録しました" : "退勤を記録しました");
  };

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  const canClockIn = selectedId && !todayRecord;
  const canClockOut = selectedId && todayRecord && !todayRecord.clockOut;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="max-w-xl mx-auto text-center">
        <h1 className="text-xl md:text-2xl font-bold mb-4">出退勤打刻</h1>

        <div className="text-base md:text-xl text-muted mb-4 md:mb-6">
          {currentTime.toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
        </div>
        <div className="text-4xl md:text-6xl font-bold tabular-nums mb-4 md:mb-6">
          {currentTime.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
        </div>

        <div className="text-left mb-6">
          <label className="block text-sm font-medium mb-1">従業員</label>
          <select
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            value={selectedId}
            onChange={(e) => { setSelectedId(e.target.value); setMessage(""); setError(""); }}
          >
            <option value="">-- 選択してください --</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.employeeCode} - {emp.name}（{emp.department}）</option>
            ))}
          </select>
        </div>

        {error && <div className="bg-red-50 text-red-800 px-4 py-3 rounded-md mb-4 text-sm">{error}</div>}
        {message && <div className="bg-green-50 text-green-800 px-4 py-3 rounded-md mb-4 text-sm">{message}</div>}

        <div className="flex gap-4 justify-center mb-8">
          <button
            className="px-6 py-3 md:px-8 md:py-4 text-base md:text-lg rounded-lg font-medium bg-success text-white hover:bg-success-hover disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!canClockIn || loading}
            onClick={() => handleClock("clockIn")}
          >出勤</button>
          <button
            className="px-6 py-3 md:px-8 md:py-4 text-base md:text-lg rounded-lg font-medium bg-danger text-white hover:bg-danger-hover disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!canClockOut || loading}
            onClick={() => handleClock("clockOut")}
          >退勤</button>
        </div>

        {selectedId && (
          <div className="mt-6 p-4 bg-bg rounded-lg">
            <h3 className="font-bold mb-2">本日の打刻状況</h3>
            {todayRecord ? (
              <p>出勤: {formatTime(todayRecord.clockIn)} ／ 退勤: {formatTime(todayRecord.clockOut)}</p>
            ) : (
              <p>未出勤</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
