import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../redux/slices/authSlice";
import toast from "react-hot-toast";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      toast.success("Login successful!");
      navigate("/");
    } else {
      toast.error(result.payload || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#f0f4ff" }}>

      {/* Left Blue Panel */}
      <div className="hidden md:flex flex-col justify-center items-center w-1/2 p-16"
        style={{ background: "linear-gradient(160deg, #1d4ed8, #2563eb, #3b82f6)" }}>
        <div className="text-center text-white">
          <div className="text-7xl mb-8">🚀</div>
          <h1 className="text-5xl font-extrabold mb-4 tracking-tight">DevCollab</h1>
          <p className="text-blue-100 text-lg leading-relaxed max-w-xs mx-auto">
            The modern platform for developers to collaborate and ship faster.
          </p>
          <div className="mt-10 space-y-4">
            {[
              { icon: "⚡", text: "Real-time collaboration" },
              { icon: "📋", text: "Kanban task board" },
              { icon: "💬", text: "Team chat" },
              { icon: "📊", text: "Project analytics" },
            ].map((f) => (
              <div key={f.text}
                // className="flex items-center gap-3 bg-white bg-opacity-10 rounded-xl px-5 py-3">
                // <span className="text-xl">{f.icon}</span>
                // <span className="text-blue-50 font-medium">{f.text}</span>
                className="flex items-center gap-3 bg-white rounded-xl px-5 py-3">
  <span className="text-xl">{f.icon}</span>
  <span className="text-blue-600 font-medium">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right White Panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-10 bg-white">
        <div className="w-full max-w-md">

          {/* Logo for mobile */}
          <div className="md:hidden text-center mb-8">
            <span className="text-4xl">🚀</span>
            <h1 className="text-2xl font-bold text-blue-600 mt-2">DevCollab</h1>
          </div>

          <h2 className="text-3xl font-bold text-gray-800 mb-1">Welcome back!</h2>
          <p className="text-gray-400 mb-8 text-sm">Login to your DevCollab account</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition text-gray-800 placeholder-gray-300"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition text-gray-800"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-3.5 text-sm text-blue-500 font-medium hover:text-blue-700"
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white text-base transition-all duration-200 hover:opacity-90 hover:shadow-lg hover:shadow-blue-200 active:scale-95 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #2563eb, #3b82f6)" }}
            >
              {loading ? "Logging in..." : "Login →"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-gray-300 text-sm">or</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <p className="text-center text-gray-400 text-sm">
            Don't have an account?{" "}
            <Link to="/register"
              className="text-blue-600 font-semibold hover:text-blue-800 transition">
              Create one free →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;