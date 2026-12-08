import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { DictionaryProvider } from "./context/DictionaryContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <DictionaryProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </DictionaryProvider>
    </ThemeProvider>
  </StrictMode>,
);
