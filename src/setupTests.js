import "@testing-library/jest-dom";

// Suppress expected test noise
const originalError = console.error;
console.error = (...args) => {
  const msg = args[0]?.toString() || "";
  if (
    msg.includes("Connection error:") ||
    msg.includes("Not implemented: window.alert")
  ) {
    return; // Silently ignore these expected test errors
  }
  originalError.call(console, ...args);
};
