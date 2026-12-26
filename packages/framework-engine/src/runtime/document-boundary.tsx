import type { ErrorProps } from '@k8ordo/router';
import { Component } from 'react';
import type { ComponentType, ReactNode } from 'react';

import { reloadDocument } from './reload';

type State = { readonly error: unknown; readonly failed: boolean };

/**
 * Around everything, the root layout and the providers the framework places
 * included: what an `error.tsx` stands inside of, and so cannot answer for.
 * Its screen replaces `<html>`. `reset` loads the document again, since what
 * failed holds the router itself.
 */
export class DocumentBoundary extends Component<
  { children: ReactNode; screen: ComponentType<ErrorProps> },
  State
> {
  override state: State = { error: undefined, failed: false };

  static getDerivedStateFromError(error: unknown): State {
    return { error, failed: true };
  }

  override render(): ReactNode {
    const { children, screen: Screen } = this.props;
    return this.state.failed ? (
      <Screen error={this.state.error} reset={reloadDocument} />
    ) : (
      children
    );
  }
}
