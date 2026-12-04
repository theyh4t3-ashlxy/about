import React from "react";
import {
  Avatar,
  Button,
  Card,
  Icon,
  StatusBadge,
  Tooltip,
  TooltipTrigger,
} from "@rbx/foundation-ui";
import { profileData } from "../data/profile";
import { useTheme } from "../context/ThemeContext";

export function ProfileHero() {
  const { avatarSrc, avatarInitials, setIsAvatarDialogOpen, statusMood, playSound } = useTheme();

  return (
    <Card variant="Standard" density="Default" className="bg-surface-100 transition-colors duration-200 ease-standard-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-large">
        <div className="flex items-start sm:items-center gap-medium min-width-0">
          <Tooltip position="bottom-start" title="switch persona & mood (a)">
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => {
                  playSound("pop");
                  setIsAvatarDialogOpen(true);
                }}
                className="group relative cursor-pointer radius-circle padding-none stroke-none bg-none outline-none focus-visible:outline-focus shrink-0 motion-safe:transition-transform duration-100 ease-standard-out active:scale-95"
                aria-label="switch profile picture"
              >
                <Avatar
                  src={avatarSrc}
                  initials={avatarInitials}
                  size="XLarge"
                  status="InExperience"
                  alt="Ashley avatar"
                  className="shrink-0"
                />
                <div className="absolute inset-[0] radius-circle bg-common-backdrop opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-standard-out flex items-center justify-center">
                  <Icon name="icon-regular-photo-camera" size="Small" className="content-emphasis drop-shadow" />
                </div>
              </button>
            </TooltipTrigger>
          </Tooltip>

          <div className="flex flex-col gap-xxsmall min-width-0">
            <div className="flex flex-wrap items-center gap-small min-width-0">
              <h1 className="text-heading-large font-extended content-emphasis tracking-tight text-truncate-end lowercase">
                {profileData.handle}
              </h1>
              <Tooltip position="top-center" title="change status mood (a)">
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => {
                      playSound("pop");
                      setIsAvatarDialogOpen(true);
                    }}
                    className="padding-none stroke-none bg-none outline-none focus-visible:outline-focus radius-small cursor-pointer flex items-center max-width-full min-width-0"
                    aria-label="change status mood"
                  >
                    <StatusBadge
                      label={statusMood}
                      size="Small"
                      variant="Success"
                      shape="Box"
                      className="max-width-full font-mono"
                    />
                  </button>
                </TooltipTrigger>
              </Tooltip>
            </div>

            <div className="flex flex-wrap items-center gap-xsmall text-body-medium content-muted padding-top-xxsmall">
              <span className="font-mono content-emphasis font-bold">@{profileData.handle}</span>
              <span className="content-muted">·</span>
              <span className="font-mono content-default">{profileData.deviceTag}</span>
              <span className="content-muted">·</span>
              <span className="font-mono content-system-emphasis font-semibold">
                {profileData.osTag}
              </span>
            </div>

            <p className="text-body-medium content-default padding-top-xsmall max-width-[672px] leading-relaxed">
              {profileData.bio}
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-small sm:border-0 stroke-t padding-top-small sm:padding-top-none shrink-0">
          <Button
            as="a"
            href={profileData.socials.github}
            target="_blank"
            rel="noreferrer"
            variant="Emphasis"
            size="Medium"
            icon="icon-regular-github"
            className="lowercase"
          >
            github profile
          </Button>
        </div>
      </div>
    </Card>
  );
}
