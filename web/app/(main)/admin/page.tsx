'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/shared/lib/axios';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'VIEWER' | 'ENGINEER' | 'ADMIN';
  provider: string;
}

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<{ data: AdminUser[] }>('/admin/users')
      .then((res) => setUsers(res.data.data))
      .catch((err) =>
        setError(
          err?.response?.status === 403
            ? 'Admin role required to view this page.'
            : err?.message || 'Failed to load admin data',
        ),
      );
  }, []);

  async function handleRoleChange(
    userId: string,
    role: 'VIEWER' | 'ENGINEER' | 'ADMIN',
  ) {
    await apiClient.patch(`/admin/users/${userId}/role`, { role });
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u)),
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Administration</h1>
        <p className="text-sm text-muted-foreground">
          Manage user roles, inspect audit logs, and review failed imports.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.provider}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        handleRoleChange(
                          u.id,
                          e.target.value as AdminUser['role'],
                        )
                      }
                      className="rounded border bg-background px-2 py-1 text-xs"
                    >
                      <option value="VIEWER">VIEWER</option>
                      <option value="ENGINEER">ENGINEER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
