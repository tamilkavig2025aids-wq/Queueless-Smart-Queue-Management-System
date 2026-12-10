
function StatCard({ title, value, change, positive, description, icon: Icon, iconClass }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${iconClass}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="stat-value">{value}</div>

      <div className="stat-bottom">
        <span className={`stat-change ${positive ? "change-up" : "change-down"}`}>
          {positive ? "↗" : "↘"} {change}
        </span>
        <span>{description}</span>
      </div>
    </div>
  );
}

export default StatCard;
