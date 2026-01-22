import { useState } from "react";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    number: "",
    password: "",
  });

  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const isInvalid = (field) =>
    touched[field] && !form[field].trim();

  const submit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.number.trim() ||
      !form.password.trim()
    ) {
      alert("All fields are required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Signup failed");
        return;
      }

      alert("Signup successful");
      window.location.href = "/login";
    } catch {
      alert("Server error. Please try again later.");
    }
  };

  const inputClass = (field) => `
    px-4 py-3 rounded-md border
    transition-all duration-300
    focus:outline-none
    ${
      isInvalid(field)
        ? "border-red-400 focus:ring-2 focus:ring-red-400 placeholder-red-300"
        : "border-[#d6c7a1] focus:ring-2 focus:ring-green-500"
    }
    ${
      form[field]
        ? "hover:border-[#3b2f2f] hover:scale-[1.01]"
        : ""
    }
  `;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6efe6] to-[#ede3d1] flex items-center justify-center px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl w-full bg-[#fff8ee] rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500">

        {/* LEFT */}
        <div className="hidden md:flex flex-col justify-center p-12 bg-gradient-to-br from-[#3b2f2f] to-[#2a1f1f] text-[#f5e6c8]">
          <h1 className="text-4xl animate-fadeIn font-serif mb-4">
            Sign up to TodoList
          </h1>
          <p className="text-lg opacity-90 animate-fadeIn font-serif mb-2">
            A modern productivity platform with secure architecture.
          </p>
        </div>

        {/* RIGHT */}
        <div className="p-8 md:p-12">
          <h2 className="text-2xl hover:scale-105  active:scale-95 transition-all font-semibold text-[#3b2f2f] mb-6">
            Create Account
          </h2>

          <form className="grid gap-5 " onSubmit={submit}>
            <input
              name="name"
              value={form.name}
              placeholder="Full Name"
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("name")}
            />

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
              name="number"
              value={form.number}
              placeholder="Mobile Number"
              onChange={handleChange}
              onBlur={handleBlur}
              className={inputClass("number")}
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
              Sign Up
            </button>
          </form>

          <p className="mt-6 text-sm">
            Already have an account?{" "}
            <a href="/login" className="underline font-semibold hover:text-[#8b6f47]">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
