# Code Stats

A powerful VS Code extension that tracks your coding activity and provides insightful statistics about your development habits.

## Features

### 📊 Comprehensive Statistics Dashboard

- **Total Time Tracking**: Monitor total time spent coding across all projects
- **Focus Sessions**: Track productive coding sessions (>25 minutes of uninterrupted work)
- **Average Session Duration**: Understand your typical work patterns
- **Top Projects**: See which projects consume most of your time
- **Lines of Code**: Track daily lines added and modified
- **AI Code Detection**: Estimate percentage of AI-generated or pasted code

### 📈 Advanced Analytics

- **Language Distribution**: Visualize time spent per programming language (Bar/Pie chart toggle)
- **Project Breakdown**: Doughnut chart showing time distribution across workspaces
- **Activity Trends**: 7-day overview of your coding activity
- **Hourly Distribution**: Heat map of when you code most during the day

### 🎨 Modern UI

- Beautiful, responsive dashboard with smooth animations
- Automatic theme adaptation (light/dark mode)
- Grid layout for easy data visualization
- Interactive charts powered by Chart.js

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone https://github.com/spina95/code-tracker.git
   cd code-tracker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Compile the extension:
   ```bash
   npm run compile
   ```

4. Press `F5` to open a new VS Code window with the extension loaded

### From VSIX (Coming Soon)

The extension will be available on the VS Code Marketplace soon.

## Usage

### Opening the Dashboard

1. **Via Activity Bar**: Click the "Code Stats" icon in the Activity Bar (left sidebar)
2. **Via Sidebar**: Click "Open Dashboard" button in the sidebar panel
3. **Via Command Palette**: Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux) and search for "Code Stats: Show Dashboard"

### Understanding Statistics

- **Total Time**: Cumulative time spent coding (tracked while files are active)
- **Focus Sessions**: Number of uninterrupted coding sessions lasting 25+ minutes
- **Avg Session**: Average duration of your coding sessions
- **Lines Added**: Lines of code added today
- **AI Code %**: Estimated percentage of code generated via AI tools or paste operations (based on bulk insertion heuristics)

### Data Persistence

All data is stored locally using VS Code's global state storage and persists across:
- Different workspaces
- VS Code restarts
- Extension updates

## Features in Detail

### Session Tracking

The extension intelligently tracks coding sessions by:
- Monitoring active file changes
- Detecting inactivity periods (5+ minutes)
- Automatically pausing tracking during idle time
- Merging adjacent coding activities into cohesive sessions

### AI Code Detection

Uses heuristics to estimate AI-generated code:
- Detects bulk text insertions (>10 characters, multiple lines)
- Distinguishes between gradual typing and paste/generation events
- Provides a rough estimate of AI assistance usage

### Project-Based Analytics

Automatically groups statistics by workspace:
- Multi-workspace support
- Per-project time tracking
- Project comparison via doughnut chart

## Development

### Prerequisites

- Node.js (v14 or higher)
- VS Code (v1.85.0 or higher)

### Building

```bash
npm run compile
```

### Testing

```bash
npm test
```

### Project Structure

```
code-tracker/
├── src/
│   ├── extension.ts          # Extension entry point
│   ├── Tracker.ts            # Activity tracking logic
│   ├── StorageService.ts     # Data persistence layer
│   ├── DashboardPanel.ts     # Dashboard webview panel
│   └── SidebarProvider.ts    # Sidebar webview provider
├── media/
│   ├── dashboard/
│   │   ├── dashboard.html    # Dashboard UI template
│   │   ├── dashboard.css     # Dashboard styles
│   │   └── dashboard.js      # Dashboard logic & charts
│   ├── sidebar/
│   │   ├── sidebar.html      # Sidebar UI template
│   │   └── sidebar.css       # Sidebar styles
│   └── icon.svg              # Extension icon
└── package.json              # Extension manifest
```

## Configuration

Currently, the extension works out of the box with no configuration required. Future versions will include customizable settings for:
- Inactivity timeout threshold
- Focus session duration
- AI detection sensitivity
- Update intervals

## Privacy

All data is stored **locally** on your machine. No data is sent to external servers. Your coding statistics remain private and under your control.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Built with the [VS Code Extension API](https://code.visualstudio.com/api)
- Charts powered by [Chart.js](https://www.chartjs.org/)
- Icon designed with SVG

## Roadmap

- [ ] Weekly/monthly reports
- [ ] Export statistics to CSV/JSON
- [ ] Configurable settings
- [ ] File-level statistics view
- [ ] Git integration for commit correlation
- [ ] Team statistics (optional cloud sync)

---

**Enjoy tracking your coding journey! 🚀**
