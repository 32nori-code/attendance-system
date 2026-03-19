"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Employee = {
  id: number;
  employeeCode: string;
  name: string;
  department: string;
  position: string;
  isActive: boolean;
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const router = useRouter();

  const loadEmployees = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (department) params.set("department", department);
    params.set("activeOnly", "false");
    fetch(`/api/employees?${params}`).then((r) => r.json()).then(setEmployees);
  };

  useEffect(() => { loadEmployees(); }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`${name} を削除しますか？`)) return;
    await fetch(`/api/employees/${id}`, { method: "DELETE" });
    loadEmployees();
  };

  const departments = [...new Set(employees.map((e) => e.department))];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl md:text-2xl font-bold">従業員管理</h1>
        <Link href="/employees/new" className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover no-underline">新規登録</Link>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-5 md:items-end">
        <div>
          <label className="block text-sm font-medium mb-1">検索</label>
          <input
            type="text"
            placeholder="名前・従業員番号"
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadEmployees()}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">部署</label>
          <select
            className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="">すべて</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <button className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary-hover" onClick={loadEmployees}>検索</button>
      </div>

      <div className="bg-white border border-border rounded-lg p-4 md:p-6">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[600px]">
            <thead>
              <tr>
                {["従業員番号", "氏名", "部署", "役職", "状態", "操作"].map((h) => (
                  <th key={h} className="bg-bg px-3 py-2.5 text-left text-sm font-semibold border-b border-border whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{emp.employeeCode}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{emp.name}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{emp.department}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">{emp.position}</td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${emp.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {emp.isActive ? "有効" : "無効"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-sm border-b border-border">
                    <div className="flex gap-1">
                      <button className="px-2.5 py-1 bg-white border border-border text-gray-900 rounded-md text-xs font-medium hover:bg-bg" onClick={() => router.push(`/employees/${emp.id}/edit`)}>編集</button>
                      <button className="px-2.5 py-1 bg-danger text-white rounded-md text-xs font-medium hover:bg-danger-hover" onClick={() => handleDelete(emp.id, emp.name)}>削除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
