import React, { Suspense } from "react";
import LoadingSpinner from "./LoadingSpinner";

export default class RemoteBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <section className="page" role="alert">
          <h1>Раздел временно недоступен</h1>
          <button className="btn btn--primary" onClick={() => window.location.reload()}>
            Перезагрузить страницу
          </button>
        </section>
      );
    }
    return <Suspense fallback={<LoadingSpinner />}>{this.props.children}</Suspense>;
  }
}
