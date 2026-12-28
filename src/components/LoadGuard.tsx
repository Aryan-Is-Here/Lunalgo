import { Component, type ReactNode } from 'react'

/** Catches a page that failed to load, usually a dropped connection or a new release. */
export class LoadGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section className="load-failed" role="alert">
        <h1>This page didn’t load</h1>
        <p>Check your connection, then reload to try again.</p>
        <button type="button" className="ctl ctl-play" onClick={() => window.location.reload()}>Reload</button>
      </section>
    )
  }
}
