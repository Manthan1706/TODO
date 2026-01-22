import { useState } from "react";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((p) => ({ ...p, [e.target.name]: true }));
  };

  const isInvalid = (field) => touched[field] && !form[field].trim();

  const submit = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      alert("Email and password are required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) return alert(data.message || "Login failed");

      localStorage.setItem("auth_token", data.token || "temp_token");
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/todolist";
    } catch {
      alert("Server error");
    }
  };

  const inputClass = (field) => `
    w-full px-4 py-3 rounded-md border
    transition-all duration-300
    focus:outline-none
    ${
      isInvalid(field)
        ? "border-red-400 focus:ring-2 focus:ring-red-400"
        : "border-[#d6c7a1] focus:ring-2 focus:ring-green-500"
    }
  `;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6efe6] to-[#ede3d1]
                    flex items-center justify-center px-4 sm:px-6 lg:px-8">

      <div className="w-full max-w-sm sm:max-w-md md:max-w-3xl
                      bg-[#fff8ee] rounded-3xl shadow-xl
                      grid grid-cols-1 md:grid-cols-2
                      overflow-hidden transition-all">

        {/* LEFT PANEL – DESKTOP ONLY */}
        <div className="hidden md:flex flex-col justify-center p-10 lg:p-12
                        bg-gradient-to-br from-[#3b2f2f] to-[#2a1f1f]
                        text-[#f5e6c8]">
          <h1 className="text-3xl lg:text-4xl font-serif mb-4">
            Welcome Back
          </h1>
          <p className="text-base lg:text-lg opacity-90">
            Login to manage your tasks and productivity.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="p-6 sm:p-8 md:p-10 lg:p-12">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#3b2f2f] mb-6">
            Login
          </h2>

          <form className="grid gap-4 sm:gap-5" onSubmit={submit}>
            <input
              type="email"
              name="email"
              value={form.email}
              placeholder="Email Address"
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("email")}
            />

            <input
              type="password"
              name="password"
              value={form.password}
              placeholder="Password"
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("password")}
            />

            <button
              className="
                mt-4 py-3 rounded-md text-white font-semibold
                bg-gradient-to-r from-[#8b6f47] to-[#6f5634]
                hover:scale-105 hover:shadow-lg
                active:scale-95 transition-all
              "
            >
              Login
            </button>
          </form>

          <p className="mt-6 text-sm text-center sm:text-left">
            Don’t have an account?{" "}
            <a
              href="/signup"
              className="underline font-semibold hover:text-[#8b6f47]"
            >
              Sign Up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
