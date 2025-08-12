'use client'

import { useState } from 'react'
import { Edit2, Trash2, Check, Clock } from 'lucide-react'
import { Button } from './ui/button'
import { Task, useUpdateTask, useDeleteTask } from '@/lib/tasks'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
}

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  
  const updateTaskMutation = useUpdateTask()
  const deleteTaskMutation = useDeleteTask()

  const handleToggleComplete = async () => {
    try {
      await updateTaskMutation.mutateAsync({
        id: task.id,
        data: { completed: !task.completed }
      })
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleDelete = async () => {
    try {
      await deleteTaskMutation.mutateAsync(task.id)
      setShowDeleteConfirm(false)
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggleComplete}
            className={`flex items-center justify-center w-6 h-6 rounded-full border-2 transition-colors ${
              task.completed
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-gray-300 hover:border-green-500'
            }`}
            disabled={updateTaskMutation.isPending}
          >
            {task.completed && <Check size={16} />}
          </button>
          <h3 className={`font-semibold text-lg ${
            task.completed ? 'line-through text-gray-500' : 'text-gray-800'
          }`}>
            {task.title}
          </h3>
        </div>
        
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(task)}
            className="text-gray-500 hover:text-blue-600"
          >
            <Edit2 size={16} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDeleteConfirm(true)}
            className="text-gray-500 hover:text-red-600"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
      
      {task.description && (
        <p className={`text-sm mb-4 ${
          task.completed ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center space-x-1">
          <Clock size={14} />
          <span>Created {new Date(task.createdAt).toLocaleDateString()}</span>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          task.completed 
            ? 'bg-green-100 text-green-700' 
            : 'bg-yellow-100 text-yellow-700'
        }`}>
          {task.completed ? 'Completed' : 'Pending'}
        </div>
      </div>
      
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Delete Task</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this task? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleteTaskMutation.isPending}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteTaskMutation.isPending}
                className="flex-1"
              >
                {deleteTaskMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}