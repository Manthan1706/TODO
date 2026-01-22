import { useState } from "react";
import { useNavigate } from "react-router-dom";


function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  const user = JSON.parse(localStorage.getItem("user"));
  const isLoggedIn = Boolean(token && user);

  // ✅ Hook MUST be inside component
  const [activeTab, setActiveTab] = useState("you");

  const goToTasks = () => {
    token ? navigate("/todolist") : navigate("/login");
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // ✅ Cards are now USED
  const cards = {
    you: [
      {
        title: "Tasks & Lists",
        desc: "Easily manage all your tasks and lists",
      },
      {
        title: "Calendar",
        desc: "Organize tasks and events in one place",
        dark: true,
      },
      {
        title: "Daily Planner",
        desc: "Plan your day with clarity",
      },
      {
        title: "Widgets",
        desc: "View tasks and reminders at a glance",
      },
    ],
    family: [
      {
        title: "Shared Tasks",
        desc: "Plan household tasks together",
      },
      {
        title: "Family Reminders",
        desc: "Never forget important moments",
      },
    ],
    team: [
      {
        title: "Team Tasks",
        desc: "Collaborate on work efficiently",
      },
      {
        title: "Project Planning",
        desc: "Break work into clear steps",
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#f6efe6] to-[#ede3d1]">

      {/* NAVBAR */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">TodoFlow</h1>

        <div className="flex gap-4 items-center">
          {!token ? (
            <>
              <button
                onClick={() => navigate("/login")}
                className="text-sm font-medium hover:underline"
              >
                Login
              </button>

              <button
                onClick={() => navigate("/signup")}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Register
              </button>
            </>
          ) : (
            <button
              onClick={logout}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Logout
            </button>
          )}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <br></br>
        <h2 className="text-4xl font-bold text-gray-800 mb-3">
          Manage Your Tasks Better
        </h2>

        <p className="text-gray-600 max-w-xl mb-10">
          Plan, track, and complete your daily tasks with a clean and simple
          task manager.
        </p>

        {/* CIRCLE TASK BUTTON */}
        <button
          onClick={goToTasks}
          title="Go to Task Manager"
          className="w-48 h-48 rounded-full bg-blue-600 text-white text-lg font-semibold shadow-xl hover:scale-110 hover:bg-blue-700 transition-all mb-14">📝
        </button>

        {/* SEGMENTED TABS */}
        <div className="bg-white rounded-full shadow flex w-fit mx-auto mb-12 p-1">
          {[
            { key: "you", label: "For You" },
            { key: "family", label: "For Families" },
            { key: "team", label: "For Teams" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-2 rounded-full text-sm font-medium transition
                ${
                  activeTab === tab.key
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-500 hover:text-gray-700"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>


        {/* FEATURE CARDS (DYNAMIC) */}
        <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
          {cards[activeTab].map((card, i) => (
            <div
              key={i}
              className={`rounded-3xl p-6 shadow transition
                ${
                  card.dark
                    ? "bg-black text-white"
                    : "bg-white text-gray-800"
                }
                hover:shadow-xl hover:-translate-y-1`}
            >
              <h3 className="text-lg font-semibold mb-2">
                {card.title}
              </h3>
              <p
                className={`text-sm ${
                  card.dark ? "text-gray-300" : "text-gray-600"
                }`}
              >
                {card.desc}
              </p>
              <div
                className={`mt-6 h-36 rounded-2xl ${
                  card.dark ? "bg-gray-800" : "bg-gray-100"
                }`}
              />
            </div>
          ))}
        </div>
      </main>


        {/* FOOTER */}
        <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-300 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* BRAND */}
            <div>
            <h2 className="text-xl font-bold text-white mb-3">TodoFlow</h2>
            <p className="text-sm text-gray-400 leading-relaxed">
                A simple and powerful task manager to organize your work,
                track progress, and stay productive every day.
            </p>
            </div>

            {/* QUICK LINKS */}
            <div>
            <h3 className="text-white font-semibold mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
                <li>
                <a href="/" className="hover:text-white transition">Dashboard</a>
                </li>
                {!isLoggedIn && (
                  <>
                    <li>
                      <a href="/login" className="hover:text-white transition">Login</a>
                    </li>
                    <li>
                      <a href="/signup" className="hover:text-white transition">Register</a>
                    </li>
                  </>
                )}
                <li>
                <a href="/todolist" className="hover:text-white transition">
                    Task Manager
                </a>
                </li>
            </ul>
            </div>

            {/* FEATURES */}
            <div>
            <h3 className="text-white font-semibold mb-3">Features</h3>
            <ul className="space-y-2 text-sm">
                <li>✔ Task Management</li>
                <li>✔ Status Tracking</li>
                <li>✔ Completed History</li>
            </ul>
            </div>

            {/* CONNECT / CTA */}
            <div>
            <h3 className="text-white font-semibold mb-3">Get Started</h3>
            <p className="text-sm text-gray-400 mb-4">
                Create an account to save your tasks and access them anywhere.
            </p>

            {!isLoggedIn && (
              <div className="flex gap-3">
                <a href="/signup" className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition">Sign Up</a>
                <a href="/login" className="border border-gray-500 px-4 py-2 rounded text-sm hover:border-white hover:text-white transition">Login</a>
              </div>
            )}
            </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-gray-700 text-center py-4 text-sm text-gray-400">
            <div className="flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto px-6 gap-2">
            <span>
                © {new Date().getFullYear()} TodoFlow. All rights reserved.
            </span>

            <div className="flex gap-4 text-lg">
                <span className="cursor-pointer hover:text-white">🐦</span>
                <span className="cursor-pointer hover:text-white">💼</span>
                <span className="cursor-pointer hover:text-white">📸</span>
            </div>
            </div>
        </div>
        </footer>
    </div>
  );
}
export default Dashboard;