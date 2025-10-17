const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { waitForDownloadComplete } = require('./downloadMonitor');

const downloadFolder = 'puppeteer-downloads';

(async () => {
    // Create a download directory
    const downloadPath = path.join(process.cwd(), downloadFolder);
    if (!fs.existsSync(downloadPath)) {
        fs.mkdirSync(downloadPath, { recursive: true });
    }

    const browser = await puppeteer.launch({ 
        args: [`--download.default_directory=${downloadPath}`]
    });
    
    const page = await browser.newPage();
    
    // Set up download behavior using modern CDP
    const client = await page.createCDPSession();
    await client.send('Page.setDownloadBehavior', {
        behavior: 'allow',
        downloadPath: downloadPath
    });
    
    await page.goto("https://app-dev.condoworks.co/");

    await page.type("#Email", "coop.test@condoworks.co");
    await page.type("#Password", "TheTest139");
    await page.click("#btnSubmit");

    await page.waitForSelector(".navbar-toggler", { visible: true });
    await page.click(".navbar-toggler")
    await page.waitForSelector('.navbar-collapse.collapse.show');
    await page.click(".navbar-collapse.collapse.show a.nav-link.dropdown-toggle");
    await page.waitForSelector(".dropdown-menu.show", { visible: true });
    await page.click("a[href='/invoices/all']");

    await page.waitForSelector(".btn.btn-secondary.btn-sm.me-1", { visible: true });
    await page.evaluate(() => {
        const dt = $('#grid').DataTable();
        dt.column(11).search('123').draw();
      });
      await page.waitForFunction(() => {
        return !document.querySelector('#grid_wrapper .dataTables_processing');
      }, { timeout: 10000 });

      await page.waitForSelector('table.dataTable tbody');

// Evaluate in the browser context
    await page.evaluate(() => {
    // Target invoice number
        const invoiceNumber = '123444';

        // Find all rows
        const rows = document.querySelectorAll('table.dataTable tbody tr');

        for (const row of rows) {
            // Find the Invoice # td in this row
            const invoiceTd = row.querySelector("td[target-name='invoices.InvoiceNumber']");
            if (invoiceTd && invoiceTd.textContent.trim() === invoiceNumber) {
            // Found the right row, now find the edit button inside it
            const editButton = row.querySelector("td[target-name='edit'] a");
            if (editButton) {
                editButton.click();
            }
            break; // stop after clicking the first match
            }
        }
    });

    await page.waitForSelector(".kv-file-download");
        await page.click(".kv-file-download");
    
    // Wait for download to complete using the download monitor
    const downloadResult = await waitForDownloadComplete(downloadPath, 60);
    
    if (downloadResult.success) {
        console.log(`Download completed! File saved to: ${downloadResult.filePath}`);
    } else {
        console.log(`Download failed: ${downloadResult.error}`);
    }
    
    await browser.close();
})();