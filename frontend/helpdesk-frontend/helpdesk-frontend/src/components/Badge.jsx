function slugify(text) {
  return text
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/\s+/g, '-');
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge-status-${slugify(status)}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge-priority badge-priority-${slugify(priority)}`}>{priority}</span>;
}
