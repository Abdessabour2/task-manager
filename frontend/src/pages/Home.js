import { Link } from 'react-router-dom';

function Home() {
    const token = localStorage.getItem('token');

    return (
        <div className="home-page">
            <div className="hero">
                <h1>Task Manager</h1>
                <p>Organize your tasks efficiently with our simple and powerful task management app.</p>

                <div className="features">
                    <div className="feature">
                        <h3>Create & Manage</h3>
                        <p>Add, edit, and delete tasks with ease</p>
                    </div>
                    <div className="feature">
                        <h3>Filter & Search</h3>
                        <p>Find tasks quickly by status or keyword</p>
                    </div>
                    <div className="feature">
                        <h3>Track Progress</h3>
                        <p>Monitor completed vs active tasks</p>
                    </div>
                </div>

                <div className="cta-buttons">
                    {token ? (
                        <Link to="/tasks" className="btn btn-primary">Go to Tasks</Link>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-primary">Login</Link>
                            <Link to="/register" className="btn btn-secondary">Register</Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Home;
