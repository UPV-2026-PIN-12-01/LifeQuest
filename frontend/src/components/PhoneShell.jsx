import '../styles/phone-shell.css'

export default function PhoneShell({ children }) {
  return (
    <div className="phone-stage">
      <div className="phone-shell">
        <div className="phone-shell-inner">{children}</div>
      </div>
    </div>
  )
}
