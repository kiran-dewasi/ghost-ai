import { SignIn } from "@clerk/nextjs";
import { Bot, Share2, FileText } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen font-sans">
      {/* Left side */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-surface p-10 border-r border-border-default">
        {/* Top Logo */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-accent-primary flex items-center justify-center" />
          <span className="font-bold text-text-primary text-xl tracking-tight">Ghost AI</span>
        </div>

        {/* Center Content */}
        <div className="max-w-md my-auto">
          <h1 className="text-4xl font-bold text-text-primary tracking-tight mb-4">
            Design systems at the speed of thought.
          </h1>
          <p className="text-text-secondary text-lg mb-12 leading-relaxed">
            Describe your architecture in plain English. Ghost AI maps it to a shared canvas your whole team can refine in real time.
          </p>

          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="mt-1 bg-bg-subtle p-2 rounded border border-border-default h-fit">
                <Bot className="w-5 h-5 text-accent-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-1">AI Architecture Generation</h3>
                <p className="text-text-secondary text-sm">
                  Describe your system, AI maps it to nodes and edges on a live canvas.
                </p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="mt-1 bg-bg-subtle p-2 rounded border border-border-default h-fit">
                <Share2 className="w-5 h-5 text-accent-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Real-time Collaboration</h3>
                <p className="text-text-secondary text-sm">
                  Live cursors, presence indicators, and shared node editing across your team.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="mt-1 bg-bg-subtle p-2 rounded border border-border-default h-fit">
                <FileText className="w-5 h-5 text-accent-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-text-primary mb-1">Instant Spec Generation</h3>
                <p className="text-text-secondary text-sm">
                  Export a complete Markdown technical spec directly from the canvas graph.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-text-faint text-sm">
          &copy; 2026 Ghost AI. All rights reserved.
        </div>
      </div>

      {/* Right side */}
      <div className="flex flex-1 items-center justify-center bg-background p-4">
        <SignIn 
          appearance={{
            variables: {
              colorPrimary: 'var(--accent-primary)',
              colorBackground: 'var(--bg-surface)',
              colorDanger: 'var(--state-error)',
              colorSuccess: 'var(--state-success)',
              colorWarning: 'var(--state-warning)',
              fontFamily: 'var(--font-geist-sans)',
              borderRadius: '0.625rem'
            },
            elements: {
              card: "bg-surface border border-border-default shadow-none",
              headerTitle: "text-text-primary font-bold font-sans",
              headerSubtitle: "text-text-secondary font-sans",
              socialButtonsBlockButton: "border-border-default hover:bg-bg-subtle font-sans",
              socialButtonsBlockButtonText: "text-text-primary font-medium font-sans",
              dividerLine: "bg-border-subtle",
              dividerText: "text-text-muted font-sans",
              formFieldLabel: "text-text-secondary font-medium font-sans",
              formFieldInput: "bg-bg-elevated border-border-default text-text-primary font-sans focus:border-accent-primary focus:ring-accent-primary/20",
              footerActionText: "text-text-secondary font-sans",
              footerActionLink: "text-accent-primary hover:text-accent-primary/80 font-sans",
            }
          }}
        />
      </div>
    </div>
  );
}
