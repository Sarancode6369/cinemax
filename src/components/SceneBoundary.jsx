import { Component } from 'react'

// If WebGL is unavailable, show the flat poster instead of a blank hero.
export default class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
