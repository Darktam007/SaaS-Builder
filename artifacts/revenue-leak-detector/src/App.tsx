import React, { useState } from "react";
import { Switch, Route } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import LandingPage from "@/pages/LandingPage";
import Dashboard from "@/pages/Dashboard";
import Onboarding from "@/pages/Onboarding";
import Leaks from "@/pages/Leaks";
import Diagnoses from "@/pages/Diagnoses";
import Actions from "@/pages/Actions";
import Ads from "@/pages/Ads";
import Collections from "@/pages/Collections";
import Impact from "@/pages/Impact";
import Integrations from "@/pages/Integrations";
import Settings from "@/pages/Settings";
import { ClerkProvider, SignIn, SignUp, Show, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import NotFound from "@/pages/not-found";
import { useEffect, useRef } from "react";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(265, 83%, 57%)",
    colorForeground: "hsl(240, 10%, 8%)",
    colorMutedForeground: "hsl(240, 5%, 55%)",
    colorDanger: "hsl(0, 84%, 60%)",
    colorBackground: "hsl(0, 0%, 100%)",
    colorInput: "hsl(240, 5%, 96%)",
    colorInputForeground: "hsl(240, 10%, 8%)",
    colorNeutral: "hsl(240, 6%, 90%)",
    fontFamily: "Inter, sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl border border-gray-100",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-gray-900 font-semibold",
    headerSubtitle: "text-gray-500",
    socialButtonsBlockButtonText: "text-gray-700",
    formFieldLabel: "text-gray-700 font-medium",
    footerActionLink: "text-purple-600 hover:text-purple-700",
    footerActionText: "text-gray-500",
    dividerText: "text-gray-400",
    identityPreviewEditButton: "text-purple-600",
    formFieldSuccessText: "text-green-600",
    alertText: "text-gray-700",
    logoBox: "flex justify-center",
    logoImage: "h-8",
    socialButtonsBlockButton: "border border-gray-200 bg-white hover:bg-gray-50 text-gray-700",
    formButtonPrimary: "bg-purple-600 hover:bg-purple-700 text-white",
    formFieldInput: "border border-gray-200 bg-white text-gray-900",
    footerAction: "bg-gray-50 border-t border-gray-100",
    dividerLine: "bg-gray-200",
    alert: "border border-red-100 bg-red-50",
    otpCodeFieldInput: "border border-gray-200",
    formFieldRow: "gap-2",
    main: "px-8 py-6",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

const queryClient = new QueryClient();

// A helper wrapper to ensure AppLayout only renders when signed in
const AuthenticatedRoute = ({ component: Component }: { component: React.ComponentType }) => {
  return (
    <>
      <Show when="signed-in">
        <AppLayout>
          <Component />
        </AppLayout>
      </Show>
      <Show when="signed-out">
        <LandingPage />
      </Show>
    </>
  );
};

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => (
        <>
          <Show when="signed-out"><LandingPage /></Show>
          <Show when="signed-in"><AppLayout><Dashboard /></AppLayout></Show>
        </>
      )} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      
      <Route path="/onboarding" component={() => (
        <Show when="signed-in"><Onboarding /></Show>
      )} />
      
      <Route path="/dashboard" component={() => <AuthenticatedRoute component={Dashboard} />} />
      <Route path="/leaks" component={() => <AuthenticatedRoute component={Leaks} />} />
      <Route path="/diagnoses" component={() => <AuthenticatedRoute component={Diagnoses} />} />
      <Route path="/actions" component={() => <AuthenticatedRoute component={Actions} />} />
      <Route path="/ads" component={() => <AuthenticatedRoute component={Ads} />} />
      <Route path="/collections" component={() => <AuthenticatedRoute component={Collections} />} />
      <Route path="/impact" component={() => <AuthenticatedRoute component={Impact} />} />
      <Route path="/settings/integrations" component={() => <AuthenticatedRoute component={Integrations} />} />
      <Route path="/settings" component={() => <AuthenticatedRoute component={Settings} />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkProviderWithRoutes() {
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => window.history.pushState(null, "", stripBase(to))}
      routerReplace={(to) => window.history.replaceState(null, "", stripBase(to))}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Router />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="rld-theme">
      <TooltipProvider>
        <ClerkProviderWithRoutes />
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;