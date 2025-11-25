import * as vscode from 'vscode';
import { StorageService, CodeStats } from './StorageService';

/**
 * Class responsible for tracking coding activity.
 * Listens to editor events and updates statistics.
 */
export class Tracker {
    private startTime: number = Date.now();
    private lastActivityTime: number = Date.now();
    private currentFile: string | undefined;
    private currentLanguage: string | undefined;
    private currentProject: string | undefined;
    private intervalId: NodeJS.Timeout | undefined;
    private readonly UPDATE_INTERVAL = 10000; // Update every 10 seconds
    private readonly INACTIVITY_THRESHOLD = 5 * 60 * 1000; // 5 minutes

    constructor(private storageService: StorageService) {
        this.initialize();
    }

    /**
     * Initializes the tracker by setting up event listeners and starting the timer.
     */
    private initialize() {
        // Handle active editor change
        vscode.window.onDidChangeActiveTextEditor(this.onActiveEditorChanged, this);

        // Handle text document changes (typing) to reset inactivity timer
        vscode.workspace.onDidChangeTextDocument(this.onDocumentChanged, this);
        vscode.window.onDidChangeTextEditorSelection(this.onSelectionChanged, this);

        // Start tracking for the currently active editor if any
        if (vscode.window.activeTextEditor) {
            this.onActiveEditorChanged(vscode.window.activeTextEditor);
        }

        // Start the periodic update loop
        this.startTrackingLoop();
    }

    private onDocumentChanged(event: vscode.TextDocumentChangeEvent) {
        this.lastActivityTime = Date.now();
        this.trackLines(event);
    }

    private async trackLines(event: vscode.TextDocumentChangeEvent) {
        if (event.contentChanges.length === 0) {
            return;
        }

        const stats = this.storageService.getStats();
        const today = new Date().toISOString().split('T')[0];

        if (!stats.dailyStats[today]) {
            stats.dailyStats[today] = { linesAdded: 0, linesRemoved: 0, aiLines: 0 };
        }

        for (const change of event.contentChanges) {
            const linesAdded = change.text.split('\n').length - 1;
            const linesRemoved = change.range.end.line - change.range.start.line;

            if (linesAdded > 0) {
                stats.dailyStats[today].linesAdded += linesAdded;

                // AI Heuristic: If a large block is added quickly (e.g., > 10 chars and multiple lines), 
                // it might be a paste or AI generation.
                // This is a simple heuristic and can be improved.
                if (change.text.length > 10 && linesAdded > 1) {
                    stats.dailyStats[today].aiLines += linesAdded;
                }
            }

            if (linesRemoved > 0) {
                stats.dailyStats[today].linesRemoved += linesRemoved;
            }
        }

        await this.storageService.updateStats(stats);
    }

    private onSelectionChanged() {
        this.lastActivityTime = Date.now();
    }

    /**
     * Handles the change of the active text editor.
     * @param {vscode.TextEditor | undefined} editor - The new active editor.
     */
    private onActiveEditorChanged(editor: vscode.TextEditor | undefined) {
        // Save time for the previous file before switching
        this.updateStats();

        if (editor) {
            this.currentFile = editor.document.fileName;
            this.currentLanguage = editor.document.languageId;
            this.currentProject = this.getProjectName(editor.document.uri);
            this.startTime = Date.now();
            this.lastActivityTime = Date.now();
        } else {
            this.currentFile = undefined;
            this.currentLanguage = undefined;
            this.currentProject = undefined;
        }
    }

    private getProjectName(uri: vscode.Uri): string {
        const workspaceFolder = vscode.workspace.getWorkspaceFolder(uri);
        return workspaceFolder ? workspaceFolder.name : 'No Workspace';
    }

    /**
     * Starts the periodic tracking loop to save stats regularly.
     */
    private startTrackingLoop() {
        this.intervalId = setInterval(() => {
            this.updateStats();
        }, this.UPDATE_INTERVAL);
    }

    /**
     * Updates the statistics in the storage service.
     * Calculates the time elapsed since the last update/switch.
     */
    private async updateStats() {
        if (!this.currentFile || !this.currentLanguage) {
            return;
        }

        const now = Date.now();

        // Check for inactivity
        if (now - this.lastActivityTime > this.INACTIVITY_THRESHOLD) {
            // If inactive, reset start time to now (effectively pausing tracking)
            this.startTime = now;
            return;
        }

        const elapsed = now - this.startTime;

        // Reset start time for the next interval
        this.startTime = now;

        // Don't track if elapsed time is negligible or negative
        if (elapsed <= 0) {
            return;
        }

        const stats = this.storageService.getStats();

        // Update total time
        stats.totalTime += elapsed;

        // Update language time
        if (!stats.languages[this.currentLanguage]) {
            stats.languages[this.currentLanguage] = 0;
        }
        stats.languages[this.currentLanguage] += elapsed;

        // Update file time
        if (!stats.files[this.currentFile]) {
            stats.files[this.currentFile] = 0;
        }
        stats.files[this.currentFile] += elapsed;

        // Update project time
        const project = this.currentProject || 'Unknown';
        if (!stats.projectTime[project]) {
            stats.projectTime[project] = 0;
        }
        stats.projectTime[project] += elapsed;

        // Update sessions
        // We append a small session chunk. In a real app, you might want to merge adjacent sessions.
        // For simplicity and granular analysis, we'll log chunks. 
        // Optimization: Merge with last session if same file/project/language and gap is small.
        const lastSession = stats.sessions.length > 0 ? stats.sessions[stats.sessions.length - 1] : null;
        if (lastSession &&
            lastSession.file === this.currentFile &&
            lastSession.language === this.currentLanguage &&
            lastSession.project === project &&
            (now - lastSession.endTime) < 20000) { // 20 seconds tolerance

            lastSession.endTime = now;
        } else {
            stats.sessions.push({
                startTime: now - elapsed,
                endTime: now,
                project: project,
                language: this.currentLanguage,
                file: this.currentFile
            });
        }

        stats.lastUpdated = now;

        await this.storageService.updateStats(stats);
    }

    /**
     * Disposes of the tracker resources.
     */
    public dispose() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        // Final update before disposing
        this.updateStats();
    }
}
