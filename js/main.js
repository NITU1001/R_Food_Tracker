// Theme toggle logic
function setupThemeToggle() {
    const themeSwitch = document.getElementById('themeSwitch');
    const themeLabel = document.getElementById('themeLabel');
    function setTheme(isDark) {
        if (isDark) {
            document.body.setAttribute('data-theme', 'dark');
            if (themeLabel) themeLabel.textContent = 'Dark';
        } else {
            document.body.removeAttribute('data-theme');
            if (themeLabel) themeLabel.textContent = 'Light';
        }
    }
    if (themeSwitch) {
        themeSwitch.addEventListener('change', function() {
            setTheme(this.checked);
        });
        setTheme(themeSwitch.checked);
    }
}

// Initialize theme toggle
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupThemeToggle);
} else {
    setupThemeToggle();
}

// Filtering and rendering logic
function createCategoryPieChart() {
    const items = document.querySelectorAll('.item-card');
    const categoryCounts = {};
    items.forEach(item => {
        const category = item.getAttribute('data-category');
        if (category) {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
        }
    });
    const labels = Object.keys(categoryCounts);
    const data = Object.values(categoryCounts);
    const ctx = document.getElementById('categoryPieChart');
    if (!ctx) return;
    // Destroy previous chart if the canvas was replaced
    if (window.categoryPieChartInstance && window.categoryPieChartInstance.ctx.canvas !== ctx) {
        window.categoryPieChartInstance.destroy();
        window.categoryPieChartInstance = null;
    }
    if (!window.categoryPieChartInstance) {
        window.categoryPieChartInstance = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Items by Category',
                    data: data,
                    backgroundColor: [
                        '#3498db', '#2ecc71', '#e74c3c', '#f1c40f',
                        '#9b59b6', '#1abc9c', '#e67e22', '#34495e',
                        '#95a5a6', '#16a085', '#27ae60', '#2980b9'
                    ],
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                animation: false,
                plugins: {
                    legend: { position: 'top' },
                    title: { display: true, text: 'Items by Category' }
                }
            }
        });
    } else {
        const chart = window.categoryPieChartInstance;
        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.options.animation = false;
        chart.update();
    }
}

function setupFilters() {
    const dateSelect = document.getElementById('date-select');
    const categorySelect = document.getElementById('category-select');
    const itemList = document.querySelector('.item-list');
    
    if (!dateSelect || !categorySelect || !itemList) {
        console.error('Required elements not found');
        return;
    }
    
    function renderItems(items) {
        itemList.innerHTML = '';
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'item-card active';
            card.setAttribute('data-quantity', item.Quantity);
            card.setAttribute('data-category', item.Category);
            card.setAttribute('data-date', item.Purchase_Date);
            card.setAttribute('data-expired', item.Expairy_Date);
            card.innerHTML = `
                <span class="item-name">${item.Item_Name}</span>
                <span class="item-category">${item.Category}</span>
            `;
            card.addEventListener('click', function() {
                let infoElem = card.querySelector('.item-extra-info');
                if (infoElem) {
                    infoElem.remove();
                } else {
                    infoElem = document.createElement('div');
                    infoElem.className = 'item-extra-info';
                    infoElem.innerHTML = `<strong>Expiry Date:</strong> ${item.Expairy_Date}<br><strong>Quantity:</strong> ${item.Quantity}`;
                    card.appendChild(infoElem);
                }
            });
            itemList.appendChild(card);
        });
        createCategoryPieChart();
    }
    
    function filterAndRender() {
        let filtered = window.foodRows || [];
        const selectedDate = dateSelect.value;
        const selectedCategory = categorySelect.value;
        if (selectedDate !== 'all') {
            filtered = filtered.filter(row => row.Purchase_Date === selectedDate);
        }
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(row => row.Category === selectedCategory);
        }
        renderItems(filtered);
    }
    
    dateSelect.addEventListener('change', filterAndRender);
    categorySelect.addEventListener('change', filterAndRender);
    
    // Initial render
    if (window.foodRows) {
        renderItems(window.foodRows);
    }
}

// Wait for data to be loaded before setting up filters
function initializeApp() {
    if (window.foodRows) {
        setupFilters();
    } else {
        // Wait for data to be loaded
        const checkData = setInterval(() => {
            if (window.foodRows) {
                setupFilters();
                clearInterval(checkData);
            }
        }, 100);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}