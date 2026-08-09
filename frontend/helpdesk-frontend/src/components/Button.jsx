export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  ...rest
}) {
  const classes = ['btn', `btn-${variant}`, fullWidth ? 'btn-block' : ''].filter(Boolean).join(' ');
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} className={classes} {...rest}>
      {loading ? 'Yükleniyor…' : children}
    </button>
  );
}
