.PHONY: dev stop clean build install uninstall

dev:
	@echo "🚀 Starting Local Projects Hub in development mode..."
	@npm run dev

stop:
	@echo "🛑 Stopping all processes..."
	@pkill -9 -f "vite" || true
	@pkill -9 -f "electron" || true
	@pkill -9 -f "node.*electron" || true
	@pkill -9 -f "tsc.*electron" || true
	@lsof -ti:5174 | xargs kill -9 2>/dev/null || true
	@echo "✅ All processes stopped and ports cleaned"

clean: stop
	@echo "🧹 Cleaning build artifacts..."
	@rm -rf dist dist-react dist-electron release/*.dmg
	@echo "✅ Clean complete"

build:
	@echo "📦 Building macOS application..."
	@npm run build
	@echo "✅ Build complete! DMG available in release/"

install: build
	@echo "📲 Installing to /Applications..."
	@DMG_FILE=$$(ls -t release/*.dmg | head -1) && \
	hdiutil attach "$$DMG_FILE" -quiet && \
	VOLUME=$$(ls /Volumes | grep "local-projects-hub" | head -1) && \
	cp -R "/Volumes/$$VOLUME/local-projects-hub.app" /Applications/ && \
	hdiutil detach "/Volumes/$$VOLUME" -quiet
	@echo "✅ Installed! Open 'Local Projects Hub' from Applications"

uninstall:
	@echo "🗑️  Removing from /Applications..."
	@rm -rf /Applications/local-projects-hub.app
	@echo "✅ Uninstalled"
