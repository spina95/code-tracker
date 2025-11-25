"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
/**
 * Service responsible for persisting and retrieving coding statistics.
 * Uses VS Code's globalState for storage.
 */
class StorageService {
    constructor(globalState) {
        this.globalState = globalState;
    }
    /**
     * Retrieves the current statistics from storage.
     * @returns {CodeStats} The stored statistics or an empty object if none exist.
     */
    getStats() {
        const stats = this.globalState.get(StorageService.STORAGE_KEY, {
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
    async updateStats(stats) {
        await this.globalState.update(StorageService.STORAGE_KEY, stats);
    }
    /**
     * Clears all stored statistics.
     */
    async clearStats() {
        await this.globalState.update(StorageService.STORAGE_KEY, undefined);
    }
}
exports.StorageService = StorageService;
StorageService.STORAGE_KEY = 'code-stats-data';
//# sourceMappingURL=StorageService.js.map