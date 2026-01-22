import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './login';
import Signup from './signup';
import TodoList from './todolist';
import Dashboard from './dashboard';

const isAuthenticated = () => {
  return !!localStorage.getItem('auth_token');
};

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* DASHBOARD – PUBLIC */}
        <Route path="/" element={<Dashboard />} />

        {/* AUTH */}
        <Route
          path="/login"
          element={isAuthenticated() ? <Navigate to="/todolist" /> : <Login />}
        />

        <Route
          path="/signup"
          element={isAuthenticated() ? <Navigate to="/todolist" /> : <Signup />}
        />

        {/* TODO LIST – PROTECTED */}
        <Route
          path="/todolist"
          element={isAuthenticated() ? <TodoList /> : <Navigate to="/login" />}
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
