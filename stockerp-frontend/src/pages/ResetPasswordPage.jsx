import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, FormField } from "../components/ui.jsx";
import { authService } from "../services/authservice.js";
import { AuthFrame } from "./PublicPages.jsx";

export default function ResetPasswordPage() {
  const [query] = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    try {
      await authService.resetPassword(query.get("token"), password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthFrame>
      <div className="auth-card">
        <h1>{done ? "Password updated" : "Choose a new password"}</h1>
        {!done && (
          <form className="auth-form" onSubmit={submit} noValidate>
            <FormField field={{ name: "password", label: "New password", type: "password" }} value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} />
            {error && <div className="form-alert" role="alert">{error}</div>}
            <Button type="submit" className="button-full">Save password</Button>
          </form>
        )}
        <Link to="/login">Back to sign in</Link>
      </div>
    </AuthFrame>
  );
}
