# LeapAP - Invoice Scanner and Parser

This project contains automated tools for scanning and parsing invoice files from a web application.

## Prerequisites

- Node.js (version 20 or higher)
- npm (comes with Node.js)

## Installation

1. **Clone or download the project** to your local machine
2. **Navigate to the project directory** in your terminal:
   ```bash
   cd path/to/LeapAP
   ```
3. **Install the required packages**:
   ```bash
   npm install
   ```

This will install all the necessary dependencies including:
- `puppeteer` - For browser automation
- `fs`, `path`, `os` - Node.js built-in modules for file system operations

## Usage

### Running the Scanner

```bash
node scanner.js
```

**What it does:**
- Opens a browser and navigates to the application
- Logs in with predefined credentials
- Searches for specific invoice numbers
- Downloads invoice files
- Waits for downloads to complete
- Prints the file path of downloaded files
- Closes the browser

### Running the Parser

If the file you are using is in the current folder, you can use:

```bash
node parse.js file.txt
```

If not, provide the whole path:

```bash
node parse.js \path\to\file.txt
```

## Project Structure

```
LeapAP/
├── scanner.js          # Main scanner script
├── parse.js            # File parsing script
├── downloadMonitor.js  # Download monitoring utility
├── package.json        # Project dependencies
├── package-lock.json   # Locked dependency versions
├── puppeteer-downloads/ # Downloaded files folder (created automatically)
└── README.md           # This file
```

## Configuration

### Download Directory
Files are automatically downloaded to a `puppeteer-downloads` folder in your current working directory.

### Dependencies

If you encounter issues, you can manually install specific packages:

```bash
npm install puppeteer
npm install fs
npm install path
npm install os
```

## Notes

- The scanner runs in non-headless mode (you'll see the browser window)
- Downloads are monitored for completion before the browser closes
- Temporary download files are automatically detected and handled
- The script includes error handling and timeout protection

## Support

If you encounter issues not covered in this README, check the console output for error messages and ensure all dependencies are properly installed.
