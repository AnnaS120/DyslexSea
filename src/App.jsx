import { Routes, Route } from "react-router-dom";
import * as Pages from "./pages";
import { Header, AuthHeader } from "./components";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route element={<AuthHeader />}>
        <Route path="/login" element={<Pages.LoginPage />} />
        <Route path="/register" element={<Pages.RegistrationPage />} />
        <Route path="/register/success" element={<Pages.SuccessfulRegistrationPage />} />
      </Route>

      <Route path="/" element={<Header />}>
        <Route index element={<Pages.HomePage />} />
        <Route
          path="editing-window/:id"
          element={<Pages.EditingWindowPage />}
        />
        <Route path="dictionary" element={<Pages.DictionaryPage />} />
        <Route path="support" element={<Pages.SupportPage />} />
        <Route path="*" element={<Pages.NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
