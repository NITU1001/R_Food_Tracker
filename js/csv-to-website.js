document.addEventListener('DOMContentLoaded', async () => {
    const scriptTag = document.querySelector('#csvTemplate');
    const csvUrl = scriptTag.getAttribute('data-csv');
    const separator = scriptTag.getAttribute('data-separator') || ',';

    try {
        const response = await fetch(csvUrl);
        const csvText = await response.text();

        const rows = csvToJson(csvText, separator);
        
        // Make the data available globally for main.js to use
        window.foodRows = rows;
        
        // Populate filter options
        populateFilters(rows);
        
        // Initialize the main functionality
        if (typeof setupFilters === 'function') {
            setupFilters();
        }
        
    } catch (error) {
        console.error('Error loading CSV data:', error);
    }
});

// CSV → JSON converter
function csvToJson(csv, separator = ',') {
    const [headerLine, ...lines] = csv.trim().split('\n');
    const headers = headerLine.split(separator).map(h => h.trim());

    return lines.map(line => {
        const values = line.split(separator).map(v => v.trim());
        const obj = {};
        headers.forEach((header, i) => obj[header] = values[i]);
        return obj;
    });
}

// Populate filter dropdowns
function populateFilters(rows) {
    const dateSelect = document.getElementById('date-select');
    const categorySelect = document.getElementById('category-select');
    
    if (dateSelect) {
        const dates = [...new Set(rows.map(row => row.Purchase_Date))].sort();
        dates.forEach(date => {
            const option = document.createElement('option');
            option.value = date;
            option.textContent = date;
            dateSelect.appendChild(option);
        });
    }
    
    if (categorySelect) {
        const categories = [...new Set(rows.map(row => row.Category))].sort();
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categorySelect.appendChild(option);
        });
    }
}
