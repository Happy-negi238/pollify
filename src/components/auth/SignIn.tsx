import { GoogleLogin } from "@react-oauth/google";
import { useState } from "react"

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:8080";
interface SignInProps {
    onSuccess?: () => void;
}

export default function SignIn({ onSuccess }: SignInProps) {

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

    const Login = () => {
        return (
            <GoogleLogin
                onSuccess={async (credentialResponse) => {
                    try {
                        setLoading(true);
                        const response = await fetch(`${BASE_URL}api/auth/google`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ credential: credentialResponse.credential }),
                        });
                        const result = await response.json();
                        if (result.success) {
                            setMessage({ type: "success", text: "Signed in successfully!" });
                            localStorage.setItem("token", result.token);
                            localStorage.setItem("user", JSON.stringify(result.user));
                            setTimeout(() => {
                                if (onSuccess) {
                                    onSuccess();
                                } else {
                                    window.location.reload();
                                }
                            }, 1500);
                        } else {
                            setMessage({ type: "error", text: result.message || "Google signin failed" });
                        }
                    } catch (error) {
                        setMessage({ type: "error", text: "An error occurred during Google signin" });
                    } finally {
                        setLoading(false);
                    }
                }}
            />
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-md bg-white border border-zinc-300 shadow-sm p-8">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-black">
                        Sign In with Google
                    </h1>
                    <p className="text-zinc-600 mt-2">
                        Sign In and manage live polls.
                    </p>
                </div>

                <div className="mt-6 border-t border-zinc-300 pt-6">
                   {loading ? "Loading.." : <Login />}
                </div>

                {message && (
                    <div className={`mt-4 p-3 text-sm ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
                        {message.text}
                    </div>
                )}

            </div>
        </div>
    );
}