import React from "react";
import {
  Alert,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Icon,
  Badge,
  Divider,
  Link,
  Button,
} from "@rbx/foundation-ui";
import { Header } from "./components/Header";
import { ProfileHero } from "./components/ProfileHero";
import { TelemetryView } from "./components/TelemetryView";
import { ProjectsView } from "./components/ProjectsView";
import { AnomaliesView } from "./components/AnomaliesView";
import { IssuesView } from "./components/IssuesView";
import { MediaView } from "./components/MediaView";
import { SettingsDialog } from "./components/SettingsDialog";
import { CustomColorDialog } from "./components/CustomColorDialog";
import { AvatarDialog } from "./components/AvatarDialog";
import { ShortcutsDialog } from "./components/ShortcutsDialog";
import { TabId, ThemeProvider, useTheme } from "./context/ThemeContext";
import { TelemetryProvider } from "./context/TelemetryContext";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useGitHubIssues } from "./hooks/useGitHubIssues";
import { anomaliesData } from "./data/anomalies";

function MainDashboard() {
  const {
    activeTab,
    setActiveTab,
    showHalloweenBg,
    isSettingsOpen,
    settingsTab,
    setIsShortcutsOpen,
    playSound,
    pendingReboot,
    triggerReboot,
    discardPendingReboot,
    justAppliedReboot,
    dismissRebootNotice,
    bootMeta,
  } = useTheme();

  useKeyboardShortcuts();

  const {
    issues: githubIssues,
    isLoading: isGithubLoading,
    error: githubError,
    emptyFallback,
    refetch: refetchGithub,
  } = useGitHubIssues();
  const openGithubCount = githubIssues.length;
  const obscureIssuesCount = anomaliesData.length;

  return (
    <div className="app-shell-canvas min-h-[100dvh] bg-surface-0 content-default flex flex-col font-sans selection:bg-system-emphasis/30 transition-colors duration-200 ease-standard-out relative">
      {showHalloweenBg && (
        <div
          aria-hidden="true"
          className="halloween-backdrop-layer"
          style={{ backgroundImage: 'url("./media/halloween-bg.webp")' }}
        />
      )}

      <div className="relative [z-index:1] flex-1 flex flex-col">
        <Header />

        <main className="flex-1 max-width-[1024px] width-full margin-x-auto padding-x-medium sm:padding-x-large padding-y-xlarge flex flex-col gap-large">
          {pendingReboot && !(isSettingsOpen && settingsTab === "lab") && (
            <Alert
              variant="Feedback"
              severity="Warning"
              hasCloseAffordance={false}
              primaryActionLabel="refresh now"
              onPrimaryAction={triggerReboot}
              secondaryActionLabel="discard"
              onSecondaryAction={discardPendingReboot}
            >
              reboot required — staged customization changes in localStorage will activate on refresh.
            </Alert>
          )}

          {justAppliedReboot && !pendingReboot && (
            <Alert
              variant="Feedback"
              severity="Success"
              closeLabel="dismiss notice"
              onDismiss={dismissRebootNotice}
            >
              reboot applied (boot #{bootMeta.bootCount}) — staged customization loaded from localStorage.
            </Alert>
          )}

          <ProfileHero />

          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as TabId)}
            size="Medium"
            variant="Contained"
            fitBehavior="Fit"
            className="width-full"
          >
            <TabsList className="margin-bottom-large">
              <TabsTrigger value="telemetry">
                <Icon name="icon-regular-computer-monitor" size="Small" />
                <span>system & hardware</span>
              </TabsTrigger>
              <TabsTrigger value="projects">
                <Icon name="icon-regular-hammer-code" size="Small" />
                <span>projects</span>
              </TabsTrigger>
              <TabsTrigger value="media">
                <Icon name="icon-regular-photo-camera" size="Small" />
                <span>captures</span>
              </TabsTrigger>
              <TabsTrigger value="bugs">
                <Icon name="icon-regular-bug" size="Small" />
                <span>issues</span>
                <Badge
                  label={`${openGithubCount} open`}
                  size="XSmall"
                  variant={openGithubCount > 0 ? "Warning" : "Success"}
                  shape="Box"
                  className="margin-left-xsmall font-mono"
                />
              </TabsTrigger>
              <TabsTrigger value="obscure">
                <Icon name="icon-regular-circle-question" size="Small" />
                <span>issues that are possibly known</span>
                <Badge
                  label={`${obscureIssuesCount}`}
                  size="XSmall"
                  variant="Warning"
                  shape="Box"
                  className="margin-left-xsmall font-mono"
                />
              </TabsTrigger>
            </TabsList>

            <TabsContent value="telemetry" className="tab-panel-enter outline-none focus:outline-none">
              <TelemetryView />
            </TabsContent>

            <TabsContent value="projects" className="tab-panel-enter outline-none focus:outline-none">
              <ProjectsView />
            </TabsContent>

            <TabsContent value="media" className="tab-panel-enter outline-none focus:outline-none">
              <MediaView />
            </TabsContent>

            <TabsContent value="bugs" className="tab-panel-enter outline-none focus:outline-none">
              <IssuesView
                issues={githubIssues}
                isLoading={isGithubLoading}
                error={githubError}
                emptyFallback={emptyFallback}
                onRefresh={refetchGithub}
              />
            </TabsContent>

            <TabsContent value="obscure" className="tab-panel-enter outline-none focus:outline-none">
              <AnomaliesView />
            </TabsContent>
          </Tabs>
        </main>

        <Divider />

        <footer className="width-full bg-surface-100 padding-y-large padding-x-medium text-caption-large font-mono content-muted flex flex-col sm:flex-row items-center justify-center gap-small sm:gap-medium lowercase">
          <span>thinkpad · nixos</span>
          <span className="hidden sm:inline">·</span>
          <Link
            as="a"
            href="https://github.com/theyh4t3-ashlxy/about"
            target="_blank"
            rel="noreferrer"
            size="Small"
            color="Standard"
            variant="Standalone"
            className="font-mono lowercase"
          >
            theyh4t3-ashlxy/about
          </Link>
          <span className="hidden sm:inline">·</span>
          <Button
            variant="Utility"
            size="XSmall"
            icon="icon-regular-keyboard"
            onClick={() => {
              playSound("pop");
              setIsShortcutsOpen(true);
            }}
            className="font-mono lowercase"
          >
            shortcuts (?)
          </Button>
        </footer>
      </div>

      <SettingsDialog />
      <CustomColorDialog />
      <AvatarDialog />
      <ShortcutsDialog />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TelemetryProvider>
        <MainDashboard />
      </TelemetryProvider>
    </ThemeProvider>
  );
}
