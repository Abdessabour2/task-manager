import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TaskDetail from './pages/TaskDetail';
import Tasks from './pages/Tasks';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Check for existing auth
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const handleLogin = (userData, token) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        navigate('/tasks');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route
                path="/login"
                element={user ? <Navigate to="/tasks" /> : <Login onLogin={handleLogin} />}
            />
            <Route
                path="/register"
                element={user ? <Navigate to="/tasks" /> : <Register onLogin={handleLogin} />}
            />
            <Route
                path="/tasks"
                element={user ? <Tasks user={user} onLogout={handleLogout} /> : <Navigate to="/login" />}
            />
            <Route
                path="/tasks/:id"
                element={user ? <TaskDetail /> : <Navigate to="/login" />}
            />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}

export default App;
