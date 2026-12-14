import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, FormField } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { authService } from "../services/authservice.js";
import { AuthFrame } from "./PublicPages.jsx";

const EMPTY = { name: "", phone: "", password: "", passwordConfirm: "", company: "", taxId: "", address: "", companyPhone: "" };

export default function AcceptInvitationPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { acceptInvitation } = useAuth();
  const [invitation, setInvitation] = useState(null);
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    authService.checkInvitation(token).then(setInvitation).catch((err) => setError(err.message));
  }, [token]);

  const update = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setError("");
  };
  const field = (name, label, type = "text") => (
    <FormField field={{ name, label, type }} value={values[name]} onChange={update} />
  );

  const submit = async (event) => {
    event.preventDefault();
    if (!values.name.trim() || values.password.length < 8) return setError("Enter your name and a password of at least 8 characters.");
    if (values.password !== values.passwordConfirm) return setError("The password confirmation does not match.");
    if (invitation.needsCompany && !values.company.trim()) return setError("Enter your company name.");
    setBusy(true);
    try {
      await acceptInvitation(token, {
        name: values.name,
        phone: values.phone,
        password: values.password,
        ...(invitation.needsCompany && {
          company: { name: values.company, taxId: values.taxId, address: values.address, phone: values.companyPhone },
        }),
      });
      navigate("/app/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthFrame>
      <div className="auth-card">
        <span className="eyebrow">INVITATION</span>
        <h1>Create your account</h1>
        {!invitation ? (
          <>
            {error ? <div className="form-alert" role="alert">{error}</div> : <p>Checking your invitation…</p>}
            <Link to="/login">Back to sign in</Link>
          </>
        ) : (
          <>
            <p>{invitation.email} · {{ Warehouse: "Warehouse Staff", Sales: "Sales Agent", Purchase: "Purchase Agent" }[invitation.role] ?? invitation.role}</p>
            <form className="auth-form" onSubmit={submit} noValidate>
              {field("name", "Your full name")}
              {field("phone", "Phone number", "tel")}
              {field("password", "Password", "password")}
              {field("passwordConfirm", "Confirm password", "password")}
              {invitation.needsCompany && (
                <>
                  {field("company", "Company name")}
                  {field("taxId", "Tax registration number")}
                  {field("address", "Business address")}
                  {field("companyPhone", "Business phone", "tel")}
                </>
              )}
              {error && <div className="form-alert" role="alert">{error}</div>}
              <Button type="submit" className="button-full" disabled={busy}>Create account</Button>
            </form>
          </>
        )}
      </div>
    </AuthFrame>
  );
}
