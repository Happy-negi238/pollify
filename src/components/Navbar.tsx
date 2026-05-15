import { useState, useEffect, useRef } from "react";
import Signup from "./auth/Signup";
import SignIn from "./auth/SignIn";
import { Link } from "@tanstack/react-router";

export const Navbar = () => {
    const [authType, setAuthType] = useState<
        "signup" | "signin" | null
    >(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userName, setUserName] = useState<string | null>(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownTimeout = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Check if token exists in localStorage
        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        if (token && user) {
            setIsAuthenticated(true);
            const userData = JSON.parse(user);
            setUserName(userData.name);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsAuthenticated(false);
        setUserName(null);
        window.location.reload();
    };

    const handleAuthSuccess = () => {
        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        if (token && user) {
            setIsAuthenticated(true);
            const userData = JSON.parse(user);
            setUserName(userData.name);
            setAuthType(null);
        }
    };

    const handleMouseEnter = () => {
        if (dropdownTimeout.current) {
            clearTimeout(dropdownTimeout.current);
        }
        setShowDropdown(true);
    };

    const handleMouseLeave = () => {
        dropdownTimeout.current = setTimeout(() => {
            setShowDropdown(false);
        }, 300);
    };

    return (
        <>
            <header className="border-b border-zinc-300 bg-white/80 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            <span className='bg-black text-slate-200 px-2 rounded'>P</span> Pollify
                        </h1>
                    </div>

                    <div className="flex items-center justify-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/createpoll"
                                    className="rounded border border-black px-5 py-2 text-sm font-medium hover:bg-black hover:text-white transition"
                                >
                                    Create Poll
                                </Link>

                                <div
                                    className="relative"
                                    onMouseEnter={handleMouseEnter}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    <span className="text-sm bg-black text-slate-100 px-3 py-2 rounded-sm cursor-pointer hover:opacity-90 transition">
                                        {userName?.slice(0, 1)}
                                    </span>

                                    {showDropdown && (
                                        <div className="absolute top-full right-0 mt-3 bg-white border
                                         border-zinc-300 shadow-lg rounded z-50 ">
                                            <button className="w-40 px-6 py-2 text-left cursor-pointer text-md">
                                                <Link to="/createpoll"
                                                className="w-full ">
                                                Create Poll
                                                </Link>
                                            </button>
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left text-md text-red-600 
                                                transition whitespace-nowrap cursor-pointer px-6 py-2 "
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => setAuthType("signin")}
                                    className="border border-black px-5 py-2 text-sm font-medium hover:bg-black hover:text-white transition"
                                >
                                    Sign In
                                </button>

                                <button
                                    onClick={() => setAuthType("signup")}
                                    className="bg-black text-white px-5 py-2 text-sm font-medium hover:opacity-90 transition"
                                >
                                    Sign Up
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {authType && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                    <div className="relative w-full max-w-md">
                        {authType === "signup" && <Signup onSuccess={handleAuthSuccess} />}
                        {authType === "signin" && <SignIn onSuccess={handleAuthSuccess} />}
                    </div>
                </div>
            )}
        </>
    );
};