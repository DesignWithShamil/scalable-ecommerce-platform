import React from "react";

const AlertModal = ({ show, message, onClose, success }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-[350px] rounded-lg shadow-lg p-6 text-center">
        <h3
          className={`text-lg font-semibold mb-4 ${
            success ? "text-green-600" : "text-red-600"
          }`}
        >
          {success ? "Success" : "Error"}
        </h3>

        <p className="text-gray-700 mb-6">{message}</p>

        <button
          onClick={onClose}
          className={`px-4 py-2 rounded text-white ${
            success
              ? "bg-green-500 hover:bg-green-600"
              : "bg-red-500 hover:bg-red-600"
          }`}
        >
          OK
        </button>
      </div>
    </div>
  );
};

export default AlertModal;
