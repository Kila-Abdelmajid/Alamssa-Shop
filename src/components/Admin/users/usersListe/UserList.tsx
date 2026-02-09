'use client'
import { useState, useEffect } from 'react'
import SideBar from '../../SideBar'
import { FiEdit, FiTrash2 } from 'react-icons/fi'

interface User {
  user_id: number
  First_name: string
  Last_name: string
  Email: string
  Phone: string | null
  role: 'admin' | 'user'
  created_at: string
  updated_at: string
}

export default function UserList() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users/users')
      if (!response.ok) throw new Error(`HTTP error! ${response.status}`)
      const data = await response.json()
      setUsers(Array.isArray(data) ? data : [])
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      const response = await fetch(`/api/users/users`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      })
      if (!response.ok) throw new Error('Delete failed')
      fetchUsers()
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete user')
    }
  }

  // const handleUpdate = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!editingUser) return;
  //   try {
  //     const response = await fetch(`/api/users/users`, {
  //       method: 'PUT',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify(editingUser)
  //     });
  //     if (!response.ok) throw new Error('Update failed');
  //     setEditingUser(null);
  //     fetchUsers();
  //   } catch (error) {
  //     console.error('Update error:', error);
  //     alert(error instanceof Error ? error.message : 'Update failed');
  //   }
  // };

  return (
    <div className='flex h-screen bg-gray-50 overflow-hidden'>
      <SideBar />

      <main className='flex-1 p-8 ml-56 overflow-auto'>
        <div className='max-w-6xl mx-auto'>
          {/* Header */}
          <div className='flex justify-between items-center mb-8'>
            <h1 className='text-2xl font-bold text-gray-800'>
              User Management
            </h1>
          </div>

          {/* Loading State */}
          {loading && (
            <div className='flex justify-center items-center h-64'>
              <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500'></div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className='bg-red-100 text-red-700 p-4 rounded-lg mb-6'>
              Error: {error}
            </div>
          )}

          {/* Users Table */}
          {!loading && !error && (
            <div className='bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200'>
              <div className='overflow-x-auto'>
                <table className='w-full'>
                  <thead className='bg-gray-50'>
                    <tr>
                      <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                        Name
                      </th>
                      <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                        Email
                      </th>
                      <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                        Role
                      </th>
                      <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                        Phone
                      </th>
                      <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                        Created At
                      </th>
                      <th className='px-6 py-4 text-left text-sm font-semibold text-gray-700'>
                        Updated At
                      </th>
                      <th className='px-6 py-4 text-center text-sm font-semibold text-gray-700'>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-gray-200'>
                    {users.map((user) => (
                      <tr
                        key={user.user_id}
                        className='hover:bg-gray-50 transition-colors'
                      >
                        <td className='px-6 py-4 font-medium'>
                          {user.First_name} {user.Last_name}
                        </td>
                        <td className='px-6 py-4 text-gray-600'>
                          {user.Email}
                        </td>
                        <td className='px-6 py-4'>
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              user.role === 'admin'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className='px-6 py-4 text-gray-600'>
                          {user.Phone || '-'}
                        </td>
                        <td className='px-6 py-4 text-gray-600'>
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className='px-6 py-4 text-gray-600'>
                          {new Date(user.updated_at).toLocaleDateString()}
                        </td>
                        <td className='px-6 py-4'>
                          <div className='flex justify-center gap-4'>
                            <button
                              onClick={() => (window.location.href = '/Admin/Users/updateUsers')}
                              className='text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-full hover:bg-blue-50'
                            >
                              <FiEdit className='w-5 h-5' />
                            </button>
                            <button
                              onClick={() => handleDelete(user.user_id)}
                              className='text-red-600 hover:text-red-800 transition-colors p-2 rounded-full hover:bg-red-50'
                            >
                              <FiTrash2 className='w-5 h-5' />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
