// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // Token configuration - UPDATE THIS WHEN YOU HAVE YOUR TOKEN
    const TOKEN_ADDRESS = '4GVpTfgHeiH3XAAq6ReZj9SenrtkK22ag3v4FMXbbonk'; // Replace with your token address
    const API_KEY = '348115ea-b619-4a5e-a035-38d79e8fc4d3';
    
    // Get elements
    const hamburgerIcon = document.querySelector('.hamburger-icon');
    const sidebar = document.querySelector('.sidebar');
    const sidebarLinks = document.querySelectorAll('.sidebar-links a');
    const sections = document.querySelectorAll('section');

    // Handle hamburger icon visibility
    if (hamburgerIcon && sidebar) {
        // Hide hamburger when hovering over it (with delay to let CSS work)
        hamburgerIcon.addEventListener('mouseenter', () => {
            setTimeout(() => {
                hamburgerIcon.classList.add('hidden');
            }, 100); // Delay to let sidebar appear first
        });

        // Hide hamburger when hovering over sidebar
        sidebar.addEventListener('mouseenter', () => {
            hamburgerIcon.classList.add('hidden');
        });

        // Show hamburger when leaving sidebar
        sidebar.addEventListener('mouseleave', () => {
            hamburgerIcon.classList.remove('hidden');
        });
    }

    // Fetch token data from Solana Tracker API
    async function fetchTokenData() {
        // Skip API call if no token address set
        if (TOKEN_ADDRESS === 'YOUR_UNFAZED_TOKEN_ADDRESS_HERE') {
            updateTokenStatsPlaceholder();
            return;
        }

        try {
            const response = await fetch(`https://api.solanatracker.io/tokens/${TOKEN_ADDRESS}`, {
                method: 'GET',
                headers: {
                    'x-api-key': API_KEY,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            updateTokenStats(data);
        } catch (error) {
            console.error('Error fetching token data:', error);
            updateTokenStatsError();
        }
    }

    // Update token stats in the DOM
    function updateTokenStats(data) {
        const marketCapElements = document.querySelectorAll('[data-stat="market-cap"]');
        const priceChangeElements = document.querySelectorAll('[data-stat="price-change"]');
        const holdersElements = document.querySelectorAll('[data-stat="holders"]');

        // Market Cap
        const marketCap = data.pools?.[0]?.marketCap?.usd;
        if (marketCap !== undefined) {
            marketCapElements.forEach(el => {
                el.textContent = `$${formatNumber(marketCap)}`;
                el.classList.remove('loading');
            });
        }

        // 24h Price Change
        const priceChange = data.events?.["24h"]?.priceChangePercentage;
        if (priceChange !== undefined) {
            const formattedChange = `${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%`;
            priceChangeElements.forEach(el => {
                el.textContent = formattedChange;
                el.classList.remove('loading');
                
                // Add color based on positive/negative
                if (priceChange >= 0) {
                    el.classList.add('positive');
                    el.classList.remove('negative');
                } else {
                    el.classList.add('negative');
                    el.classList.remove('positive');
                }
            });
        }

        // Holders
        const holders = data.holders;
        if (holders !== undefined) {
            holdersElements.forEach(el => {
                el.textContent = formatNumber(holders);
                el.classList.remove('loading');
            });
        }
    }

    // Update with placeholder text when no token set
    function updateTokenStatsPlaceholder() {
        const marketCapElements = document.querySelectorAll('[data-stat="market-cap"]');
        const priceChangeElements = document.querySelectorAll('[data-stat="price-change"]');
        const holdersElements = document.querySelectorAll('[data-stat="holders"]');

        marketCapElements.forEach(el => el.textContent = 'Coming Soon');
        priceChangeElements.forEach(el => el.textContent = 'Coming Soon');
        holdersElements.forEach(el => el.textContent = 'Coming Soon');
    }

    // Handle API errors
    function updateTokenStatsError() {
        const allStatElements = document.querySelectorAll('[data-stat]');
        allStatElements.forEach(el => {
            el.textContent = 'Error';
            el.classList.add('loading');
        });
    }

    // Format numbers for display
    function formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(2) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(2) + 'K';
        }
        return num.toLocaleString();
    }

    // Initial fetch and setup auto-refresh every 30 seconds
    fetchTokenData();
    setInterval(fetchTokenData, 30000);

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Active link highlighting
    function highlightActiveLink() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        sidebarLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', highlightActiveLink);

    // Fade in animation on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });

    // Counter animation for stats
    function animateCounter(element, target) {
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target.toLocaleString();
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current).toLocaleString();
            }
        }, 30);
    }

    // Trigger counter animation when stats section is visible
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumbers = entry.target.querySelectorAll('.stat-number');
                statNumbers.forEach(stat => {
                    const text = stat.textContent;
                    if (text.includes('5000+')) {
                        animateCounter(stat, 5000);
                        stat.textContent = '5000+';
                    } else if (text.includes('100%')) {
                        animateCounter(stat, 100);
                        stat.textContent = '100%';
                    } else if (text.includes('24/7')) {
                        // Keep 24/7 as is - no animation needed
                        stat.textContent = '24/7';
                    }
                });
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }
// Copy Contract Address
const contractAddressElement = document.getElementById('contract-address');

if (contractAddressElement) {
    const originalText = contractAddressElement.textContent;

    contractAddressElement.addEventListener('click', () => {
        // Extract the address part from the text "CA: TBA"
        const address = originalText.split(': ')[1];

        navigator.clipboard.writeText(address).then(() => {
            // Give user feedback that copy was successful
            contractAddressElement.textContent = 'Copied!';
            setTimeout(() => {
                contractAddressElement.textContent = originalText;
            }, 2000); // Revert back to original text after 2 seconds
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    });
}

});