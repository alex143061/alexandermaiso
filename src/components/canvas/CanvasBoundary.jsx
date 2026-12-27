import { Component } from "react";

// Some browsers cannot show 3D. Then only the 3D is left out, and the rest of the page still works.
class CanvasBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default CanvasBoundary;
