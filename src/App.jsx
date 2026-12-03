import { Routes, Route, Navigate } from "react-router-dom";
import * as Pages from "./pages";
import { Header, AuthHeader } from "./components";
import "./App.css";

function HomeRoute() {
  if (!localStorage.getItem("user_id")) {
    return <Navigate to="/login" replace />;
  }

  return <Pages.HomePage />;
}

function App() {
  return (
    <Routes>
      <Route element={<AuthHeader />}>
        <Route path="/login" element={<Pages.LoginPage />} />
        <Route path="/register" element={<Pages.RegistrationPage />} />
        <Route path="/register/success" element={<Pages.SuccessfulRegistrationPage />} />
      </Route>

      <Route path="/" element={<Header />}>
        <Route index element={<HomeRoute />} />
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
