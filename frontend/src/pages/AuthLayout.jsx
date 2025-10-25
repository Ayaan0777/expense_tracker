import React from "react";
import { Link } from "react-router-dom";

export default function AuthLayout({ children, title, otherLink, otherText, buttonText }) {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="flex w-full max-w-4xl bg-white shadow-xl rounded-lg overflow-hidden">
        
        {/* Left Welcome Panel */}
        <div className="hidden md:flex flex-col items-center justify-center w-1/2 bg-black p-8 text-white text-center">
          {/* You can replace this SVG with your own logo */}
          <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
          </svg>
          <h1 className="text-3xl font-bold mb-2">Welcome to Expense Tracker</h1>
          <p className="text-gray-300">
            Gain clarity and confidence in your finances.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="w-full md:w-1/2 p-8 md:p-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
          <p className="text-gray-500 mb-6">Welcome back! Please enter your details.</p>
          
          {/* Form fields will be rendered here */}
          {children} 
          
          <p className="mt-6 text-sm text-center text-gray-600">
            {otherText}{" "}
            <Link to={otherLink} className="font-semibold text-gray-800 hover:underline">
              {buttonText}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}