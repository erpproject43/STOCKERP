import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Boxes, Check,
  ChevronDown, CircleHelp, Eye, EyeOff, Globe2, LockKeyhole, Menu,
  PackageCheck, ShieldCheck, ShoppingCart, Truck, X,
} from "lucide-react";
import { Button, FormField } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { authService } from "../services/authservice.js";

function Logo({ light = false }) {
  return <Link to="/" className={`public-logo ${light ? "public-logo-light" : ""}`}><span className="brand-mark">S</span><strong>STOCKERP</strong></Link>;
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openQuestion, setOpenQuestion] = useState(0);
  const questions = [
    ["Can I manage more than one warehouse?", "Yes. STOCKERP keeps products, transfers and stock levels connected across all of your locations."],
    ["Does STOCKERP support Tunisian dinar?", "Yes. TND is used throughout the workspace for prices, invoices, payments and reports."],
    ["Can I invite my team?", "Invite team members and assign role permissions and warehouse access from the administration area."],
  ];
  return (
    <div className="public-site">
      <header className="public-header"><div className="public-header-inner"><Logo /><button className="public-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button><nav className={menuOpen ? "public-nav public-nav-open" : "public-nav"}><a href="#modules">Platform</a><a href="#how-it-works">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><Link to="/login" className="public-login-link">Log in</Link><Link to="/create-account" className="button button-primary button-sm">Get started <ArrowRight size={14} /></Link></nav></div></header>
      <main>
        <section className="public-hero">
          <div className="public-hero-copy"><span className="hero-badge"><span />Built for ambitious Tunisian businesses</span><h1>Manage your entire business <em>from one place.</em></h1><p>Connect inventory, purchasing, sales and finance in one calm, clear workspace. Less spreadsheet chasing. More control over every order.</p><div className="hero-actions"><Link to="/create-account" className="button button-primary button-lg">Start your free workspace <ArrowRight size={17} /></Link><a className="button button-secondary button-lg" href="#modules">Explore the platform</a></div><div className="hero-proof"><span className="proof-avatars"><i>MB</i><i>AT</i><i>KG</i></span><span><strong>Made for teams that keep business moving</strong><small>Inventory · sales · purchasing · finance</small></span></div></div>
          <div className="hero-visual"><div className="hero-grid-pattern" /><div className="hero-dashboard-card"><div className="hero-card-top"><span><i /> Operations overview</span><span>December 2026</span></div><div className="hero-kpi-grid"><div><small>Monthly sales</small><strong>148,520 <i>TND</i></strong><em>↑ 12.8% from last month</em></div><div><small>Stock value</small><strong>426,840 <i>TND</i></strong><em>All warehouses</em></div></div><div className="hero-chart"><div className="hero-chart-label"><strong>Sales & purchases</strong><span>Last 6 months</span></div><div className="hero-chart-bars">{[48, 65, 53, 78, 70, 92, 63, 84, 74, 100, 79, 91].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><div className="hero-months"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div></div><div className="hero-alert"><span><PackageCheck size={18} /></span><div><strong>Goods received</strong><small>PO-2026-312 · 200 units added</small></div><BadgeCheck size={17} /></div></div><div className="hero-float-card"><span className="hero-float-icon"><ShoppingCart size={17} /></span><div><small>New customer order</small><strong>CMD-2026-841</strong></div><span className="status-badge status-success">Reserved</span></div><div className="hero-side-note"><span className="side-note-dot" /><strong>One connected system</strong><small>Every team, in sync.</small></div></div>
        </section>
        <section className="trust-row"><span>Built for day-to-day operations</span><div><i><Boxes size={16} />Inventory</i><i><ShoppingCart size={16} />Purchasing</i><i><Truck size={16} />Sales & delivery</i><i><BarChart3 size={16} />Finance & insights</i></div></section>
        <section className="public-section modules-section" id="modules"><div className="section-heading"><span className="eyebrow">ONE CONNECTED PLATFORM</span><h2>Every moving part, <em>working together.</em></h2><p>STOCKERP turns daily transactions into a clear operational picture, from the first supplier order to the final customer payment.</p></div><div className="module-feature-grid"><article className="module-feature module-feature-blue"><span><Boxes size={21} /></span><h3>Inventory that stays accurate</h3><p>Track quantities across locations, spot low stock early and keep every movement traceable.</p><Link to="/create-account">Explore inventory <ArrowRight size={15} /></Link><div className="feature-mini-table"><span>SKU <b>On hand</b><b>Status</b></span><span>ELC-1042 <b>184</b><i>In stock</i></span><span>SAF-8820 <b>18</b><i className="mini-low">Low stock</i></span></div></article><article className="module-feature module-feature-teal"><span><ShoppingCart size={21} /></span><h3>Purchases without the gaps</h3><p>Follow purchase orders through receipt, stock increase and supplier payment.</p><Link to="/create-account">Explore purchasing <ArrowRight size={15} /></Link><div className="feature-flow"><i>Supplier</i><b>→</b><i>Purchase order</i><b>→</b><i>Goods receipt</i></div></article><article className="module-feature module-feature-amber"><span><BarChart3 size={21} /></span><h3>Sales and finances in sync</h3><p>Move quotations into orders and deliveries, then keep invoices and balances up to date.</p><Link to="/create-account">Explore sales & finance <ArrowRight size={15} /></Link><div className="feature-progress"><span><i style={{ width: "72%" }} /></span><small>Receivables collected <b>72%</b></small></div></article></div></section>
        <section className="public-section workflow-section" id="how-it-works"><div className="section-heading"><span className="eyebrow">SIMPLE BY DESIGN</span><h2>Up and running in <em>three clear steps.</em></h2><p>Start with the basics and let each connected workflow build naturally.</p></div><div className="steps-grid"><article><span>01</span><h3>Set up your workspace</h3><p>Add your company details, first warehouse and operating preferences.</p></article><article><span>02</span><h3>Bring your team in</h3><p>Set roles and warehouse access so everyone sees what they need.</p></article><article><span>03</span><h3>Run your operations</h3><p>Connect purchases, inventory, customer orders and payments.</p></article></div></section>
        <section className="public-section pricing-section" id="pricing"><div className="section-heading"><span className="eyebrow">STRAIGHTFORWARD PRICING</span><h2>A plan for every <em>next step.</em></h2><p>Clear pricing in TND. Choose a plan that fits the way your business works today.</p></div><div className="pricing-grid"><PricingCard name="Starter" price="39" features={["Products and categories", "1 warehouse", "Sales and purchase tracking"]} /><PricingCard name="Business" price="119" featured features={["Everything in Starter", "Unlimited warehouses", "Roles, reports and payments"]} /><PricingCard name="Enterprise" price="Custom" features={["Everything in Business", "Advanced controls", "Guided onboarding"]} /></div></section>
        <section className="public-section faq-section" id="faq"><div className="faq-intro"><span className="eyebrow">GOOD QUESTIONS</span><h2>Clarity before you start.</h2><p>Have another question? Our team can help you choose the right setup.</p><Link className="inline-link" to="/create-account">Talk to our team <ArrowUpRight size={15} /></Link></div><div className="faq-list">{questions.map(([question, answer], index) => <article className={`faq-item ${openQuestion === index ? "faq-item-open" : ""}`} key={question}><button onClick={() => setOpenQuestion(openQuestion === index ? -1 : index)}><strong>{question}</strong><ChevronDown size={18} /></button>{openQuestion === index && <p>{answer}</p>}</article>)}</div></section>
        <section className="public-cta"><div><span className="eyebrow">YOUR NEXT STEP</span><h2>Bring your business into focus.</h2><p>Start your free workspace and make the next order easier to manage.</p></div><Link className="button button-white button-lg" to="/create-account">Create your workspace <ArrowRight size={16} /></Link></section>
      </main>
      <footer className="public-footer"><Logo /><span>© 2026 STOCKERP · Your business. One connected system.</span><div><Link to="/login">Log in</Link><Link to="/create-account">Create account</Link></div></footer>
    </div>
  );
}

function PricingCard({ name, price, features, featured }) {
  return <article className={`pricing-card ${featured ? "pricing-featured" : ""}`}>{featured && <span className="pricing-popular">MOST POPULAR</span>}<h3>{name}</h3><p>{name === "Enterprise" ? "For complex operations and growing teams." : `A dependable foundation for ${name.toLowerCase()} teams.`}</p><strong className="pricing-amount">{price !== "Custom" && <small>TND</small>}{price}<small>{price === "Custom" ? "" : " / month"}</small></strong><ul>{features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul><Link to="/plans" className={featured ? "button button-primary" : "button button-secondary"}>Choose {name} <ArrowRight size={14} /></Link></article>;
}

export function AuthFrame({ children, title, subtitle, aside = true }) {
  return (
    <div className={`auth-page ${aside ? "" : "auth-page-centered"}`}>
      <div className="auth-main"><header className="auth-header"><Logo /><Link to="/">Back to website <ArrowUpRight size={14} /></Link></header><main className="auth-content">{children}</main><footer className="auth-footer"><span>© 2026 STOCKERP</span><span>Secure business workspace</span></footer></div>
      {aside && <aside className="auth-aside"><div className="auth-aside-pattern" /><div className="auth-aside-content"><span className="auth-aside-icon"><ShieldCheck size={21} /></span><span className="eyebrow">YOUR BUSINESS. ONE CONNECTED SYSTEM.</span><h2>{title || "A clearer way to run your business."}</h2><p>{subtitle || "Bring inventory, purchasing, sales and finance into one workspace built for the way Tunisian businesses operate."}</p><div className="auth-aside-list"><span><Check size={15} />Clear stock visibility</span><span><Check size={15} />Connected workflows</span><span><Check size={15} />TND-ready reporting</span></div></div><div className="auth-aside-foot">Designed for the teams who keep business moving.</div></aside>}
    </div>
  );
}

function AuthForm({ page }) {
  const { signIn } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState(() => {
    let registration = {};
    try {
      registration = JSON.parse(sessionStorage.getItem("stockerp.registration") || "{}");
    } catch (error) {
      console.error("Unable to read saved registration details.", error);
    }
    return { email: registration.email || "", password: "", passwordConfirm: "", name: registration.name || "", company: registration.company || "", phone: registration.phone || "", code: "", agree: false, address: "", warehouse: "" };
  });
  const [error, setError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setError("");
  };
  const submit = async (event) => {
    event.preventDefault();
    if (page.key === "login") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.password.length < 8) {
        setError("Enter a valid work email and a password of at least 8 characters.");
        return;
      }
      try {
        await signIn(values.email, values.password);
        navigate(location.state?.from?.pathname || "/app/dashboard", { replace: true });
      } catch (err) {
        setError(err.message);
      }
      return;
    }
    if (page.key === "forgotPassword") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        setError("Enter a valid work email address.");
        return;
      }
      try {
        await authService.requestPasswordReset(values.email);
        setSubmitted(true);
      } catch (err) {
        setError(err.message);
      }
      return;
    }
    if (page.key === "createAccount") {
      if (!values.name.trim() || !values.company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.password.length < 8) {
        setError("Complete all fields and use a valid email and an 8-character password.");
        return;
      }
      if (values.password !== values.passwordConfirm) {
        setError("The password confirmation does not match.");
        return;
      }
      if (!values.agree) {
        setError("Please agree to the terms before continuing.");
        return;
      }
      sessionStorage.setItem("stockerp.registration", JSON.stringify({ name: values.name, company: values.company, email: values.email, phone: values.phone }));
      navigate("/verify-email");
      return;
    }
    if (page.key === "emailVerification") {
      if (!/^\d{6}$/.test(values.code)) {
        setError("Enter the 6-digit verification code.");
        return;
      }
      navigate("/registration-success");
      return;
    }
    if (page.key === "companySetup") {
      if (!values.company.trim() || !values.warehouse.trim() || !values.address.trim()) {
        setError("Enter your company name, first warehouse and address to continue.");
        return;
      }
      sessionStorage.setItem("stockerp.company", JSON.stringify({ company: values.company, address: values.address, warehouse: values.warehouse, phone: values.phone }));
      navigate("/plans");
      return;
    }
    if (page.key === "subscriptionCheckout") {
      if (!values.company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || !values.address.trim()) {
        setError("Enter a company name, valid billing email and billing address.");
        return;
      }
      notify("Checkout prototype complete. Connect a payment provider before collecting payments.", "info");
      navigate("/login");
      return;
    }
    setSubmitted(true);
  };

  if (page.key === "registrationSuccess") {
    return <AuthFrame title="Your workspace is taking shape." subtitle="The first step is complete. Add your company details and set up your first warehouse."><div className="auth-success"><span className="success-emblem"><Check size={26} /></span><span className="eyebrow">ACCOUNT CREATED</span><h1>Welcome to STOCKERP!</h1><p>Your account is ready. Let's configure your workspace so your team can get started.</p><Link className="button button-primary button-lg" to="/company-setup">Configure company workspace <ArrowRight size={16} /></Link><Link to="/login" className="auth-text-link">Come back later? Sign in</Link></div></AuthFrame>;
  }
  if (page.key === "subscriptionSelection") return <PlanSelection />;

  const title = page.title;
  const heading = page.key === "login" ? "Sign in to your workspace" : page.key === "createAccount" ? "Create your account" : page.key === "forgotPassword" ? submitted ? "Check your inbox" : "Reset your password" : page.key === "emailVerification" ? "Verify your business email" : page.key === "companySetup" ? "Configure your workspace" : "Complete your subscription";
  const subtitle = page.key === "login" ? "Welcome back. Enter your details to continue." : page.key === "createAccount" ? "Set up your STOCKERP workspace in a few simple steps." : page.key === "forgotPassword" ? submitted ? `If an account exists for ${values.email}, a reset link is on its way.` : "We'll email you a secure link to reset your password." : page.key === "emailVerification" ? "Enter the 6-digit code we sent to your business email." : page.key === "companySetup" ? "Tell us a little about your company and first warehouse." : "Review your company details and choose a payment method.";
  if (page.key === "forgotPassword" && submitted) return <AuthFrame><div className="auth-card"><span className="auth-icon-circle"><MailIcon /></span><span className="eyebrow">PASSWORD RESET</span><h1>{heading}</h1><p>{subtitle}</p><Link to="/login" className="button button-primary button-full">Return to sign in</Link><button className="auth-text-link button-link" onClick={() => setSubmitted(false)}>Try another email</button></div></AuthFrame>;

  return <AuthFrame title={title === "Sign in to your workspace" ? undefined : title}>
    <div className="auth-card">
      <span className="eyebrow">{page.key === "login" ? "WELCOME BACK" : "GET STARTED"}</span><h1>{heading}</h1><p>{subtitle}</p>
      {page.key === "createAccount" && <div className="step-indicator"><i className="step-active">1</i><span /><i>2</i><span /><i>3</i><small>Account</small><small>Verify</small><small>Workspace</small></div>}
      {page.key === "emailVerification" && <div className="verification-target"><MailIcon /><span>Code sent to your company email</span></div>}
      <form className="auth-form" onSubmit={submit} noValidate>
        {page.key === "createAccount" && <><FormField field={{ name: "name", label: "Your full name", placeholder: "e.g. Mehdi Ben Ali" }} value={values.name} onChange={update} /><FormField field={{ name: "company", label: "Company name", placeholder: "e.g. Carthage Distribution SARL" }} value={values.company} onChange={update} /></>}
        {(page.key === "login" || page.key === "createAccount" || page.key === "forgotPassword") && <FormField field={{ name: "email", label: "Work email", type: "email", placeholder: "you@company.tn" }} value={values.email} onChange={update} />}
        {page.key === "createAccount" && <FormField field={{ name: "phone", label: "Phone number", type: "tel", placeholder: "+216 71 000 000" }} value={values.phone} onChange={update} />}
        {page.key === "login" && <label className="form-field"><span>Password</span><div className="password-field"><input name="password" type={passwordVisible ? "text" : "password"} placeholder="Enter your password" value={values.password} onChange={update} /><button type="button" className="icon-button" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible(!passwordVisible)}>{passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>}
        {page.key === "createAccount" && <><FormField field={{ name: "password", label: "Create a password", type: "password", placeholder: "At least 8 characters" }} value={values.password} onChange={update} /><FormField field={{ name: "passwordConfirm", label: "Confirm password", type: "password", placeholder: "Re-enter your password" }} value={values.passwordConfirm} onChange={update} /></>}
        {page.key === "emailVerification" && <FormField field={{ name: "code", label: "Verification code", placeholder: "000000" }} value={values.code} onChange={update} />}
        {page.key === "companySetup" && <><FormField field={{ name: "company", label: "Company name", placeholder: "Carthage Distribution SARL" }} value={values.company} onChange={update} /><FormField field={{ name: "taxId", label: "Tax registration number", placeholder: "1482910/A/M/000" }} value={values.taxId} onChange={update} /><FormField field={{ name: "address", label: "Business address", placeholder: "Zone Industrielle Charguia I, Tunis" }} value={values.address} onChange={update} /><FormField field={{ name: "phone", label: "Business phone", type: "tel", placeholder: "+216 71 245 890" }} value={values.phone} onChange={update} /><FormField field={{ name: "warehouse", label: "First warehouse", placeholder: "Tunis Central Depot" }} value={values.warehouse} onChange={update} /><FormField field={{ name: "currency", label: "Operating currency", type: "select", options: ["TND - Tunisian Dinar"] }} value={values.currency} onChange={update} /></>}
        {page.key === "subscriptionCheckout" && <CheckoutForm values={values} onChange={update} />}
        {page.key === "createAccount" && <label className="checkbox-field"><input type="checkbox" name="agree" checked={values.agree} onChange={update} /><span>I agree to the <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</span></label>}
        {error && <div className="form-alert" role="alert">{error}</div>}
        <Button type="submit" className="button-full">{page.key === "login" ? <><LockKeyhole size={16} />Sign in to workspace</> : page.key === "createAccount" ? <>Create account <ArrowRight size={16} /></> : page.key === "forgotPassword" ? <>Send reset link <ArrowRight size={16} /></> : page.key === "emailVerification" ? <>Verify email <ArrowRight size={16} /></> : page.key === "companySetup" ? <>Continue to plans <ArrowRight size={16} /></> : <>Confirm subscription <ArrowRight size={16} /></>}</Button>
      </form>
      {page.key === "login" && <div className="auth-between"><Link to="/forgot-password">Forgot password?</Link></div>}
      {page.key === "emailVerification" && <button className="auth-text-link button-link" onClick={() => notify("A new verification code has been sent.", "info")}>Didn't receive a code? Resend</button>}
      {page.key === "login" && <div className="auth-switch">Access is by invitation only.</div>}
      {page.key === "createAccount" && <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>}
      {page.key === "forgotPassword" && <div className="auth-switch"><Link to="/login">Back to sign in</Link></div>}
    </div>
  </AuthFrame>;
}

function CheckoutForm({ values, onChange }) {
  const [method, setMethod] = useState(values.paymentMethod || "card");
  const [query] = useSearchParams();
  const plan = query.get("plan") || "business";
  const annual = query.get("billing") === "yearly";
  const planName = plan.charAt(0).toUpperCase() + plan.slice(1);
  const price = plan === "starter" ? (annual ? 31 : 39) : plan === "enterprise" ? null : (annual ? 95 : 119);
  return (
    <div className="checkout-preview">
      <span className="eyebrow">COMPANY BILLING INFORMATION</span>
      <FormField field={{ name: "company", label: "Company name" }} value={values.company} onChange={onChange} />
      <FormField field={{ name: "email", label: "Billing email", type: "email" }} value={values.email} onChange={onChange} />
      <FormField field={{ name: "address", label: "Billing address" }} value={values.address} onChange={onChange} />
      <span className="eyebrow checkout-subheading">PAYMENT METHOD (UI PROTOTYPE)</span>
      <div className="payment-methods">{[["card", "Bank card"], ["edinar", "e-Dinar"], ["transfer", "Bank transfer"]].map(([value, label]) => <button type="button" key={value} className={method === value ? "payment-method-selected" : ""} onClick={() => { setMethod(value); onChange({ target: { name: "paymentMethod", value } }); }}>{label}</button>)}</div>
      <div className="checkout-plan-summary"><span><small>SELECTED PLAN</small><strong>{planName} · {annual ? "Yearly" : "Monthly"}</strong></span><strong>{price ? `${price} TND / month` : "Contact us"}</strong></div>
      <div className="payment-prototype-note"><CircleHelp size={15} />No payment is collected in this frontend prototype.</div>
    </div>
  );
}

function MailIcon() {
  return <Globe2 size={18} />;
}

function PlanSelection() {
  const [annual, setAnnual] = useState(false);
  const options = [
    { name: "Starter", price: annual ? "31" : "39", description: "For small teams organizing their operations.", features: ["Products and categories", "1 warehouse", "Sales and purchase tracking"] },
    { name: "Business", price: annual ? "95" : "119", description: "For growing businesses that need connected workflows.", features: ["Unlimited warehouses", "Roles and access controls", "Reports and payment tracking"], featured: true },
    { name: "Enterprise", price: "Custom", description: "For complex and multi-team operations.", features: ["Advanced controls", "Guided onboarding", "Dedicated support"] },
  ];
  return <AuthFrame title="Choose the way you work." subtitle="Pick a plan that fits your day-to-day needs. You can update it as your business grows."><div className="plans-page"><div className="plans-heading"><span className="eyebrow">YOUR STOCKERP WORKSPACE</span><h1>Choose your subscription plan</h1><p>Transparent pricing in Tunisian dinar.</p><button className={`billing-toggle ${annual ? "billing-toggle-on" : ""}`} onClick={() => setAnnual(!annual)}><span>Monthly</span><i /><span>Yearly <b>Save 20%</b></span></button></div><div className="plans-grid">{options.map((plan) => <article className={`plan-card ${plan.featured ? "plan-card-featured" : ""}`} key={plan.name}>{plan.featured && <span className="pricing-popular">RECOMMENDED</span>}<h2>{plan.name}</h2><p>{plan.description}</p><strong>{plan.price === "Custom" ? plan.price : <>{plan.price} <small>TND / month</small></>}</strong><ul>{plan.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}</ul><Link className={plan.featured ? "button button-primary button-full" : "button button-secondary button-full"} to={`/checkout?plan=${plan.name.toLowerCase()}&billing=${annual ? "yearly" : "monthly"}`}>Choose {plan.name} <ArrowRight size={14} /></Link></article>)}</div><div className="auth-switch"><Link to="/company-setup">Back to company setup</Link></div></div></AuthFrame>;
}

export default function PublicPages({ page }) {
  if (page.key === "landing") return <LandingPage />;
  return <AuthForm page={page} />;
}
