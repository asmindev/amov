import { Component, Suspense, type ErrorInfo, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Icon } from "./icon"

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
            <Icon name="error" size={26} />
          </div>
          <h2 className="text-lg font-semibold text-white">
            Something went wrong
          </h2>
          <p className="max-w-md text-sm text-zinc-400">
            {this.state.error?.message || "An unexpected error occurred."}
          </p>
          <Button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-2 h-9 rounded-lg bg-foreground px-4 text-sm font-medium text-background hover:bg-foreground/90"
          >
            <Icon name="refresh" size={18} />
            Try Again
          </Button>
        </div>
      )
    }
    return this.props.children
  }
}

export function AsyncBoundary({
  children,
  fallback,
}: {
  children: ReactNode
  fallback?: ReactNode
}) {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          fallback ?? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#e50914]" />
            </div>
          )
        }
      >
        {children}
      </Suspense>
    </ErrorBoundary>
  )
}
