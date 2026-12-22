export default function Login({ onPick }) {
  return (
    <div className="login-screen">
      <h1>miaxexe 💗</h1>
      <p>Who's this?</p>
      <div className="name-pick">
        <button className="btn" onClick={() => onPick('Quan')}>Quan</button>
        <button className="btn btn-secondary" onClick={() => onPick('Mia')}>Mia</button>
      </div>
    </div>
  )
}
