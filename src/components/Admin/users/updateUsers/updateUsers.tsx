'use client';

import React, { useEffect, useState } from 'react';

interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: string;
}



export default function UpdateUsers() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`/api/users/users`);
        const data = await res.json();
        setUser(data);
      } catch {
        setMessage('Failed to fetch user');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  });

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!user) return;
    setUser({ ...user, role: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await fetch(`/api/users/users`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: user?.role }),
      });
      if (res.ok) {
        setMessage('Role updated successfully!');
      } else {
        setMessage('Failed to update role');
      }
    } catch {
      setMessage('Error updating role');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Update User Role</h2>
      {message && <div className="mb-2 text-sm text-blue-600">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">First Name</label>
          <input
            type="text"
            value={user.first_name}
            disabled
            className="mt-1 block w-full border rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Last Name</label>
          <input
            type="text"
            value={user.last_name}
            disabled
            className="mt-1 block w-full border rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            value={user.email}
            disabled
            className="mt-1 block w-full border rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Phone</label>
          <input
            type="text"
            value={user.phone}
            disabled
            className="mt-1 block w-full border rounded px-3 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Role</label>
          <select
            name="role"
            value={user.role}
            onChange={handleRoleChange}
            className="mt-1 block w-full border rounded px-3 py-2"
            required
          >
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Update Role
        </button>
      </form>
    </div>
  );
};

