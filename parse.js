const fs = require('fs');
const path = require('path');

// Regex patterns
const CUSTOMER_NUMBER_REGEX = /Customer no\.[\s\S]*?(\d+)/;
const ACCOUNT_NUMBER_REGEX = /Customer no\.[\s\S]*?\d+\D+(\d+)/;
const BILL_PERIOD_REGEX = /Bill period:[\s\S]*?([A-Z][a-z]{2}\s+\d{1,2},\s+\d{4}\s+to\s+[A-Z][a-z]{2}\s+\d{1,2},\s+\d{4})/;
const BILL_DATE_REGEX = /Bill date:[\s\S]*?([A-Z][a-z]{2}\s+\d{1,2},\s+\d{4})/;
const BILL_NUMBER_REGEX = /Bill number:[\s\S]*?(\d+)/;
const TOTAL_NEW_CHARGES_REGEX = /Total new charges\s+\$([\d,]+\.\d{2})/;

// Function to read and return the text file content
function readFile(filePath) {
    try {
        // Check if file path is provided
        if (!filePath) {
            console.error('Error: Please provide a file path as a command line argument');
            console.error('Usage: node parse.js <file-path>');
            process.exit(1);
        }
        
        // Read the text file
        const content = fs.readFileSync(filePath, 'utf8');        
        return content;
    } catch (error) {
        console.error('Error reading file:', error.message);
        return null;
    }
}

// Generic function to extract data using regex
function extractWithRegex(content, regex, description) {
    const match = content.match(regex);
    
    if (match) {
        return match[1];
    } else {
        return null;
    }
}

// Get file path from command line arguments
const inputFilePath = process.argv[2];

// Execute the function
const billContent = readFile(inputFilePath);

// Initialize the results dictionary
const extractedData = {};

// Extract all data and store in dictionary
if (billContent) {
    extractedData.customerNumber = extractWithRegex(billContent, CUSTOMER_NUMBER_REGEX, 'Customer Number');
    extractedData.accountNumber = extractWithRegex(billContent, ACCOUNT_NUMBER_REGEX, 'Account Number');
    extractedData.billPeriod = extractWithRegex(billContent, BILL_PERIOD_REGEX, 'Bill Period');
    extractedData.billDate = extractWithRegex(billContent, BILL_DATE_REGEX, 'Bill Date');
    extractedData.billNumber = extractWithRegex(billContent, BILL_NUMBER_REGEX, 'Bill Number');
    extractedData.totalNewCharges = extractWithRegex(billContent, TOTAL_NEW_CHARGES_REGEX, 'Total New Charges');
    
    // Print the complete JSON dictionary
    console.log(JSON.stringify(extractedData, null, 2));
} else {
    console.log('No bill content to parse');
}

// Export for potential use in other modules
//module.exports = { readWaterBillFile, billContent };
