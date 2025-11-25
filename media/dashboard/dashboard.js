// @ts-check

(function () {
    // @ts-ignore
    const vscode = acquireVsCodeApi();

    // @ts-ignore
    const Chart = window.Chart;

    let languageChart, projectChart, trendChart, hourlyChart;
    let languageChartType = 'bar'; // Default type
    let currentStats = null; // Store stats for re-rendering

    window.addEventListener('message', event => {
        const message = event.data;
        switch (message.type) {
            case 'updateStats':
                currentStats = message.stats;
                updateDashboard(message.stats);
                break;
        }
    });

    document.getElementById('refresh-btn').addEventListener('click', () => {
        vscode.postMessage({ type: 'refresh' });
    });

    document.getElementById('lang-toggle-btn').addEventListener('click', () => {
        languageChartType = languageChartType === 'bar' ? 'pie' : 'bar';
        if (currentStats) {
            renderLanguageChart(currentStats.languages);
        }
    });

    function updateDashboard(stats) {
        const sessions = stats.sessions || [];

        // Calculate derived stats
        const totalTime = stats.totalTime || 0;
        const focusSessions = sessions.filter(s => (s.endTime - s.startTime) >= 25 * 60 * 1000).length;
        const avgSession = sessions.length > 0 ? Math.round(totalTime / sessions.length) : 0;

        // Find top project
        let topProject = '-';
        let maxProjectTime = 0;
        for (const [project, time] of Object.entries(stats.projectTime || {})) {
            if (time > maxProjectTime) {
                maxProjectTime = time;
                topProject = project;
            }
        }

        // LOC Stats
        const today = new Date().toISOString().split('T')[0];
        const dailyStats = (stats.dailyStats && stats.dailyStats[today]) || { linesAdded: 0, linesRemoved: 0, aiLines: 0 };
        const aiPercent = dailyStats.linesAdded > 0 ? Math.round((dailyStats.aiLines / dailyStats.linesAdded) * 100) : 0;

        // Update DOM
        document.getElementById('total-time').textContent = formatDuration(totalTime);
        document.getElementById('focus-sessions').textContent = focusSessions;
        document.getElementById('avg-session').textContent = formatDuration(avgSession);
        document.getElementById('top-project').textContent = topProject;
        document.getElementById('lines-added').textContent = dailyStats.linesAdded;
        document.getElementById('ai-percent').textContent = `${aiPercent}%`;

        // Render Charts
        renderLanguageChart(stats.languages);
        renderProjectChart(stats.projectTime);
        renderTrendChart(sessions);
        renderHourlyChart(sessions);
    }

    function formatDuration(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        }
        return `${minutes}m`;
    }

    function getThemeColors() {
        const style = getComputedStyle(document.body);
        return {
            text: style.getPropertyValue('--vscode-editor-foreground').trim(),
            grid: style.getPropertyValue('--vscode-editor-lineHighlightBorder').trim(),
            accent: style.getPropertyValue('--vscode-textLink-foreground').trim()
        };
    }

    function renderLanguageChart(languages) {
        const ctx = document.getElementById('languageChart').getContext('2d');
        const colors = getThemeColors();

        const labels = Object.keys(languages);
        const data = Object.values(languages).map(ms => ms / 1000 / 60);

        if (languageChart) languageChart.destroy();

        const config = {
            type: languageChartType,
            data: {
                labels: labels,
                datasets: [{
                    label: 'Minutes',
                    data: data,
                    backgroundColor: languageChartType === 'bar'
                        ? 'rgba(54, 162, 235, 0.7)'
                        : [
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 206, 86, 0.7)',
                            'rgba(75, 192, 192, 0.7)',
                            'rgba(153, 102, 255, 0.7)',
                        ],
                    borderColor: languageChartType === 'bar' ? 'rgba(54, 162, 235, 1)' : '#fff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: languageChartType === 'pie',
                        position: 'right',
                        labels: { color: colors.text }
                    }
                }
            }
        };

        // Add scales only for bar chart
        if (languageChartType === 'bar') {
            config.options.scales = {
                y: { beginAtZero: true, ticks: { color: colors.text }, grid: { color: colors.grid } },
                x: { ticks: { color: colors.text }, grid: { display: false } }
            };
        }

        languageChart = new Chart(ctx, config);
    }

    function renderProjectChart(projects) {
        const ctx = document.getElementById('projectChart').getContext('2d');
        const colors = getThemeColors();

        const labels = Object.keys(projects || {});
        const data = Object.values(projects || {}).map(ms => ms / 1000 / 60);

        if (projectChart) projectChart.destroy();

        projectChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(54, 162, 235, 0.7)',
                        'rgba(255, 206, 86, 0.7)',
                        'rgba(75, 192, 192, 0.7)',
                        'rgba(153, 102, 255, 0.7)',
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: colors.text } }
                }
            }
        });
    }

    function renderTrendChart(sessions) {
        const ctx = document.getElementById('trendChart').getContext('2d');
        const colors = getThemeColors();

        // Last 7 days
        const days = [];
        const data = [];
        const now = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString();
            days.push(dateStr);

            // Sum duration for this day
            const dayStart = new Date(d.setHours(0, 0, 0, 0)).getTime();
            const dayEnd = new Date(d.setHours(23, 59, 59, 999)).getTime();

            const duration = sessions
                .filter(s => s.startTime >= dayStart && s.startTime <= dayEnd)
                .reduce((acc, s) => acc + (s.endTime - s.startTime), 0);

            data.push(duration / 1000 / 60); // Minutes
        }

        if (trendChart) trendChart.destroy();

        trendChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: days,
                datasets: [{
                    label: 'Minutes',
                    data: data,
                    backgroundColor: 'rgba(75, 192, 192, 0.7)',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { color: colors.text }, grid: { color: colors.grid } },
                    x: { ticks: { color: colors.text }, grid: { display: false } }
                },
                plugins: { legend: { display: false } }
            }
        });
    }

    function renderHourlyChart(sessions) {
        const ctx = document.getElementById('hourlyChart').getContext('2d');
        const colors = getThemeColors();

        const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
        const data = new Array(24).fill(0);

        sessions.forEach(s => {
            const hour = new Date(s.startTime).getHours();
            data[hour] += (s.endTime - s.startTime) / 1000 / 60; // Add minutes
        });

        if (hourlyChart) hourlyChart.destroy();

        hourlyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: hours,
                datasets: [{
                    label: 'Activity (min)',
                    data: data,
                    backgroundColor: 'rgba(153, 102, 255, 0.7)',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { color: colors.text }, grid: { color: colors.grid } },
                    x: { ticks: { color: colors.text, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 }, grid: { display: false } }
                },
                plugins: { legend: { display: false } }
            }
        });
    }
}());
