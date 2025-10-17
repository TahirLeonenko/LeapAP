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
    
    const pollInterval = 500;
    const maxAttempts = (timeoutSeconds * 1000) / pollInterval;
    let attempts = 0;
    let hasSeenTempFiles = false;
    let initialFiles = [];
    
    // First, check if there are already completed files (download might have finished before monitoring started)
    try {
        const initialCheck = fs.readdirSync(downloadPath);
        initialFiles = [...initialCheck];
        
        // Check if there are any non-temp files already present
        const existingFinalFiles = initialCheck.filter(f => !isTempFile(f));
        if (existingFinalFiles.length > 0) {
            console.log(`Found existing completed files: ${existingFinalFiles.join(', ')}`);
            const filePath = path.join(downloadPath, existingFinalFiles[0]);
            return { 
                success: true, 
                filePath, 
                fileName: existingFinalFiles[0] 
            };
        }
    } catch (error) {
        console.log('Error during initial directory check:', error.message);
    }
        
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
            
            // Check if new final files appeared (download completed)
            if (finalFiles.length > initialFiles.length) {
                const newFiles = finalFiles.filter(f => !initialFiles.includes(f));
                const filePath = path.join(downloadPath, newFiles[0]);
                return { 
                    success: true, 
                    filePath, 
                    fileName: newFiles[0] 
                };
            }
            
            // Temp file disappeared/renamed to final file (original logic)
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
    
    
    // Final check - sometimes download completes before we can detect it
    try {
        const finalCheck = fs.readdirSync(downloadPath);
        const finalFiles = finalCheck.filter(f => !isTempFile(f));
        if (finalFiles.length > 0) {
            const filePath = path.join(downloadPath, finalFiles[0]);
            return { 
                success: true, 
                filePath, 
                fileName: finalFiles[0] 
            };
        }
    } catch (error) {
        console.log('Error during final check:', error.message);
    }
    
    return {
        success: false,
        error: 'Download timeout or failed to complete'
    };
}

module.exports = { waitForDownloadComplete };