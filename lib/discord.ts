// Permanent Discord invite links for the S7 Global server, one per
// division channel. Customers land in the channel for the service
// they came from; `general` is the #welcome community invite.
export const DISCORD_INVITES = {
  general: "https://discord.gg/uSZWzDtDYe",
  maps: "https://discord.gg/8yCX9ky62R",
  moving: "https://discord.gg/sXBw9wX7P9",
  delivery: "https://discord.gg/7TyAswfjKa",
  junk: "https://discord.gg/Rky3zwWAX3",
} as const;

export type DiscordDivision = keyof typeof DISCORD_INVITES;
