export default function Field({ label, error, children, htmlFor }) {
  return (
    <div className="field">
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
