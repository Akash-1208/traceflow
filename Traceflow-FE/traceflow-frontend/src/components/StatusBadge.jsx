function StatusBadge({ status }) {
  const config = {
    OK: {
      label: "OK",
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
      dot: "bg-emerald-400"
    },
    ERROR: {
      label: "ERROR",
      color: "text-red-400",
      bg: "bg-red-400/10",
      border: "border-red-400/20",
      dot: "bg-red-400"
    },
    UNSET: {
      label: "UNKNOWN",
      color: "text-slate-400",
      bg: "bg-slate-400/10",
      border: "border-slate-400/20",
      dot: "bg-slate-400"
    }
  }

  const { label, color, bg, border, dot } = config[status] ?? config.UNSET

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${bg} ${border} ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

export default StatusBadge