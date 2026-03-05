import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ ...props }, ref) => {
    return (
      <input
        ref={ref}
        className="border rounded px-3 py-2 w-full focus:outline-none focus:ring"
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ ...props }, ref) => {
    return (
      <button
        ref={ref}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
