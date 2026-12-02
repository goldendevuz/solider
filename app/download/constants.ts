const GITHUB_RELEASE_BASE =
  "https://github.com/hackerai-tech/hackerai/releases/latest/download";

export const downloadLinks = {
  macos: `${GITHUB_RELEASE_BASE}/Solider-universal.dmg`,
  windows: `${GITHUB_RELEASE_BASE}/Solider-windows-x64.exe`,
  linuxAppImage: `${GITHUB_RELEASE_BASE}/Solider-linux-x64.AppImage`,
  linuxArm64AppImage: `${GITHUB_RELEASE_BASE}/Solider-linux-arm64.AppImage`,
  linuxDeb: `${GITHUB_RELEASE_BASE}/Solider-linux-x64.deb`,
  linuxArm64Deb: `${GITHUB_RELEASE_BASE}/Solider-linux-arm64.deb`,
};
