import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';

function TaskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(false);
    const [editText, setEditText] = useState('');

    const fetchTask = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get(`/tasks/${id}`);
            setTask(res.data);
            setEditText(res.data.text);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Task not found');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchTask();
    }, [fetchTask]);

    const handleToggleDone = async () => {
        try {
            const res = await api.put(`/tasks/${id}`, { done: !task.done });
            setTask(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update task');
        }
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        if (!editText.trim()) return;

        try {
            const res = await api.put(`/tasks/${id}`, { text: editText.trim() });
            setTask(res.data);
            setEditing(false);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update task');
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;

        try {
            await api.delete(`/tasks/${id}`);
            navigate('/tasks');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete task');
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    if (error && !task) {
        return (
            <div className="task-detail-page">
                <div className="error">{error}</div>
                <Link to="/tasks" className="btn">Back to Tasks</Link>
            </div>
        );
    }

    return (
        <div className="task-detail-page">
            <div className="task-detail-header">
                <Link to="/tasks" className="back-link">← Back to Tasks</Link>
                <h1>Task Details</h1>
            </div>

            {error && <div className="error">{error}</div>}

            <div className="task-detail-card">
                <div className="task-status">
                    <span className={`status-badge ${task.done ? 'completed' : 'active'}`}>
                        {task.done ? 'Completed' : 'Active'}
                    </span>
                </div>

                {editing ? (
                    <form onSubmit={handleSaveEdit} className="edit-form">
                        <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="edit-textarea"
                            rows={3}
                        />
                        <div className="edit-actions">
                            <button type="submit" className="btn btn-primary">Save</button>
                            <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
                        </div>
                    </form>
                ) : (
                    <p className="task-text">{task.text}</p>
                )}

                <div className="task-meta">
                    <p><strong>Created:</strong> {new Date(task.createdAt).toLocaleString()}</p>
                    <p><strong>Updated:</strong> {new Date(task.updatedAt).toLocaleString()}</p>
                    <p><strong>ID:</strong> {task.id}</p>
                </div>

                <div className="task-actions">
                    <button onClick={handleToggleDone} className="btn btn-primary">
                        {task.done ? 'Mark Active' : 'Mark Completed'}
                    </button>
                    <button onClick={() => setEditing(true)} className="btn">Edit</button>
                    <button onClick={handleDelete} className="btn btn-danger">Delete</button>
                </div>
            </div>
        </div>
    );
}

export default TaskDetail;
