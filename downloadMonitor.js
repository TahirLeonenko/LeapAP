const fs = require('fs');
const path = require('path');

/**
 * Checks if a file is a temporary download file
 * @param {string} filename - The filename to check
 * @returns {boolean} - True if it's a temp file
 */
function isTempFile(filename) {
    return /\.(crdownload|tmp|download|part)$/i.test(filename);
}

/**
 * Sleep utility function
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} - Promise that resolves after the delay
 */
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Simplified download monitor that watches for temp file completion
 * @param {string} downloadPath - Path to the download directory
 * @param {number} timeoutSeconds - Maximum time to wait in seconds (default: 60)
 * @returns {Promise<{success: boolean, filePath?: string, fileName?: string, error?: string}>}
 */
async function waitForDownloadComplete(downloadPath, timeoutSeconds = 60) {
    console.log('Waiting for download to complete...');
    
    const pollInterval = 500;
    const maxAttempts = (timeoutSeconds * 1000) / pollInterval;
    let attempts = 0;
    let initialTempFiles = [];
    let hasSeenTempFiles = false;
    
    while (attempts < maxAttempts) {
        await sleep(pollInterval);
        attempts++;
        
        try {
            const files = fs.readdirSync(downloadPath);
            const tempFiles = files.filter(isTempFile);
            const finalFiles = files.filter(f => !isTempFile(f));
            
            // Track initial temp files for comparison
            if (tempFiles.length > 0 && !hasSeenTempFiles) {
                initialTempFiles = [...tempFiles];
                hasSeenTempFiles = true;
            }
            
            // Temp file disappeared/renamed to final file
            if (hasSeenTempFiles && tempFiles.length === 0 && finalFiles.length > 0) {
                const filePath = path.join(downloadPath, finalFiles[0]);
                return { 
                    success: true, 
                    filePath, 
                    fileName: finalFiles[0] 
                };
            }
            
        } catch (error) {
            console.log('Error checking download directory:', error.message);
        }
    }
    
    console.log(`❌ Download timeout after ${timeoutSeconds} seconds`);
    console.log(`   Total attempts: ${attempts}`);
    console.log(`   Has seen temp files: ${hasSeenTempFiles}`);
    return {
        success: false,
        error: 'Download timeout or failed to complete'
    };
}

module.exports = { waitForDownloadComplete };
