# Local Projects Hub

A macOS terminal dashboard for managing multiple project services with a configurable grid layout.

![Electron](https://img.shields.io/badge/Electron-39-47848F?logo=electron)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)

## Features

- **Multi-project management** - Organize terminals by project
- **Configurable grid layout** - Drag and resize terminal windows
- **Auto-start commands** - Run services automatically when opening a project
- **Stop commands** - Graceful shutdown with custom stop commands
- **Persistent configuration** - Projects and layouts saved locally

## Requirements

- macOS (Apple Silicon or Intel)
- Node.js 18+
- npm

## Installation

### From Source

```bash
# Clone the repository
git clone https://github.com/capitaharlock/local-projects-hub.git
cd local-projects-hub

# Install dependencies
npm install

# Build and install to /Applications
make install
```

### Development Mode

```bash
# Start in development mode
make dev

# Stop all processes
make stop
```

## Makefile Commands

| Command          | Description                        |
| ---------------- | ---------------------------------- |
| `make dev`       | Start in development mode          |
| `make stop`      | Stop all running processes         |
| `make clean`     | Remove build artifacts             |
| `make build`     | Build the macOS app (DMG)          |
| `make install`   | Build and install to /Applications |
| `make uninstall` | Remove from /Applications          |

## First Launch

On first launch, macOS may show a security warning because the app is not signed. To open it:

1. Go to **System Preferences > Privacy & Security**
2. Click **Open Anyway** next to the app warning

## Tech Stack

- **Electron** - Desktop application framework
- **React** - UI framework
- **TypeScript** - Type safety
- **xterm.js** - Terminal emulator
- **node-pty** - PTY bindings for Node.js
- **react-grid-layout** - Draggable grid system
- **Tailwind CSS** - Styling

## License

MIT
