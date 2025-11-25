import * as vscode from 'vscode';

/**
 * Interface representing a coding session.
 */
export interface Session {
    startTime: number;
    endTime: number;
    project: string;
    language: string;
    file: string;
}

/**
 * Interface representing daily statistics.
 */
export interface DailyStats {
    linesAdded: number;
    linesRemoved: number;
    aiLines: number;
}

/**
 * Interface representing the coding statistics data structure.
 */
export interface CodeStats {
    /** Map of language ID to time spent in milliseconds. */
    languages: { [language: string]: number };
    /** Map of file path to time spent in milliseconds. */
    files: { [file: string]: number };
    /** Total time spent in milliseconds. */
    totalTime: number;
    /** Last update timestamp. */
    lastUpdated: number;
    /** List of coding sessions. */
    sessions: Session[];
    /** Map of project name to time spent in milliseconds. */
    projectTime: { [project: string]: number };
    /** Map of date (YYYY-MM-DD) to daily statistics. */
    dailyStats: { [date: string]: DailyStats };
}

/**
 * Service responsible for persisting and retrieving coding statistics.
 * Uses VS Code's globalState for storage.
 */
export class StorageService {
    private static readonly STORAGE_KEY = 'code-stats-data';

    constructor(private globalState: vscode.Memento) { }

    /**
     * Retrieves the current statistics from storage.
     * @returns {CodeStats} The stored statistics or an empty object if none exist.
     */
    public getStats(): CodeStats {
        const stats = this.globalState.get<CodeStats>(StorageService.STORAGE_KEY, {
            languages: {},
            files: {},
            totalTime: 0,
            lastUpdated: Date.now(),
            sessions: [],
            projectTime: {},
            dailyStats: {}
        });

        // Migration: Ensure new fields exist if loading old data
        if (!stats.sessions) {
            stats.sessions = [];
        }
        if (!stats.projectTime) {
            stats.projectTime = {};
        }
        if (!stats.dailyStats) {
            stats.dailyStats = {};
        }

        return stats;
    }

    /**
     * Updates the statistics in storage.
     * @param {CodeStats} stats - The new statistics to save.
     */
    public async updateStats(stats: CodeStats): Promise<void> {
        await this.globalState.update(StorageService.STORAGE_KEY, stats);
    }

    /**
     * Clears all stored statistics.
     */
    public async clearStats(): Promise<void> {
        await this.globalState.update(StorageService.STORAGE_KEY, undefined);
    }
}
