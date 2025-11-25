"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const StorageService_1 = require("./StorageService");
const Tracker_1 = require("./Tracker");
const DashboardPanel_1 = require("./DashboardPanel");
const SidebarProvider_1 = require("./SidebarProvider");
let tracker;
function activate(context) {
    console.log('Congratulations, your extension "code-stats" is now active!');
    const storageService = new StorageService_1.StorageService(context.globalState);
    tracker = new Tracker_1.Tracker(storageService);
    const sidebarProvider = new SidebarProvider_1.SidebarProvider(context.extensionUri);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(SidebarProvider_1.SidebarProvider.viewType, sidebarProvider));
    let disposable = vscode.commands.registerCommand('code-stats.showDashboard', () => {
        DashboardPanel_1.DashboardPanel.createOrShow(context.extensionUri, storageService);
    });
    context.subscriptions.push(disposable);
    context.subscriptions.push({ dispose: () => tracker.dispose() });
}
function deactivate() {
    if (tracker) {
        tracker.dispose();
    }
}
//# sourceMappingURL=extension.js.map