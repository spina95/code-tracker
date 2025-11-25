import * as vscode from 'vscode';
import { StorageService } from './StorageService';

/**
 * Provider for the Code Stats Dashboard webview.
 */
export class DashboardProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'code-stats.dashboard';

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly _storageService: StorageService
    ) { }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        webviewView.webview.options = {
            // Allow scripts in the webview
            enableScripts: true,
            localResourceRoots: [
                this._extensionUri
            ]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Listen for messages from the webview
        webviewView.webview.onDidReceiveMessage(data => {
            switch (data.type) {
                case 'refresh':
                    this.sendStatsToWebview(webviewView.webview);
                    break;
            }
        });

        // Send initial data
        this.sendStatsToWebview(webviewView.webview);
    }

    private sendStatsToWebview(webview: vscode.Webview) {
        const stats = this._storageService.getStats();
        webview.postMessage({ type: 'updateStats', stats: stats });
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        // Get the local path to main script run in the webview, then convert it to a uri we can use in the webview.
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'main.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'media', 'main.css'));
        const chartJsUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'node_modules', 'chart.js', 'dist', 'chart.umd.js'));

        // Use a nonce to only allow specific scripts to be run
        const nonce = getNonce();

        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <link href="${styleUri}" rel="stylesheet">
                <title>Code Stats Dashboard</title>
            </head>
            <body>
                <div class="container">
                    <h1>Code Stats</h1>
                    <div class="summary">
                        <div class="card">
                            <h2>Total Time</h2>
                            <p id="total-time">0h 0m</p>
                        </div>
                    </div>
                    
                    <div class="charts">
                        <div class="chart-container">
                            <h2>Languages</h2>
                            <canvas id="languageChart"></canvas>
                        </div>
                    </div>
                    
                    <button id="refresh-btn">Refresh</button>
                </div>
                <script nonce="${nonce}" src="${chartJsUri}"></script>
                <script nonce="${nonce}" src="${scriptUri}"></script>
            </body>
            </html>`;
    }
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
