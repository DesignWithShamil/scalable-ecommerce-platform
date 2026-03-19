import React, { useState } from "react";
import { passwordReset } from "../../services/api/authAPi";
import { useNavigate } from "react-router-dom";
import { Mail, Key, Lock, ArrowLeft, CheckCircle, Shield } from "lucide-react";

function ResetPassword() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    // Password confirmation check
    if (step === "newpassword" && newPassword !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      if (step === "email") {
        const res = await passwordReset({ step, email });
        setStep(res.data.step);
        setMessage(res.data.message);
      } else if (step === "otp") {
        const res = await passwordReset({ step, email, otp });
        setStep(res.data.step);
        setMessage(res.data.message);
      } else if (step === "newpassword") {
        const res = await passwordReset({
          step,
          email,
          new_password: newPassword,
        });
        setMessage(res.data.message);
        setStep("done");
        setTimeout(() => {
          navigate(-1);
        }, 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const getStepIcon = () => {
    switch (step) {
      case "email":
        return <Mail className="w-12 h-12 text-blue-500 mb-4" />;
      case "otp":
        return <Shield className="w-12 h-12 text-purple-500 mb-4" />;
      case "newpassword":
        return <Lock className="w-12 h-12 text-green-500 mb-4" />;
      default:
        return <CheckCircle className="w-12 h-12 text-green-500 mb-4" />;
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case "email":
        return "Forgot Password?";
      case "otp":
        return "Verify OTP";
      case "newpassword":
        return "Create New Password";
      case "done":
        return "Password Reset Successful!";
      default:
        return "Reset Password";
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case "email":
        return "Enter your email address and we'll send you a verification code.";
      case "otp":
        return "Enter the 6-digit code sent to your email.";
      case "newpassword":
        return "Create a strong password for your account.";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header with decorative gradient */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-center">
            <div className="flex justify-center">{getStepIcon()}</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {getStepTitle()}
            </h2>
            {step !== "done" && (
              <p className="text-blue-100 text-sm">{getStepDescription()}</p>
            )}
          </div>

          {/* Body */}
          <div className="p-6">
            {/* Messages */}
            {message && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  {message}
                </p>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Success State */}
            {step === "done" && (
              <div className="text-center py-6">
                <div className="mb-4">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                </div>
                <p className="text-gray-600 mb-2">
                  Your password has been successfully reset.
                </p>
                <p className="text-sm text-gray-500">
                  Redirecting you to login...
                </p>
              </div>
            )}

            {/* Forms */}
            {step !== "done" && (
              <form onSubmit={handleSubmit} className="space-y-5">
                {step === "email" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="Enter your email"
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>
                )}

                {step === "otp" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Verification Code
                    </label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        required
                        maxLength={6}
                        placeholder="Enter 6-digit code"
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition text-center text-lg tracking-widest"
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Didn't receive the code? Check your spam folder or{" "}
                      <button
                        type="button"
                        onClick={() => setStep("email")}
                        className="text-blue-600 hover:underline"
                      >
                        try again
                      </button>
                    </p>
                  </div>
                )}

                {step === "newpassword" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          placeholder="Enter new password"
                          className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                        />
                      </div>
                      <p className="mt-2 text-xs text-gray-500">
                        Password must be at least 8 characters long
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          placeholder="Confirm new password"
                          className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-all transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    step === "email"
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:ring-blue-500"
                      : step === "otp"
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:ring-purple-500"
                        : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 focus:ring-green-500"
                  } ${isLoading ? "opacity-75 cursor-not-allowed" : ""}`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    <>
                      {step === "email" && "Send Verification Code"}
                      {step === "otp" && "Verify Code"}
                      {step === "newpassword" && "Reset Password"}
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Remember your password?{" "}
                <button
                  onClick={() => navigate(-1)}
                  className="text-blue-600 hover:text-blue-700 font-medium hover:underline"
                >
                  Back
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
