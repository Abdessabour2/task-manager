import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../api';

function Tasks({ user, onLogout }) {
    const [tasks, setTasks] = useState([]);
    const [counters, setCounters] = useState({ total: 0, completed: 0, active: 0 });
    const [filter, setFilter] = useState(() => localStorage.getItem('taskFilter') || 'all');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [newTask, setNewTask] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('desc');

    // Fetch tasks
    const fetchTasks = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const params = { page, limit: 5, sort: sortBy, order: sortOrder };
            if (filter === 'active') params.done = false;
            if (filter === 'completed') params.done = true;
            if (search.trim()) params.q = search.trim();

            const res = await tasksAPI.getAll(params);
            setTasks(res.data.items);
            setTotal(res.data.total);
            setTotalPages(res.data.pages);
            setCounters(res.data.counters);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    }, [page, filter, search, sortBy, sortOrder]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // Persist filter
    useEffect(() => {
        localStorage.setItem('taskFilter', filter);
    }, [filter]);

    // Reset page when filter or search changes
    useEffect(() => {
        setPage(1);
    }, [filter, search]);

    // Create task
    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newTask.trim()) return;

        try {
            await tasksAPI.create(newTask.trim());
            setNewTask('');
            setPage(1);
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create task');
        }
    };

    // Toggle done
    const handleToggle = async (task) => {
        try {
            await tasksAPI.update(task.id, { done: !task.done });
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update task');
        }
    };

    // Delete task
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await tasksAPI.delete(id);
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete task');
        }
    };

    // Edit task
    const handleEdit = (task) => {
        setEditingId(task.id);
        setEditText(task.text);
    };

    const handleSaveEdit = async () => {
        if (!editText.trim()) return;
        try {
            await tasksAPI.update(editingId, { text: editText.trim() });
            setEditingId(null);
            setEditText('');
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update task');
        }
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditText('');
    };

    // Filter change
    const handleFilterChange = (newFilter) => {
        setFilter(newFilter);
    };

    // Search with debounce effect
    const handleSearchChange = (e) => {
        setSearch(e.target.value);
    };

    return (
        <div>
            {/* Header */}
            <header className="header">
                <h1>Task Manager</h1>
                <div className="header-user">
                    <span className="header-email">{user.email}</span>
                    <button onClick={onLogout} className="btn btn-logout">Logout</button>
                </div>
            </header>

            <div className="container">
                {/* Stats */}
                <div className="stats">
                    <div className="stat">
                        <div className="stat-value">{counters.total}</div>
                        <div className="stat-label">Total</div>
                    </div>
                    <div className="stat">
                        <div className="stat-value">{counters.completed}</div>
                        <div className="stat-label">Completed</div>
                    </div>
                    <div className="stat">
                        <div className="stat-value">{counters.active}</div>
                        <div className="stat-label">Active</div>
                    </div>
                </div>

                {/* Error */}
                {error && <div className="error">{error}</div>}

                {/* Create Task Form */}
                <form onSubmit={handleCreate} className="task-form">
                    <input
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="Add a new task..."
                    />
                    <button type="submit" className="btn">Add</button>
                </form>

                {/* Filters */}
                <div className="filters">
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Search tasks..."
                        className="search-input"
                    />
                    <div className="filter-buttons">
                        <button
                            onClick={() => handleFilterChange('all')}
                            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => handleFilterChange('active')}
                            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
                        >
                            Active
                        </button>
                        <button
                            onClick={() => handleFilterChange('completed')}
                            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                        >
                            Completed
                        </button>
                    </div>
                </div>

                {/* Sorting */}
                <div className="sort-controls">
                    <label>Sort by:</label>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
                        <option value="createdAt">Date Created</option>
                        <option value="updatedAt">Date Updated</option>
                        <option value="text">Text</option>
                    </select>
                    <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="sort-select">
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                    </select>
                </div>

                {/* Task List */}
                <div className="task-list">
                    {loading ? (
                        <div className="loading">Loading tasks...</div>
                    ) : tasks.length === 0 ? (
                        <div className="no-tasks">
                            {search ? 'No tasks match your search' : 'No tasks yet. Add one above!'}
                        </div>
                    ) : (
                        tasks.map((task) => (
                            <div key={task.id} className="task-item">
                                <input
                                    type="checkbox"
                                    checked={task.done}
                                    onChange={() => handleToggle(task)}
                                    className="task-checkbox"
                                />
                                {editingId === task.id ? (
                                    <>
                                        <input
                                            type="text"
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            className="edit-input"
                                            autoFocus
                                        />
                                        <button onClick={handleSaveEdit} className="btn btn-small">Save</button>
                                        <button onClick={handleCancelEdit} className="btn btn-small btn-danger">Cancel</button>
                                    </>
                                ) : (
                                    <>
                                        <Link to={`/tasks/${task.id}`} className={`task-link task-text ${task.done ? 'done' : ''}`}>
                                            {task.text}
                                        </Link>
                                        <div className="task-actions">
                                            <button onClick={() => handleEdit(task)} className="btn btn-small">Edit</button>
                                            <button onClick={() => handleDelete(task.id)} className="btn btn-small btn-danger">Delete</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="pagination">
                        <button
                            onClick={() => setPage(p => p - 1)}
                            disabled={page === 1}
                        >
                            Previous
                        </button>
                        <span className="pagination-info">
                            Page {page} of {totalPages} ({total} tasks)
                        </span>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={page === totalPages}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Tasks;
