// Carte Blanche Archive Database & Calendar Logic

// 1. Core Episode Calculation Logic
function getFirstSundayOfApril(year) {
    let dt = new Date(year, 3, 1); // Month is 0-indexed, so 3 is April
    // Find the first Sunday (Sunday is 0 in JS getDay())
    while (dt.getDay() !== 0) {
        dt.setDate(dt.getDate() + 1);
    }
    return dt;
}

// Convert Date object to YYYY-MM-DD local string
function formatDate(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

// Check if date is a Sunday
function isSunday(date) {
    return date.getDay() === 0;
}

// Main calculation function
function getEpisodeInfo(dateObj) {
    if (!isSunday(dateObj)) {
        return null;
    }

    const startOfShow = new Date(1988, 7, 28); // 28 August 1988
    
    // Normalize dates to midnight to avoid timezone issues
    const targetDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const startOfShowNormalized = new Date(startOfShow.getFullYear(), startOfShow.getMonth(), startOfShow.getDate());

    if (targetDate < startOfShowNormalized) {
        return null; // Show hadn't started yet
    }

    // Determine Season
    let season = 1;
    let seasonStartDate = startOfShowNormalized;

    const firstSunday1989 = getFirstSundayOfApril(1989);
    if (targetDate >= firstSunday1989) {
        // Find which season it belongs to
        const targetYear = targetDate.getFullYear();
        const aprilStartCurrentYear = getFirstSundayOfApril(targetYear);
        
        let seasonYear = targetYear;
        if (targetDate < aprilStartCurrentYear) {
            seasonYear = targetYear - 1;
        }
        
        season = seasonYear - 1988 + 1;
        seasonStartDate = getFirstSundayOfApril(seasonYear);
    }

    // Calculate weeks/episodes
    const diffTime = Math.abs(targetDate - seasonStartDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const weeks = Math.round(diffDays / 7);
    
    let episode = weeks + 1;

    // Special duplicate case for Season 37:
    // "on 8 and 15 December 2024, the channel incorrectly aired Season 37 Episode 36 on both days."
    const dateStr = formatDate(targetDate);
    let isIncorrectAiring = false;

    if (season === 37) {
        const dec8_2024 = "2024-12-08";
        const dec15_2024 = "2024-12-15";
        
        if (dateStr === dec8_2024) {
            episode = 36;
        } else if (dateStr === dec15_2024) {
            episode = 36;
            isIncorrectAiring = true;
        } else if (targetDate > new Date(2024, 11, 15)) {
            // Subsequent episodes are shifted back by 1 because of the duplicate
            episode = weeks;
        }
    }

    return {
        season,
        episode,
        isIncorrectAiring,
        dateStr
    };
}

function getDateFromSeasonEpisode(season, episode) {
    if (season === 1) {
        // Start date: 28 August 1988
        const start = new Date(1988, 7, 28);
        start.setDate(start.getDate() + (episode - 1) * 7);
        return start;
    }
    const year = 1988 + season - 1;
    const start = getFirstSundayOfApril(year);
    
    if (season === 37) {
        if (episode < 36) {
            start.setDate(start.getDate() + (episode - 1) * 7);
            return start;
        } else if (episode === 36) {
            return new Date(2024, 11, 8); // 8 Dec 2024
        } else {
            start.setDate(start.getDate() + episode * 7);
            return start;
        }
    }
    start.setDate(start.getDate() + (episode - 1) * 7);
    return start;
}

// 2. Prepopulated Mock Database
const DEFAULT_DATABASE = {
    "1988-08-28": [
        {
            title: "Inaugural Broadcast: Land Claims",
            summary: "An investigation into the complex legal and social landscape of land claims under the changing political climate.",
            producer: "Ruda Landman"
        },
        {
            title: "Behind the Scenes of the New Show",
            summary: "A look at the concept of Carte Blanche and what viewers can expect from this new weekly investigative program.",
            producer: "Derek Watts"
        }
    ],
    "2024-12-08": [
        {
            title: "Gold Mafia Recalled",
            summary: "Following up on the gold smuggling syndicates and the laundering of illicit money through national borders.",
            producer: "Devi Sankaree Govender"
        },
        {
            title: "Municipal Water Crisis",
            summary: "A critical look at the failing infrastructure leading to dry taps across Gauteng's major metropolitan areas.",
            producer: "Joy Summers"
        }
    ],
    "2024-12-15": [
        {
            title: "Gold Mafia Recalled (Repeat)",
            summary: "Duplicate airing of the previous week's gold smuggling and money laundering investigation due to a transmission error.",
            producer: "Devi Sankaree Govender"
        },
        {
            title: "Municipal Water Crisis (Repeat)",
            summary: "Duplicate airing of Gauteng's water crisis investigation because of the incorrect episode playback.",
            producer: "Joy Summers"
        }
    ],
    "2026-08-16": [
        {
            title: "High-Tech Medical Fraud",
            summary: "Exposing private healthcare syndicates submitting fraudulent claims using advanced AI-generated patient reports.",
            producer: "John Webb"
        },
        {
            title: "The Battle for Green Hydrogen",
            summary: "An in-depth look at South Africa's ambitious green hydrogen projects and the local communities caught in the crossfire.",
            producer: "Macfarlane Moleli"
        }
    ]
};

// Generates placeholder stories for dates that don't have explicit stories in DB
function getPlaceholderStories(dateInfo) {
    if (!dateInfo) return [];
    
    // Generate deterministic stories based on the date
    const seed = dateInfo.season * 100 + dateInfo.episode;
    const producersList = ["Derek Watts", "Ruda Landman", "Devi Sankaree Govender", "John Webb", "Macfarlane Moleli", "Masa Kekana", "Claire Mawisa"];
    const topics = [
        "Environmental Crimes", "Local Government Corruption", "Crypto Scams Exposed", 
        "Wildlife Conservation Triumphs", "SAPS Undercover Ops", "Healthcare Scams", 
        "Energy Grid Failures", "Socio-Economic Pioneers", "Scientific Breakthroughs"
    ];
    
    const p1 = producersList[seed % producersList.length];
    const p2 = producersList[(seed + 3) % producersList.length];
    const t1 = topics[seed % topics.length];
    const t2 = topics[(seed + 4) % topics.length];

    return [
        {
            title: `Investigation: ${t1}`,
            summary: `A special Carte Blanche investigation into ${t1.toLowerCase()} and how it impacts ordinary citizens.`,
            producer: p1
        },
        {
            title: `Feature: ${t2}`,
            summary: `Exploring the hidden stories behind ${t2.toLowerCase()}, featuring interviews with key whistleblowers.`,
            producer: p2
        }
    ];
}

// 3. Database Manager with localStorage support
class EpisodeDatabase {
    constructor() {
        this.db = JSON.parse(localStorage.getItem('carte_blanche_db')) || DEFAULT_DATABASE;
    }

    save() {
        localStorage.setItem('carte_blanche_db', JSON.stringify(this.db));
    }

    getStories(dateStr) {
        if (this.db[dateStr]) {
            return this.db[dateStr];
        }
        // Fallback to placeholder generator
        const dParts = dateStr.split('-');
        const dateObj = new Date(dParts[0], dParts[1] - 1, dParts[2]);
        const info = getEpisodeInfo(dateObj);
        return getPlaceholderStories(info);
    }

    saveStories(dateStr, stories) {
        this.db[dateStr] = stories;
        this.save();
    }

    deleteEpisode(dateStr) {
        delete this.db[dateStr];
        this.save();
    }

    // Get list of all customized/known episodes for the database explorer
    getAllEpisodesList() {
        const list = [];
        
        // Add all dates from starting date to current date that are Sundays
        const start = new Date(1988, 7, 28);
        const end = new Date();
        end.setMonth(end.getMonth() + 1); // generate a bit into the future

        let current = new Date(start);
        while (current <= end) {
            if (isSunday(current)) {
                const info = getEpisodeInfo(current);
                if (info) {
                    const stories = this.getStories(info.dateStr);
                    list.push({
                        ...info,
                        stories
                    });
                }
            }
            current.setDate(current.getDate() + 1);
        }
        return list.reverse(); // Newest first
    }
}

const dbManager = new EpisodeDatabase();

// 4. UI Rendering and Control
let currentCalendarDate = new Date(); // Start at current date

function renderCalendar(year, month) {
    const monthYearTitle = document.getElementById('monthYearTitle');
    const calendarDaysGrid = document.getElementById('calendarDaysGrid');
    
    // Set header title
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthYearTitle.textContent = `${monthNames[month]} ${year}`;

    // Clear grid
    calendarDaysGrid.innerHTML = '';

    // Get first day of month and total days
    const firstDayIndex = new Date(year, month, 1).getDay();
    // Shift so Sunday is the last day or standard Sunday first? Let's use standard Sunday-first layout.
    // Sunday is index 0.
    
    const lastDay = new Date(year, month + 1, 0).getDate();
    const prevLastDay = new Date(year, month, 0).getDate();

    // Render preceding month days
    for (let i = firstDayIndex; i > 0; i--) {
        const prevDay = prevLastDay - i + 1;
        const cellDate = new Date(year, month - 1, prevDay);
        createCalendarCell(cellDate, false);
    }

    // Render current month days
    for (let i = 1; i <= lastDay; i++) {
        const cellDate = new Date(year, month, i);
        createCalendarCell(cellDate, true);
    }

    // Render succeeding month days to fill 42 cells (6 rows * 7 days)
    const totalCells = calendarDaysGrid.children.length;
    const remainingCells = 42 - totalCells;
    for (let i = 1; i <= remainingCells; i++) {
        const cellDate = new Date(year, month + 1, i);
        createCalendarCell(cellDate, false);
    }
}

function createCalendarCell(dateObj, isCurrentMonth) {
    const calendarDaysGrid = document.getElementById('calendarDaysGrid');
    const cell = document.createElement('div');
    cell.classList.add('calendar-cell');
    if (!isCurrentMonth) {
        cell.classList.add('different-month');
    }

    const dayNo = document.createElement('div');
    dayNo.classList.add('day-number');
    dayNo.textContent = dateObj.getDate();
    cell.appendChild(dayNo);

    // Check if Sunday
    if (isSunday(dateObj)) {
        cell.classList.add('sunday');
        const episodeInfo = getEpisodeInfo(dateObj);
        
        if (episodeInfo) {
            cell.classList.add('has-episode');
            
            const badge = document.createElement('span');
            badge.classList.add('episode-badge');
            badge.textContent = `S${episodeInfo.season} E${episodeInfo.episode}`;
            cell.appendChild(badge);

            if (episodeInfo.isIncorrectAiring) {
                cell.classList.add('special-incorrect');
                const incorrectBadge = document.createElement('span');
                incorrectBadge.classList.add('special-badge');
                incorrectBadge.textContent = "INCORRECT AIRING";
                cell.appendChild(incorrectBadge);
            }

            // Preview stories
            const stories = dbManager.getStories(episodeInfo.dateStr);
            if (stories.length > 0) {
                const preview = document.createElement('div');
                preview.classList.add('stories-preview');
                preview.textContent = stories.map(s => s.title).join(', ');
                cell.appendChild(preview);
            }

            // Click event to open details/edit
            cell.addEventListener('click', () => {
                openEpisodeDetails(episodeInfo.dateStr);
            });
        }
    }

    calendarDaysGrid.appendChild(cell);
}

// Search and Database view renderer
function renderDatabaseTable() {
    const query = document.getElementById('searchQuery').value.toLowerCase();
    const filterSeason = document.getElementById('filterSeason').value;
    const tableBody = document.getElementById('dbTableBody');
    
    tableBody.innerHTML = '';
    const allEpisodes = dbManager.getAllEpisodesList();
    document.getElementById('totalEpisodesBadge').textContent = `Total Episodes: ${allEpisodes.length}`;

    let filtered = allEpisodes.filter(ep => {
        // Season filter
        if (filterSeason && ep.season.toString() !== filterSeason) {
            return false;
        }

        // Search text query
        if (query) {
            const matchDate = ep.dateStr.includes(query);
            const matchSeasonEp = `s${ep.season}e${ep.episode}`.includes(query) || `season ${ep.season}`.includes(query);
            const matchStories = ep.stories.some(s => 
                s.title.toLowerCase().includes(query) || 
                s.summary.toLowerCase().includes(query) || 
                s.producer.toLowerCase().includes(query)
            );
            return matchDate || matchSeasonEp || matchStories;
        }

        return true;
    });

    // Populate table
    if (filtered.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="5" class="no-results">No episodes found matching search criteria.</td>`;
        tableBody.appendChild(row);
        return;
    }

    filtered.forEach(ep => {
        const row = document.createElement('tr');
        
        let incorrectAiringTag = ep.isIncorrectAiring 
            ? `<br><span class="badge badge-gold" style="margin-top:0.25rem;">Incorrect Airing (Duplicate)</span>`
            : '';

        let storiesHTML = ep.stories.map(s => `
            <div class="story-item">
                <div class="story-header">
                    <span>${escapeHTML(s.title)}</span>
                    <span class="story-producer">Producer: ${escapeHTML(s.producer)}</span>
                </div>
                <div class="story-summary">${escapeHTML(s.summary)}</div>
            </div>
        `).join('');

        row.innerHTML = `
            <td><strong>${ep.dateStr}</strong>${incorrectAiringTag}</td>
            <td><span class="badge badge-blue">Season ${ep.season}</span></td>
            <td><span class="badge badge-gold">Episode ${ep.episode}</span></td>
            <td>
                <div class="stories-list">
                    ${storiesHTML || '<em>No stories recorded.</em>'}
                </div>
            </td>
            <td>
                <button class="btn btn-secondary" onclick="openEpisodeDetails('${ep.dateStr}')">Edit / Details</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// 5. Modal and Story Editor
let activeEditingDate = null;

function openEpisodeDetails(dateStr) {
    activeEditingDate = dateStr;
    const dParts = dateStr.split('-');
    const dateObj = new Date(dParts[0], dParts[1] - 1, dParts[2]);
    const info = getEpisodeInfo(dateObj);
    const stories = dbManager.getStories(dateStr);

    document.getElementById('modalTitle').textContent = `Episode Details: ${dateStr} (S${info.season} E${info.episode})`;
    
    const container = document.getElementById('storiesEditorContainer');
    container.innerHTML = '';

    stories.forEach((story, index) => {
        addStoryFormCard(story.title, story.summary, story.producer);
    });

    if (stories.length === 0) {
        container.innerHTML = '<p class="no-stories-msg text-center" style="color:var(--text-light); padding:1rem;">No stories configured for this episode yet.</p>';
    }

    document.getElementById('episodeDetailModal').classList.add('active');
}

function addStoryFormCard(title = '', summary = '', producer = '') {
    const container = document.getElementById('storiesEditorContainer');
    
    // Remove no-stories placeholder message if present
    const noStoriesMsg = container.querySelector('.no-stories-msg');
    if (noStoriesMsg) noStoriesMsg.remove();

    const card = document.createElement('div');
    card.classList.add('story-editor-card');
    card.innerHTML = `
        <button class="delete-story-btn" onclick="this.parentElement.remove();">Remove Story</button>
        <div class="form-group">
            <label>Story Title</label>
            <input type="text" class="form-control story-title-input" value="${escapeHTML(title)}" required>
        </div>
        <div class="form-group">
            <label>Producer(s)</label>
            <input type="text" class="form-control story-producer-input" value="${escapeHTML(producer)}" placeholder="e.g. Derek Watts" required>
        </div>
        <div class="form-group">
            <label>Short Summary</label>
            <textarea class="form-control story-summary-input" rows="2" required>${escapeHTML(summary)}</textarea>
        </div>
    `;
    container.appendChild(card);
}

function saveEpisodeChanges() {
    if (!activeEditingDate) return;

    const cards = document.querySelectorAll('.story-editor-card');
    const stories = [];

    cards.forEach(card => {
        const title = card.querySelector('.story-title-input').value.trim();
        const producer = card.querySelector('.story-producer-input').value.trim();
        const summary = card.querySelector('.story-summary-input').value.trim();

        if (title || producer || summary) {
            stories.push({ title, producer, summary });
        }
    });

    dbManager.saveStories(activeEditingDate, stories);
    closeModal();
    
    // Refresh both views
    renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
    renderDatabaseTable();
}

function closeModal() {
    document.getElementById('episodeDetailModal').classList.remove('active');
    activeEditingDate = null;
}

// Season filter options populator
function populateSeasonFilter() {
    const select = document.getElementById('filterSeason');
    select.innerHTML = '<option value="">All Seasons</option>';
    
    const currentYear = new Date().getFullYear();
    const maxSeason = currentYear - 1988 + 2; // buffer

    for (let s = 1; s <= maxSeason; s++) {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = `Season ${s}`;
        select.appendChild(opt);
    }
}

function parseLineupCell(val) {
    if (!val) return null;
    const cellStr = val.toString().trim();
    
    // Skip common non-story header/comment rows
    const skipKeywords = [
        'credit', 'weekend', 'segments', 'prerecord', 'live', 'leave', 'away', 
        'christmas', 'special', 'obit', 'background', 'intro', 'discussion'
    ];
    if (skipKeywords.some(k => cellStr.toLowerCase().includes(k)) && !cellStr.includes('-') && !cellStr.includes('|')) {
        return null;
    }
    
    let content = cellStr;
    let title = cellStr;
    let rest = "";
    
    if (cellStr.includes('|')) {
        const parts = cellStr.split('|');
        content = parts[parts.length - 1].trim();
    }
    
    if (content.includes('-')) {
        const splitDash = content.split('-');
        title = splitDash[0].trim();
        rest = splitDash.slice(1).join('-').trim();
    }
    
    let producer = "Carte Blanche Team";
    let presenter = "";
    let duration = "";
    
    const durMatch = rest.match(/\((\d+)(?::\d+)?\)/);
    if (durMatch) {
        duration = durMatch[1] + " mins";
        const durIndex = rest.indexOf(durMatch[0]);
        const prodPart = rest.substring(0, durIndex).trim();
        const presPart = rest.substring(durIndex + durMatch[0].length).trim();
        
        if (prodPart) producer = prodPart;
        if (presPart) presenter = presPart;
    } else {
        if (rest) producer = rest;
    }
    
    let summary = `Investigative report on '${title}'.`;
    if (presenter) summary += ` Presented by ${presenter}.`;
    if (duration) summary += ` Duration: ${duration}.`;
    
    return {
        title: title,
        producer: producer,
        summary: summary
    };
}

function exportDatabase() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dbManager.db, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "carte_blanche_db.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

// 6. Navigation and Setup
document.addEventListener('DOMContentLoaded', () => {
    // Nav view toggle
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    // Calendar Navigation
    document.getElementById('prevMonthBtn').addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
    });

    document.getElementById('nextMonthBtn').addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
    });

    document.getElementById('todayBtn').addEventListener('click', () => {
        currentCalendarDate = new Date();
        renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
    });

    // Database Filters
    document.getElementById('searchQuery').addEventListener('input', renderDatabaseTable);
    document.getElementById('filterSeason').addEventListener('change', renderDatabaseTable);

    // Import Handler
    document.getElementById('importFileInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        const extension = file.name.split('.').pop().toLowerCase();

        if (extension === 'json') {
            reader.onload = (event) => {
                try {
                    const importedData = JSON.parse(event.target.result);
                    processImportJSON(importedData);
                } catch (err) {
                    alert('Error parsing JSON: ' + err.message);
                }
            };
            reader.readAsText(file);
        } else if (extension === 'xlsx' || extension === 'xls' || extension === 'csv') {
            if (!window.XLSX) {
                alert('Excel parser library (SheetJS) is not loaded. Please make sure you have internet access to fetch SheetJS from CDN.');
                return;
            }
            reader.onload = (event) => {
                try {
                    const data = new Uint8Array(event.target.result);
                    const workbook = XLSX.read(data, {type: 'array'});
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    
                    // Parse as raw 2D array (header: 1) to avoid index shifting and automatic header extraction bugs
                    const rawRows = XLSX.utils.sheet_to_json(worksheet, {header: 1});
                    if (!rawRows || rawRows.length === 0) {
                        alert("The uploaded spreadsheet is empty.");
                        return;
                    }

                    // Check if it is a transposed master lineup layout
                    // We check if Row 3 contains Sxx EPxx values in some cells.
                    let isTransposed = false;
                    const range = XLSX.utils.decode_range(worksheet['!ref']);
                    
                    // Look at Row 3 (index 2) for Sxx EPxx strings
                    for (let C = range.s.c; C <= range.e.c; C++) {
                        const cell = worksheet[XLSX.utils.encode_cell({r: 2, c: C})];
                        if (cell && cell.v && typeof cell.v === 'string' && /S\d+\s*EP/i.test(cell.v)) {
                            isTransposed = true;
                            break;
                        }
                    }

                    if (isTransposed) {
                        const dbToMerge = {};
                        let importedStoriesCount = 0;

                        for (let C = range.s.c; C <= range.e.c; C++) {
                            const colLetter = XLSX.utils.encode_col(C);
                            const epCell = worksheet[colLetter + '3'];
                            const epStr = epCell ? epCell.v : null;
                            if (!epStr) continue;

                            const dateCell = worksheet[colLetter + '7'];
                            const dateVal = dateCell ? dateCell.v : null;
                            
                            let resolvedDate = null;
                            if (dateVal) {
                                if (typeof dateVal === 'number') {
                                    try {
                                        resolvedDate = new Date(Math.round((dateVal - 25569) * 86400 * 1000));
                                    } catch (e) {}
                                } else {
                                    resolvedDate = new Date(dateVal);
                                }
                            }

                            if (!resolvedDate || isNaN(resolvedDate.getTime())) {
                                if (typeof epStr === 'string') {
                                    const match = epStr.match(/S(\d+)\s*EP\s*(\d+)/i);
                                    if (match) {
                                        const season = parseInt(match[1]);
                                        const episode = parseInt(match[2]);
                                        resolvedDate = getDateFromSeasonEpisode(season, episode);
                                    }
                                }
                            }

                            if (!resolvedDate || isNaN(resolvedDate.getTime())) continue;

                            const dateKey = formatDate(resolvedDate);

                            // Scan story rows starting from Row 8 onwards
                            for (let R = 8; R <= range.e.r + 1; R++) {
                                const cell = worksheet[colLetter + R];
                                const cellVal = cell ? cell.v : null;
                                if (!cellVal) continue;

                                const parsed = parseLineupCell(cellVal);
                                if (parsed) {
                                    if (!dbToMerge[dateKey]) {
                                        dbToMerge[dateKey] = [];
                                    }
                                    dbToMerge[dateKey].push(parsed);
                                    importedStoriesCount++;
                                }
                            }
                        }

                        processImportJSON(dbToMerge);
                        alert(`Import successful!\n\nParsed transposed Lineups Master sheet:\n• Imported: ${importedStoriesCount} stories`);
                        return;
                    }

                    // Standard tabular layout (columns are fields, rows are stories)
                    const headers = rawRows[0] || [];
                    const findColIdx = (patterns) => {
                        return headers.findIndex(h => {
                            if (!h) return false;
                            const cleanH = h.toString().toLowerCase().trim();
                            return patterns.some(p => cleanH.includes(p));
                        });
                    };

                    const seasonCol = findColIdx(['season', 's', 'se#', 'seno']);
                    const episodeCol = findColIdx(['episode', 'ep', 'e', 'ep#', 'epno']);
                    const titleCol = findColIdx(['title', 'story', 'name', 'headline']);
                    const summaryCol = findColIdx(['summary', 'desc', 'synopsis', 'abstract', 'content']);
                    const producerCol = findColIdx(['producer', 'by', 'reporter', 'crew', 'author']);
                    const dateCol = findColIdx(['date', 'air', 'time']);

                    if (seasonCol === -1 || episodeCol === -1) {
                        alert(`No stories were imported.\n\n` + 
                              `We found these column headers: [${headers.filter(Boolean).join(', ')}]\n\n` +
                              `Please make sure your Excel sheet has columns containing the words "Season" and "Episode".`);
                        return;
                    }

                    const dbToMerge = {};
                    let importedStoriesCount = 0;
                    let ignoredRowsCount = 0;

                    for (let rIdx = 1; rIdx < rawRows.length; rIdx++) {
                        const row = rawRows[rIdx];
                        if (!row || row.length === 0) continue;

                        const seasonVal = row[seasonCol];
                        const episodeVal = row[episodeCol];
                        const titleVal = titleCol !== -1 ? row[titleCol] : null;
                        const summaryVal = summaryCol !== -1 ? row[summaryCol] : null;
                        const producerVal = producerCol !== -1 ? row[producerCol] : null;
                        const dateVal = dateCol !== -1 ? row[dateCol] : null;

                        if (seasonVal === undefined || seasonVal === null || episodeVal === undefined || episodeVal === null) {
                            ignoredRowsCount++;
                            continue;
                        }

                        const season = parseInt(seasonVal.toString().replace(/[^0-9]/g, ''));
                        const episode = parseInt(episodeVal.toString().replace(/[^0-9]/g, ''));
                        if (isNaN(season) || isNaN(episode)) {
                            ignoredRowsCount++;
                            continue;
                        }

                        let resolvedDate = null;
                        if (dateVal) {
                            if (typeof dateVal === 'number') {
                                resolvedDate = new Date(Math.round((dateVal - 25569) * 86400 * 1000));
                            } else {
                                resolvedDate = new Date(dateVal);
                            }
                        }

                        if (!resolvedDate || isNaN(resolvedDate.getTime())) {
                            resolvedDate = getDateFromSeasonEpisode(season, episode);
                        }

                        const dateKey = formatDate(resolvedDate);
                        if (!dbToMerge[dateKey]) {
                            dbToMerge[dateKey] = [];
                        }

                        const title = titleVal ? titleVal.toString().trim() : `Story ${dbToMerge[dateKey].length + 1}`;
                        const summary = summaryVal ? summaryVal.toString().trim() : '';
                        const producer = producerVal ? producerVal.toString().trim() : '';

                        dbToMerge[dateKey].push({ title, summary, producer });
                        importedStoriesCount++;

                        // Special duplicate mapping for S37 E36
                        if (season === 37 && episode === 36 && dateKey === "2024-12-08") {
                            const dupKey = "2024-12-15";
                            if (!dbToMerge[dupKey]) {
                                dbToMerge[dupKey] = [];
                            }
                            dbToMerge[dupKey].push({
                                title: title + " (Repeat)",
                                summary: summary + " (Incorrect duplicate airing)",
                                producer: producer
                            });
                            importedStoriesCount++;
                        }
                    }

                    processImportJSON(dbToMerge);
                    alert(`Import successful!\n\n` +
                          `• Imported: ${importedStoriesCount} stories\n` +
                          `• Ignored/Skipped rows: ${ignoredRowsCount}\n` +
                          `• Detected columns: ${headers.filter(Boolean).join(', ')}`);
                } catch (err) {
                    alert('Error parsing Excel/CSV: ' + err.message);
                }
            };
            reader.readAsArrayBuffer(file);
        } else {
            alert('Unsupported file format. Please upload .json, .csv, .xlsx, or .xls');
        }
    });

    function processImportJSON(importedData) {
        if (importedData === null || typeof importedData !== 'object') {
            alert('Invalid data format.');
            return;
        }

        // Check if this is the Stories Copy Hub parsed_stories.json format (an array of story objects)
        if (Array.isArray(importedData) && importedData.length > 0 && importedData[0].txDate) {
            copyHubData = importedData;
            mergeCopyHubData();
            alert(`Stories Copy Hub data successfully imported and merged!`);
            return;
        }

        for (const dateKey in importedData) {
            if (Array.isArray(importedData[dateKey])) {
                const validStories = importedData[dateKey].filter(s => s && typeof s.title === 'string');
                if (validStories.length > 0) {
                    dbManager.db[dateKey] = validStories;
                }
            }
        }

        dbManager.save();
        alert('Database successfully imported!');
        renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
        renderDatabaseTable();
    }

    let copyHubData = [];

    async function fetchCopyHubData() {
        const urls = [
            '../CB Socials/parsed_stories.json',
            'https://carteblanchetv.github.io/CB-Socials/parsed_stories.json'
        ];

        for (const url of urls) {
            try {
                const response = await fetch(url);
                if (response.ok) {
                    copyHubData = await response.json();
                    console.log(`Successfully fetched copy data from ${url}`);
                    mergeCopyHubData();
                    break;
                }
            } catch (e) {
                console.log(`Failed to fetch from ${url}:`, e.message);
            }
        }
    }

    function mergeCopyHubData() {
        if (!copyHubData || copyHubData.length === 0) return;

        let mergedCount = 0;
        const months = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
        };

        copyHubData.forEach(item => {
            if (!item.txDate || !item.title || !item.copyVersions || item.copyVersions.length === 0) return;
            
            const parts = item.txDate.trim().split(/\s+/);
            if (parts.length !== 3) return;
            const day = parseInt(parts[0]);
            const month = months[parts[1].toLowerCase().substring(0, 3)];
            const year = parseInt(parts[2]);
            if (isNaN(day) || month === undefined || isNaN(year)) return;
            
            const dateObj = new Date(year, month, day);
            const dateKey = formatDate(dateObj);
            
            // Fetch stories using the database manager (which falls back to generating placeholder rows if empty)
            const stories = dbManager.getStories(dateKey);
            if (stories && stories.length > 0) {
                let isModified = false;
                stories.forEach(story => {
                    const dbTitle = story.title.toLowerCase().replace(/[^a-z0-9]/g, '');
                    const hubTitle = item.title.toLowerCase().replace(/[^a-z0-9]/g, '');
                    
                    if (dbTitle.includes(hubTitle) || hubTitle.includes(dbTitle)) {
                        story.summary = item.copyVersions[0];
                        isModified = true;
                        mergedCount++;
                    }
                });

                if (isModified) {
                    // Save back to the persistent store
                    dbManager.db[dateKey] = stories;
                }
            }
        });

        if (mergedCount > 0) {
            console.log(`Merged ${mergedCount} stories from Stories Copy Hub!`);
            dbManager.save();
            
            const indicator = document.getElementById('copyHubStatus');
            if (indicator) {
                indicator.style.display = 'inline-block';
                indicator.textContent = `Stories Copy Hub Linked (${mergedCount} merged)`;
            }
            
            renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
            renderDatabaseTable();
        }
    }

    // Initial render
    populateSeasonFilter();
    renderCalendar(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth());
    renderDatabaseTable();
    
    // Fetch copy hub data in background
    fetchCopyHubData();
});
