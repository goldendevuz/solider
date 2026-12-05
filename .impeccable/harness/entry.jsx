import React from "react";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GlobalStateProvider } from "@/app/contexts/GlobalState";
import { I18nProvider } from "@/app/contexts/I18nContext";
import { AgentAutoReviewAvailabilityProvider } from "@/app/contexts/AgentAutoReviewAvailabilityContext";
import { TodoBlockProvider } from "@/app/contexts/TodoBlockContext";
import { AgentApprovalProvider } from "@/app/contexts/AgentApprovalContext";
import { DataStreamProvider } from "@/app/components/DataStreamProvider";
import { ChatRoutePresentationProvider } from "@/app/contexts/ChatRoutePresentationContext";
import { ChatLayout } from "@/app/components/ChatLayout";
import HomePageClient from "@/app/(chat)/HomePageClient";

import FindingsPage from "@/app/(chat)/findings/page";
import { Chat } from "@/app/components/chat";
const path = window.__path || "/";
window.__guest = path.startsWith("/guest") || path === "/product" || path === "/signup";
import { SharedChatView } from "@/app/share/[shareId]/SharedChatView";
import { openSettingsDialog } from "@/lib/utils/settings-dialog";
if (path === "/settings") setTimeout(() => openSettingsDialog(), 800);
import SignupPage from "@/app/signup/page";
import { PublicPage } from "@/components/public/PublicPage";
const Page = path === "/product" ? () => <PublicPage page="product" /> : path.startsWith("/findings") ? FindingsPage : path.startsWith("/c/") ? () => <Chat autoResume={false} /> : HomePageClient;
(path === "/signup" ? SignupPage({ searchParams: Promise.resolve({}) }) : Promise.resolve(null)).then((signup) => createRoot(document.getElementById("root")).render(
  <I18nProvider initialLocale="uz"><GlobalStateProvider><AgentAutoReviewAvailabilityProvider><DataStreamProvider><TodoBlockProvider><AgentApprovalProvider><TooltipProvider>
    <div className="h-dvh min-h-0 flex flex-col bg-background overflow-hidden"><ChatRoutePresentationProvider>{path === "/share" ? <SharedChatView shareId="0198c0de-0000-7000-8000-000000000001" /> : signup ? signup : window.__guest ? <Page /> : <ChatLayout><Page /></ChatLayout>}</ChatRoutePresentationProvider></div>
  </TooltipProvider></AgentApprovalProvider></TodoBlockProvider></DataStreamProvider></AgentAutoReviewAvailabilityProvider></GlobalStateProvider></I18nProvider>,
));
