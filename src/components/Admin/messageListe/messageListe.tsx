'use client'
import { useEffect, useState } from "react";
import { FiTrash2, FiEye, FiX, FiInbox, FiCalendar, FiUser, FiMail } from "react-icons/fi";
import SideBar from "../SideBar";
import './message.css'

interface Message {
    message_id: number;
    name: string;
    Email: string;
    Sujet: string;
    Message: string;
    sended_at: string;
}

export default function MessageListe() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const response = await fetch('/api/messages/messages');
            if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error('Invalid data format');
            setMessages(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch messages');
        } finally {
            setLoading(false);
        }
    }

    
      const handleDelete = async (id: number) => {
    if (!confirm('Confirm delete?')) return
    try {
      const res = await fetch('/api/messages/messages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message_id: id }),
      })
      if (!res.ok) throw new Error('Delete failed');
      fetchMessages();
    } catch (e) {
      console.error(e)
      alert('Failed to delete message');
    }
  }

    return (
        <div className='flex h-screen bg-gray-50 overflow-hidden'>
            <SideBar />
            <main className='flex-1 p-8 ml-56 overflow-auto'>
                <div className='max-w-6xl mx-auto'>
                    {/* Header */}
                    <div className='flex justify-between items-center mb-8'>
                        <h1 className='text-2xl font-bold text-gray-800'>Messages Management</h1>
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

                    {/* Message Preview Modal */}
                   {selectedMessage && (
  <div className="fixed inset-0  bg-opacity-30 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
    <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white rounded-lg shadow-sm border border-gray-200">
            <FiMail className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800">{selectedMessage.Sujet}</h2>
        </div>
        <button
          onClick={() => setSelectedMessage(null)}
          className="p-2 hover:bg-gray-100 rounded-full transition duration-200"
        >
          <FiX className="w-6 h-6 text-gray-500 hover:text-gray-700" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Sender Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <FiUser className="flex-shrink-0 w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Sender</p>
                <p className="text-gray-800 font-medium">{selectedMessage.name}</p>
                <p className="text-sm text-blue-600 break-all">{selectedMessage.Email}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <FiCalendar className="flex-shrink-0 w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Sent Date</p>
                <p className="text-gray-800">
                  {new Date(selectedMessage.sended_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Message Content */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-blue-600">
            <FiInbox className="w-5 h-5" />
            <h3 className="font-medium">Message Content</h3>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <pre className="text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
              {selectedMessage.Message}
            </pre>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button
          onClick={() => setSelectedMessage(null)}
          className="w-full py-2 px-4 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
        >
          Close Details
        </button>
      </div>
    </div>
  </div>
)}

                    {/* Table Section */}
                    {!loading && !error && (
                        <div className='bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200'>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Email</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Subject</th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Sent At</th>
                                            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {messages.map((message) => (
                                            <tr 
                                                key={message.message_id} 
                                                className="hover:bg-gray-50 transition-colors cursor-pointer"
                                                onClick={() => setSelectedMessage(message)}
                                            >
                                                <td className="px-6 py-4 text-gray-800 font-medium">{message.name}</td>
                                                <td className="px-6 py-4 text-gray-600">{message.Email}</td>
                                                <td className="px-6 py-4 text-gray-600 line-clamp-1">{message.Sujet}</td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {new Date(message.sended_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex justify-center gap-4">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedMessage(message);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-full hover:bg-blue-50"
                                                        >
                                                            <FiEye className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={(e) =>{ 
                                                              e.stopPropagation();
                                                              handleDelete(message.message_id)
                                                              setSelectedMessage(null);

                                                            }}
                                                            className="text-red-600 hover:text-red-800 transition-colors p-2 rounded-full hover:bg-red-50"
                                                        >
                                                            <FiTrash2 className="w-5 h-5" />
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