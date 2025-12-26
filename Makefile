.PHONY: dev stop clean

dev:
	@echo "🚀 Starting Mac Project Manager..."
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
	@rm -rf dist dist-react electron/main.js electron/preload.js
	@echo "✅ Clean complete"
