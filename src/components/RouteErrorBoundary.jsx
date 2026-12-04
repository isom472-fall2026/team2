import { Component } from 'react'
import { Link } from 'react-router-dom'

export default class RouteErrorBoundary extends Component {
  state = { failed: false, path: this.props.path }

  static getDerivedStateFromProps({ path }, state) {
    return path === state.path ? null : { failed: false, path }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <section className="portal-page" aria-labelledby="route-error-heading">
        <div className="portal-card" role="alert">
          <h1 id="route-error-heading">This page couldn’t load</h1>
          <p>Reload the page to try again.</p>
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>Reload page</button>
          <Link className="btn btn--secondary" to="/">Go to home page</Link>
        </div>
      </section>
    )
  }
}
