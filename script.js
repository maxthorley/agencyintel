// Reliable Free Proxy for "Vibe Coding"
const proxy = "https://api.allorigins.win/get?url=";

const companies = {
    all: "WPP+OR+Omnicom+OR+Publicis+Groupe+OR+Dentsu+OR+Havas",
    WPP: "WPP+PLC+Advertising",
    Omnicom: "Omnicom+Group",
    Publicis: "Publicis+Groupe",
    Dentsu: "Dentsu+Group",
    Havas: "Havas+Group+Vivendi"
};

async function fetchNews(companyKey = 'all') {
    const grid = document.getElementById('news-grid');
    grid.innerHTML = '<div class="loader">>> HIJACKING_FREE_SATELLITE_FEED...</div>';
    
    const query = companies[companyKey];
    // Google News RSS URL
    const googleNewsRss = `https://news.google.com/rss/search?q=${query}&hl=en-US&gl=US&ceid=US:en`;
    
    try {
        // Fetching through AllOrigins to bypass CORS
        const response = await fetch(`${proxy}${encodeURIComponent(googleNewsRss)}`);
        const data = await response.json();
        
        // Google News returns XML, so we need to parse it
        const parser = new DOMParser();
        const xml = parser.parseFromString(data.contents, "text/xml");
        const items = Array.from(xml.querySelectorAll("item"));

        if (items.length > 0) {
            // 1. Map XML to clean objects
            let articles = items.map(item => ({
                title: item.querySelector("title").textContent,
                link: item.querySelector("link").textContent,
                pubDate: new Date(item.querySelector("pubDate").textContent),
                description: item.querySelector("description").textContent
            }));

            // 2. Rank by most recent
            articles.sort((a, b) => b.pubDate - a.pubDate);

            // 3. Limit to 30
            renderArticles(articles.slice(0, 30));
        } else {
            grid.innerHTML = '<div class="loader">>> NO_DATA_FOUND_ON_THIS_FREQUENCY</div>';
        }
    } catch (error) {
        console.error(error);
        grid.innerHTML = '<div class="loader">>> CONNECTION_FAILED: BROWSER_BLOCKING_STREAM</div>';
    }
}

function renderArticles(articles) {
    const grid = document.getElementById('news-grid');
    grid.innerHTML = '';
    
    articles.forEach((art, index) => {
        const titleParts = art.title.split(' - ');
        const displayTitle = titleParts[0];
        const sourceName = titleParts[1] || "GLOBAL_INTEL";
        const rank = (index + 1).toString().padStart(2, '0');

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-tag">RANK_${rank} // ${sourceName}</div>
            <h3 class="card-title"><a href="${art.link}" target="_blank">>> ${displayTitle}</a></h3>
            <div class="card-meta">
                STAMP: ${art.pubDate.toLocaleDateString()} @ ${art.pubDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
        `;
        grid.appendChild(card);
    });
}

// Event listeners for your buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        fetchNews(e.target.dataset.company);
    });
});

// Initial scan
fetchNews();