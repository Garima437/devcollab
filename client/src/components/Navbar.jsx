import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../redux/slices/authSlice";
import toast from "react-hot-toast";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user }  = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    toast.success("Logged out!");
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-bold text-blue-600">DevCollab</h1>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">
          Hi, {user?.name || "User"} 👋
        </span>
        <button
          onClick={handleLogout}
          className="text-sm bg-red-50 text-red-600 px-4 py-1.5 rounded-lg hover:bg-red-100 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;