"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [form, setForm] = useState({ employeeCode: "", name: "", department: "", position: "", isActive: true });
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/employees/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setForm({ employeeCode: data.employeeCode, name: data.name, department: data.department, position: data.position, isActive: data.isActive });
        setLoaded(true);
      });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/employees/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) { const data = await res.json(); setError(data.error); return; }
    router.push("/employees");
  };

  if (!loaded) return <div className="max-w-6xl mx-auto p-4 md:p-6">読み込み中...</div>;

  const inputClass = "w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl md:text-2xl font-bold">従業員編集</h1>
        <Link href="/employees" className="inline-flex items-center px-4 py-2 bg-white border border-border text-gray-900 rounded-md text-sm font-medium hover:bg-bg no-underline">戻る</Link>
      </div>

      {error && <div className="bg-red-50 text-red-800 px-4 py-3 rounded-md mb-4 text-sm">{error}</div>}

      <div className="bg-white border border-border rounded-lg p-4 md:p-6">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">従業員番号</label>
              <input type="text" className={inputClass} value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} required />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">氏名</label>
              <input type="text" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">部署</label>
              <input type="text" className={inputClass} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">役職</label>
              <input type="text" className={inputClass} value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-sm font-medium">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="mr-2" />
              有効
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover">更新</button>
            <Link href="/employees" className="inline-flex items-center px-4 py-2 bg-white border border-border text-gray-900 rounded-md text-sm font-medium hover:bg-bg no-underline">キャンセル</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
