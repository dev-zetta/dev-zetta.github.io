export interface FeaturedProject {
  nameWithOwner: string;
  summary: string;
  contribution: string;
}

export const featuredProjects = [
  {
    nameWithOwner: "dev-zetta/MWNet",
    summary:
      "Independent multiplayer Morrowind client and dedicated server built on OpenMW, featuring encrypted networking, Lua scripting, and public server discovery.",
    contribution:
      "Original project · C++ client/server architecture, networking, Lua API, and cross-platform builds",
  },
  {
    nameWithOwner: "dev-zetta/OpenArcanum",
    summary:
      "Work-in-progress Electron and PixiJS reimplementation of Arcanum: Of Steamworks and Magick Obscura, covering engine systems, asset loading, and gameplay parity.",
    contribution:
      "Original project · engine architecture, asset pipeline, gameplay systems, and test tooling",
  },
  {
    nameWithOwner: "dev-zetta/HeavenBench",
    summary:
      "Cross-platform CPU and GPU benchmark built on Google Filament with Vulkan and OpenGL backends, optional 4K textures, and a live microprofiler.",
    contribution:
      "Original project · C++ rendering harness, scene integration, profiling, and multi-platform packaging",
  },
  {
    nameWithOwner: "dev-zetta/makersfridge",
    summary:
      "Workshop inventory application for tracking electronic components, CAD models, and hardware projects alongside versioned vendor catalogs.",
    contribution:
      "Original project · application architecture, inventory data model, and desktop workflow",
  },
  {
    nameWithOwner: "dev-zetta/PicoGhostHID",
    summary:
      "Native TinyUSB firmware for Raspberry Pi Pico 1 and Pico 2 producing configurable USB HID keyboard and mouse activity with BOOTSEL pause and no host software.",
    contribution:
      "Original project · C/CMake firmware, RP2040/RP2350 builds, and device scheduling",
  },
  {
    nameWithOwner: "dev-zetta/sacd_extract2",
    summary:
      "Cross-platform SACD ISO extraction toolchain spanning native C, archival DSF/DSDIFF/FLAC output, damaged-media recovery, and desktop GUI packaging.",
    contribution:
      "Maintained fork · extraction reliability, recovery paths, CUE/XML metadata, and multi-platform GUI releases",
  },
] as const satisfies readonly FeaturedProject[];

export const featuredNames = new Set(
  featuredProjects.map((project) => project.nameWithOwner),
);
