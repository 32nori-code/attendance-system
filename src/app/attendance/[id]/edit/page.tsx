"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EditAttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [form, setForm] = useState({ employeeName: "", date: "", clockIn: "", clockOut: "", breakMinutes: 60, note: "" });
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/attendance/${id}`)
      .then((r) => r.json())
      .then((data) => {
        const toTimeStr = (dateStr: string | null) => {
          if (!dateStr) return "";
          const d = new Date(dateStr);
          return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        };
        setForm({
          employeeName: `${data.employee.employeeCode} - ${data.employee.name}`,
          date: new Date(data.date).toLocaleDateString("ja-JP"),
          clockIn: toTimeStr(data.clockIn),
          clockOut: toTimeStr(data.clockOut),
          breakMinutes: data.breakMinutes,
          note: data.note || "",
        });
        setLoaded(true);
      });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const record = await fetch(`/api/attendance/${id}`).then((r) => r.json());
    const dateStr = new Date(record.date).toISOString().split("T")[0];
    const body: Record<string, unknown> = { breakMinutes: form.breakMinutes, note: form.note };
    if (form.clockIn) body.clockIn = new Date(`${dateStr}T${form.clockIn}:00`).toISOString();
    if (form.clockOut) { body.clockOut = new Date(`${dateStr}T${form.clockOut}:00`).toISOString(); } else { body.clockOut = null; }
    const res = await fetch(`/api/attendance/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) { const data = await res.json(); setError(data.error); return; }
    router.push("/attendance");
  };

  if (!loaded) return <div className="max-w-6xl mx-auto p-4 md:p-6">読み込み中...</div>;

  const inputClass = "w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl md:text-2xl font-bold">勤怠記録編集</h1>
        <Link href="/attendance" className="inline-flex items-center px-4 py-2 bg-white border border-border text-gray-900 rounded-md text-sm font-medium hover:bg-bg no-underline">戻る</Link>
      </div>

      {error && <div className="bg-red-50 text-red-800 px-4 py-3 rounded-md mb-4 text-sm">{error}</div>}

      <div className="bg-white border border-border rounded-lg p-4 md:p-6">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">従業員</label>
              <input type="text" className={`${inputClass} bg-gray-50`} value={form.employeeName} disabled />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">日付</label>
              <input type="text" className={`${inputClass} bg-gray-50`} value={form.date} disabled />
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">出勤時刻</label>
              <input type="time" className={inputClass} value={form.clockIn} onChange={(e) => setForm({ ...form, clockIn: e.target.value })} required />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">退勤時刻</label>
              <input type="time" className={inputClass} value={form.clockOut} onChange={(e) => setForm({ ...form, clockOut: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">休憩時間（分）</label>
              <input type="number" className={inputClass} value={form.breakMinutes} onChange={(e) => setForm({ ...form, breakMinutes: Number(e.target.value) })} min={0} />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">備考</label>
              <input type="text" className={inputClass} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover">更新</button>
            <Link href="/attendance" className="inline-flex items-center px-4 py-2 bg-white border border-border text-gray-900 rounded-md text-sm font-medium hover:bg-bg no-underline">キャンセル</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
