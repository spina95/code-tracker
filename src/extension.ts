import * as vscode from 'vscode';
import { StorageService } from './StorageService';
import { Tracker } from './Tracker';
import { DashboardPanel } from './DashboardPanel';
import { SidebarProvider } from './SidebarProvider';

let tracker: Tracker;

export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "code-stats" is now active!');

    const storageService = new StorageService(context.globalState);
    tracker = new Tracker(storageService);

    const sidebarProvider = new SidebarProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(SidebarProvider.viewType, sidebarProvider)
    );

    let disposable = vscode.commands.registerCommand('code-stats.showDashboard', () => {
        DashboardPanel.createOrShow(context.extensionUri, storageService);
    });

    context.subscriptions.push(disposable);
    context.subscriptions.push({ dispose: () => tracker.dispose() });
}

export function deactivate() {
    if (tracker) {
        tracker.dispose();
    }
}
