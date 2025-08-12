'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useTasks, Task } from '@/lib/tasks'
import { TaskCard } from '@/components/task-card'
import { TaskModal } from '@/components/task-modal'
import { Button } from '@/components/ui/button'
import { Plus, LogOut, CheckSquare, Filter, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all')
  
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const { data: tasks, isLoading: tasksLoading, error } = useTasks()

  // 🔹 Controle de acesso
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingTask(undefined)
  }

  // 🔹 Filtragem otimizada com useMemo
  const filteredTasks = useMemo(() => {
    if (!tasks) return []
    return tasks.filter((task: Task) => {
      const matchesSearch = 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesFilter =
        filter === 'all' ||
        (filter === 'completed' && task.completed) ||
        (filter === 'pending' && !task.completed)

      return matchesSearch && matchesFilter
    })
  }, [tasks, searchTerm, filter])

  const completedCount = filteredTasks.filter((t: Task) => t.completed).length
  const totalCount = filteredTasks.length

  // 🔹 Loading geral
  if (loading || tasksLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // 🔹 Erro
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="bg-white p-8 rounded-xl shadow-xl text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Tasks</h2>
          <p className="text-gray-600 mb-4">
            Please check if your API server is running on http://localhost:3001
          </p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <CheckSquare className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Task Manager</h1>
              <p className="text-gray-600">Welcome back, {user?.name}!</p>
            </div>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </header>

      {/* Dashboard Summary */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardStats 
          totalCount={totalCount} 
          completedCount={completedCount} 
        />

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Filter size={20} className="text-gray-500" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="all">All Tasks</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> New Task
            </Button>
          </div>
        </div>

        {/* Tasks List */}
        {filteredTasks.length === 0 ? (
          <EmptyState 
            hasFilter={!!searchTerm || filter !== 'all'} 
            onNewTask={() => setIsModalOpen(true)} 
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTasks.map((task: Task) => (
              <TaskCard key={task.id} task={task} onEdit={handleEditTask} />
            ))}
          </div>
        )}
      </main>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        task={editingTask}
      />
    </div>
  )
}

/** Subcomponentes para limpar o JSX principal */
function DashboardStats({ totalCount, completedCount }: { totalCount: number, completedCount: number }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatCard title="Total Tasks" value={totalCount} color="blue" />
      <StatCard title="Completed" value={completedCount} color="green" />
      <StatCard title="Pending" value={totalCount - completedCount} color="yellow" />
    </div>
  )
}

function StatCard({ title, value, color }: { title: string, value: number, color: string }) {
  return (
    <div className={`bg-${color}-50 rounded-lg p-4`}>
      <h3 className={`text-lg font-semibold text-${color}-800`}>{title}</h3>
      <p className={`text-3xl font-bold text-${color}-600`}>{value}</p>
    </div>
  )
}

function EmptyState({ hasFilter, onNewTask }: { hasFilter: boolean, onNewTask: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-12 text-center">
      <CheckSquare className="mx-auto h-16 w-16 text-gray-300 mb-4" />
      <h3 className="text-xl font-semibold text-gray-600 mb-2">
        {hasFilter ? 'No tasks found' : 'No tasks yet'}
      </h3>
      <p className="text-gray-500 mb-6">
        {hasFilter ? 'Try adjusting your search or filter criteria' : 'Create your first task to get started'}
      </p>
      {!hasFilter && (
        <Button onClick={onNewTask}>
          <Plus className="mr-2 h-4 w-4" /> Create First Task
        </Button>
      )}
    </div>
  )
}
