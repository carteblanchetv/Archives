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
            "title": "Inaugural Broadcast: Land Claims",
            "summary": "An investigation into the complex legal and social landscape of land claims under the changing political climate.",
            "producer": "Ruda Landman"
        },
        {
            "title": "Behind the Scenes of the New Show",
            "summary": "A look at the concept of Carte Blanche and what viewers can expect from this new weekly investigative program.",
            "producer": "Derek Watts"
        }
    ],
    "2024-12-08": [
        {
            "title": "Gold Mafia Recalled",
            "summary": "Following up on the gold smuggling syndicates and the laundering of illicit money through national borders.",
            "producer": "Devi Sankaree Govender"
        },
        {
            "title": "Municipal Water Crisis",
            "summary": "A critical look at the failing infrastructure leading to dry taps across Gauteng's major metropolitan areas.",
            "producer": "Joy Summers"
        }
    ],
    "2024-12-15": [
        {
            "title": "Gold Mafia Recalled (Repeat)",
            "summary": "Duplicate airing of the previous week's gold smuggling and money laundering investigation due to a transmission error.",
            "producer": "Devi Sankaree Govender"
        },
        {
            "title": "Municipal Water Crisis (Repeat)",
            "summary": "Duplicate airing of Gauteng's water crisis investigation because of the incorrect episode playback.",
            "producer": "Joy Summers"
        }
    ],
    "2026-08-30": [
        {
            "title": "Justice Delayed",
            "summary": "Investigative report on 'Justice Delayed'. Presented by Lourensa. Duration: 10.",
            "producer": "Mart-Marie"
        },
        {
            "title": "Licensed to Trade",
            "summary": "Investigative report on 'Licensed to Trade'. Presented by Macfarlane. Duration: 10.",
            "producer": "Carol"
        },
        {
            "title": "Saving Joburg",
            "summary": "Investigative report on 'Saving Joburg'. Presented by Claire. Duration: 10.",
            "producer": "Sinethemba"
        }
    ],
    "2026-08-23": [
        {
            "title": "Black Belt Betrayal (Karate SA)",
            "summary": "Investigative report on 'Black Belt Betrayal (Karate SA)'. Presented by Masa. Duration: 10.",
            "producer": "Latashia"
        },
        {
            "title": "Opposing Mining Cost",
            "summary": "Investigative report on 'Opposing Mining Cost'. Presented by Govan. Duration: 10.",
            "producer": "Jabulile"
        },
        {
            "title": "Children of the Moon",
            "summary": "Investigative report on 'Children of the Moon'. Presented by Masa. Duration: 10:03.",
            "producer": "Annalise"
        },
        {
            "title": "Treasure Valley",
            "summary": "Investigative report on 'Treasure Valley'. Presented by Govan. Duration: 5:50.",
            "producer": "Anina"
        }
    ],
    "2026-08-16": [
        {
            "title": "Don't Ask",
            "summary": "A controversial office lease. Expensive international travel. Questions raised in Parliament. This story begins with an investigation into allegations of financial mismanagement and mandate failures in an organisation intended to serve the youth. But it doesn\u2019t end there. Because when an investigative journalist began to ask questions, she was served with a protection order. And she\u2019s not the only one facing legal action for a story that powerful people don\u2019t want pursued. Is legislation intended to protect the vulnerable being used to discourage legitimate inquiries? And is it derailing public accountability? We pick up where others were forced to stop.",
            "producer": "Harri Vithi"
        },
        {
            "title": "Comrades Fight Club",
            "summary": "Investigative report on 'Comrades Fight Club'. Presented by Macfarlane. Duration: 12:08.",
            "producer": "Joy"
        },
        {
            "title": "Old Vines, New Roots",
            "summary": "In one of wine\u2019s oldest spiritual homes, innovation is arriving from an unexpected place. Spain\u2019s Rioja vineyards date back to the time of Ancient Rome: methods passed and reputations built over generations. But as a quiet revolution sweeps the industry, a Swartland-born winemaker is breathing new life into these ancient vines. Spontaneous fermentation, minimal intervention, wines that tell the story of the soil beneath them: he\u2019s one of the region\u2019s boldest new voices, and he speaks with a South African accent.",
            "producer": "Nickolaus Bauer"
        },
        {
            "title": "TFU Kirstenbosch (3:19)",
            "summary": "Investigative report on 'TFU Kirstenbosch (3:19)'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Para",
            "summary": "Investigative report on 'Para'. Presented by Erin. Duration: 10.",
            "producer": "motoring 2 - Floris"
        },
        {
            "title": "Village of Witches",
            "summary": "Investigative report on 'Village of Witches'. Presented by Claire. Duration: 10.",
            "producer": "Busisiwe"
        },
        {
            "title": "Malaika Orphanage",
            "summary": "Investigative report on 'Malaika Orphanage'. Presented by Claire. Duration: 10/12.",
            "producer": "Sebe"
        },
        {
            "title": "Rapist Surfer",
            "summary": "Investigative report on 'Rapist Surfer'. Presented by Catherine. Duration: 10.",
            "producer": "Latashia"
        },
        {
            "title": "Death on a List",
            "summary": "Investigative report on 'Death on a List'. Presented by Macfarlane. Duration: 10.",
            "producer": "Marion"
        },
        {
            "title": "The Road Home",
            "summary": "Investigative report on 'The Road Home'. Presented by Claire. Duration: 10.",
            "producer": "Kate"
        },
        {
            "title": "Treasure Valley",
            "summary": "Investigative report on 'Treasure Valley'. Presented by Govan. Duration: 5:50.",
            "producer": "Anina"
        },
        {
            "title": "Medicinal Dope Factory",
            "summary": "Investigative report on 'Medicinal Dope Factory'. Presented by Erin. Duration: 10.",
            "producer": "Liz"
        },
        {
            "title": "Digital Mercenaries",
            "summary": "Investigative report on 'Digital Mercenaries'.",
            "producer": "Marion"
        },
        {
            "title": "Black Belt Betrayal (Karate SA)",
            "summary": "Investigative report on 'Black Belt Betrayal (Karate SA)'. Presented by Masa. Duration: 10.",
            "producer": "Latashia"
        },
        {
            "title": "Opposing Mining Cost",
            "summary": "Investigative report on 'Opposing Mining Cost'. Presented by Govan. Duration: 10.",
            "producer": "Jabulile"
        },
        {
            "title": "Licensed to Trade",
            "summary": "Investigative report on 'Licensed to Trade'. Presented by Macfarlane. Duration: 10.",
            "producer": "Carol"
        },
        {
            "title": "Children of the Moon",
            "summary": "Investigative report on 'Children of the Moon'. Presented by Masa. Duration: 10.",
            "producer": "Annalise"
        },
        {
            "title": "Dungeons",
            "summary": "Investigative report on 'Dungeons'. Duration: 10.",
            "producer": "Liz"
        },
        {
            "title": "Missing to Murder",
            "summary": "Investigative report on 'Missing to Murder'. Presented by Govan. Duration: 10.",
            "producer": "Beth"
        },
        {
            "title": "Justice Delayed",
            "summary": "Investigative report on 'Justice Delayed'. Presented by Lourensa. Duration: 10.",
            "producer": "Mart-Marie"
        },
        {
            "title": "Saving Joburg",
            "summary": "Investigative report on 'Saving Joburg'.",
            "producer": "Sinethemba Claire"
        },
        {
            "title": "War Without End",
            "summary": "Investigative report on 'War Without End'.",
            "producer": "Leigh-Anne"
        },
        {
            "title": "The Price of Paradise",
            "summary": "Investigative report on 'The Price of Paradise'.",
            "producer": "Harri"
        },
        {
            "title": "COJ City Syndicate",
            "summary": "Investigative report on 'COJ City Syndicate'.",
            "producer": "Sasha"
        },
        {
            "title": "Nuclear Again?",
            "summary": "Investigative report on 'Nuclear Again?'.",
            "producer": "Joy"
        },
        {
            "title": "Inside an Elephant",
            "summary": "Investigative report on 'Inside an Elephant'.",
            "producer": "Marion"
        },
        {
            "title": "I will build my church on fear",
            "summary": "Investigative report on 'I will build my church on fear'.",
            "producer": "Sinethemba"
        },
        {
            "title": "Sardine Run Pillage",
            "summary": "Investigative report on 'Sardine Run Pillage'.",
            "producer": "Carol"
        },
        {
            "title": "March & March Agricultural",
            "summary": "Investigative report on 'March & March Agricultural'.",
            "producer": "Anina"
        },
        {
            "title": "Roelf Meyer",
            "summary": "Investigative report on 'Roelf Meyer'.",
            "producer": "Nickolaus"
        },
        {
            "title": "Helihacking",
            "summary": "Investigative report on 'Helihacking'.",
            "producer": "Annalise"
        },
        {
            "title": "Doomsday Preppers",
            "summary": "Investigative report on 'Doomsday Preppers'.",
            "producer": "Sinethemba"
        },
        {
            "title": "Police Corruption in Ilicit Mining",
            "summary": "Investigative report on 'Police Corruption in Ilicit Mining'.",
            "producer": "Graham"
        },
        {
            "title": "Unregistered GLP",
            "summary": "Investigative report on 'Unregistered GLP'.",
            "producer": "1 - Joy/Sasha"
        },
        {
            "title": "Life Esidimeni",
            "summary": "Investigative report on 'Life Esidimeni'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Ghost Transformers",
            "summary": "Investigative report on 'Ghost Transformers'.",
            "producer": "Harri"
        },
        {
            "title": "Sink or Swim",
            "summary": "Investigative report on 'Sink or Swim'.",
            "producer": "Harri"
        },
        {
            "title": "Surveilance Pricing",
            "summary": "Investigative report on 'Surveilance Pricing'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-08-09": [
        {
            "title": "The Right to the City",
            "summary": "Every morning, Nadia leaves home before dawn to make the long commute from her home in Hanover Park to Sea Point in Cape Town\u2019s tourist hub. It\u2019s a daily journey taken by millions of working-class South Africans between our cities\u2019 lower-cost outskirts and their centres, where money and opportunity are distilled. But now, a prime government-owned site in Sea Point has become the symbol of a struggle for urban spatial justice. Will a landmark Constitutional Court judgement spark a reckoning with the geographical legacy of our divided cities?",
            "producer": "Leigh-Anne Jansen"
        },
        {
            "title": "Masked Men",
            "summary": "Beaten, tied up and held hostage before losing treasured family heirlooms; hospitalised with lasting injuries, too traumatised to return to their houses\u2026 Residents of the Cape Winelands are under siege. A wave of violent home invasions has swept the region\u2019s rolling hills, turning a peaceful haven into a place of fear. Swift, organised and ruthless, are these masked gangs part of a syndicate finding new hunting ground in the Winelands? Carte Blanche investigates the devastating loss of the place every family should feel safe: home.",
            "producer": "Catherine Rice"
        },
        {
            "title": "The Queen Bee Effect",
            "summary": "An autoimmune disease brought her career to a standstill, bees gave her a second chance... When Lulu Letlape became a beekeeper, she found something she never expected: a mentor, a path back to health, and a new purpose. Now, she\u2019s creating opportunities for other women to do the same. Some come from abusive backgrounds. Some were once terrified of bees. But somewhere along the way, fear turned into confidence, independence and self-belief. Carte Blanche meets Lulu and her Queen Bees.",
            "producer": "Beth Neale"
        },
        {
            "title": "TFU Ellis Park (3:00) VO Macfarlane",
            "summary": "Investigative report on 'TFU Ellis Park (3:00) VO Macfarlane'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-08-02": [
        {
            "title": "Meiringspoort",
            "summary": "It\u2019s a spectacular gateway through towering sandstone cliffs, an iconic tourist route \u2013 and the only direct link between communities living on either side of the Swartberg Mountains. So, when devastating floods washed away sections of road and closed Meiringspoort, they severed a lifeline. Jobs lost, lives disrupted, livelihoods threatened: it\u2019s become clear just how dependent the region is on a single mountain pass. Now, isolated communities are picking up the pieces \u2013 and seeking new opportunities amidst the destruction.",
            "producer": "Anina Peens"
        },
        {
            "title": "Atlantic Seaboard",
            "summary": "Two decades ago, Carte Blanche toured Cape Town\u2019s Atlantic Seaboard as it transformed from modest seaside suburb to luxury property hotspot. We asked: will the effort to create a magnet for high-end property investment turn this coastline into a playground for the super-rich? Today, as celebrities buy private palaces for hundreds of millions, it's time to go back and find out what twenty years of unchecked appetite is creating. Who is Cape Town really for? And will the Mother City recognise itself once the dust has settled?",
            "producer": "Marion Edmunds"
        },
        {
            "title": "Defying Gravity",
            "summary": "They sprint across rooftops, launch themselves over concrete walls, and leap impossible gaps. If you\u2019ve heard of parkour, you might think it\u2019s little more than an extreme sport fuelled by adrenaline and social media. But beneath the spectacular jumps is a movement built on discipline, resilience and community. And it\u2019s quietly transforming lives. Meet a community bound by the belief that every obstacle has a solution \u2013 a belief that's taking them all the way to Hollywood.",
            "producer": "Sinethemba Nogude"
        },
        {
            "title": "TFU Acid Water (3:16)",
            "summary": "Investigative report on 'TFU Acid Water (3:16)'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-07-26": [
        {
            "title": "After the Exodus",
            "summary": "For generations, Riebeeck-Kasteel was a refuge for foreign nationals. They cleaned guesthouses, served meals in restaurants, and washed mountains of laundry. Now, after several hundred fled in the wake of threats and violence, businesses struggle to absorb the loss of an entire workforce overnight. Fear stalks those left behind: they live in secrecy, dependent on the kindness of locals, waiting their turn to leave. Carte Blanche visits the quiet Western Cape village that\u2019s now a frontline of our immigration debate.",
            "producer": "Catherine Rice"
        },
        {
            "title": "TFU Nahoon Estuary (3)",
            "summary": "Investigative report on 'TFU Nahoon Estuary (3)'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Dead Sheep",
            "summary": "Routine dosing ends with death for nearly two hundred sheep and sends one farmer on a months-long journey through a fragmented regulatory landscape. At the heart of the problem: legislation splits responsibility for veterinary medications between separate departments. Add bureaucratic delays, information not made publicly available, and powerful drugs in the hands of laypeople\u2026 and this becomes a story about more than one farmer\u2019s loss. Carte Blanche investigates the system meant to regulate animal medicines \u2013 and protect us, when they ultimately make their way onto our plates.",
            "producer": "Harri Vithi"
        },
        {
            "title": "The Timekeepers",
            "summary": "For generations, it kept time over Church Square. But then, one of Pretoria\u2019s oldest voices fell silent. Now, thirty years later a father and son team are working tirelessly to bring the clock atop the Ou Raadsaal back to life. A giant mechanism, six-tonne bells, and a 43 kilogram pendulum: the clock is a masterwork of precision, nearly destroyed by decades of neglect. But one man is keeping a years-long promise to himself, and passing on a passion inherited from his own grandfather, to preserve a piece of living history.",
            "producer": "Latashia Naidoo"
        }
    ],
    "2026-07-19": [
        {
            "title": "Waters of Faith",
            "summary": "It was supposed to be a day of spiritual rebirth. But during a church ritual in the Jukskei River four years ago, 15 people were washed away and drowned in a flash flood. It\u2019s a tragedy that\u2019s becoming all too familiar to members of Johannesburg\u2019s Emergency Medical Services team. For believers, the river is a place of cleansing and healing; for responders, it\u2019s too often the site of emergency and loss. Through their eyes, and the eyes of religious leaders and survivors, we ask: Can faith and safety exist together?",
            "producer": "Busisiwe Gumede-Chizhanje"
        },
        {
            "title": "Artisinal Pots",
            "summary": "Investigative report on 'Artisinal Pots'. Presented by Masa. Duration: 12:22.",
            "producer": "Liz"
        },
        {
            "title": "Straw to Gold",
            "summary": "Generations of master craftsmen are taking a centuries-old skill from the thatched cottages of the Overberg to luxury resorts across the world. With its white-washed thatched cottages, narrow streets and historic church, Elim, in the Western Cape, feels like an open-air museum. But it\u2019s the epicentre of an ancient trade that\u2019s become a luxury export: thatching. We visit the village where a skill passed from generation to generation is bringing new opportunities and renewed purpose to one historic community.",
            "producer": "Diana Lucas"
        },
        {
            "title": "TFU Mika Abrahams (03:59) VO Macfarlane",
            "summary": "Investigative report on 'TFU Mika Abrahams (03:59) VO Macfarlane'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-07-12": [
        {
            "title": "Becoming  Duma",
            "summary": "For 40 years, he lived behind zoo walls. Now, the elephant once known as Charlie has been transformed by freedom. Today, he is Duma. Carte Blanche captured his release as tensions ran high at Pretoria Zoo a year ago. Now, he will end his days as a wild elephant. But Duma\u2019s story is only a part of the picture. Even as he settles into his new home, another court battle has come to a head: the campaign to give the same freedom to three more elephants living in captivity at Johannesburg Zoo.",
            "producer": "Joy Summers"
        },
        {
            "title": "Mayday",
            "summary": "A routine flight to Cape Town comes within minutes of disaster. Another aircraft runs into trouble on approach. And these are just two of four serious incidents in just a few years. Coincidence? Or a pattern of safety failures? Experts are asking serious questions about airline decision-making and incident reporting. Are transparency, accountability and passenger safety vanishing off the radar?",
            "producer": "Mart-Marie Faure"
        },
        {
            "title": "SAs Care Capital",
            "summary": "At first glance, there\u2019s nothing to separate Worcester from any of the Western Cape\u2019s other historic towns. But walk the streets and you might notice that this is a town shaped around people with disabilities. It\u2019s a theme that extends past the crossings built for the blind, and into a thriving small business. Here, one woman\u2019s dream has become a lifeline for many. We visit the coffee shop that\u2019s quietly changing lives to tell a story of dignity, inclusion, and possibility.",
            "producer": "Floris Kotze"
        },
        {
            "title": "TFU | Botmaskop",
            "summary": "Investigative report on 'TFU | Botmaskop'. Presented by VO Lourensa. Duration: 04:29.",
            "producer": ""
        }
    ],
    "2026-07-05": [
        {
            "title": "Abahambe",
            "summary": "Investigative report on 'Abahambe'. Presented by Govan. Duration: 10.",
            "producer": "Kate/Carol"
        },
        {
            "title": "Little Faces",
            "summary": "Social media is reshaping childhood \u2013 and changing how tweens live in their own skin. Immersed in skincare trends and \u201cGet Ready With Me\u201d reels, is it any wonder that preteen girls become obsessed with \u201ccorrecting\u201d their skin? But dermatologists warn that elaborate skincare routines and products designed for adult skin come at a cost. And as peer pressure and the need for online validation grow, does the damage extend more than skin-deep?",
            "producer": "Annalise Lubbe"
        },
        {
            "title": "TERS",
            "summary": "Investigative report on 'TERS'. Presented by Lourensa. Duration: 13:20.",
            "producer": "Marion"
        },
        {
            "title": "Passion in Action",
            "summary": "In a remote corner of KwaZulu-Natal, a unique partnership is thriving. It\u2019s home to the descendants of King Shaka Zulu \u2013 and to a herd of elephants once saved by a conservationist with a passion for elephants. When the herd outgrew the reserve, traditional leaders made an extraordinary offer. We return to a reserve we first visited two decades ago, to witness how cooperation has built a future for wildlife and community alike.",
            "producer": "Mart-Marie"
        }
    ],
    "2026-06-28": [
        {
            "title": "Illegal D",
            "summary": "A deadline is looming. Anti-immigration groups have issued an ultimatum to undocumented foreign nationals: leave the country by 30 June or face a national shutdown. Yet, even as government urges citizens not to take the law into their own hands and announces measures to tackle illegal immigration, tensions are rising. We visit communities which have seen violent protest and even deaths. We speak to foreigners forced to abandon jobs and locals who feel they can't compete for scarce resources, religious leaders calling for peace, diplomats repatriating citizens, and protest organisers. Will 30 June pass calmly, or will neighbour turn against neighbour in a day of national violence?",
            "producer": "Kate Barry"
        },
        {
            "title": "Red Hot Summer",
            "summary": "What happens when unprecedented heat collides with a country already struggling to deliver water? The nation is battling a water crisis as municipal infrastructure fails and frustration grows. But now, as we face perhaps the hottest summer ever recorded, can our most reliable supply system withstand the heat? We follow an international team of hydrologists from Johannesburg to the mountains of Lesotho as they model how the Vaal Lesotho Water System will respond to extreme weather, and seek the answer to a vital climate question: could extreme heat push our already strained water networks to Day Zero?",
            "producer": "Anina Peens"
        },
        {
            "title": "Dbn March or Else",
            "summary": "Investigative report on 'Dbn March or Else'. Presented by Macfarlane. Duration: 8.",
            "producer": "Carol"
        },
        {
            "title": "The Loneliness Club",
            "summary": "Every morning, in a modest house in Cape Town\u2019s Grassy Park, a daily ritual begins: tea and conversation; music, exercise and games. A small rebellion against a global epidemic \u2013 of loneliness. It\u2019s linked to depression, dementia, cardiovascular disease, and premature death. Around the world, there\u2019s a growing need to create connection in old age, to fill the gaps left by the demands of modern life. Could the answer be as simple as routine, companionship and dominoes?",
            "producer": "Latashia Naidoo"
        },
        {
            "title": "UPDATE: Contraception Question",
            "summary": "Investigative report on 'UPDATE: Contraception Question'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-06-21": [
        {
            "title": "Road to Nowhere",
            "summary": "It was created to make our roads safer. Licensing fees, fines, and government grants fund its nearly R2 billion budget. But insiders claim questionable contracts, mismanagement and alleged corruption are steering it towards financial disaster while its core mandate goes unfunded and largely ignored. From expensive training programmes and facility upgrades to the purchase of equipment allegedly not fit for purpose \u2013 and a steep salary bill. Is the Road Traffic Management Corporation (RTMC) an accident waiting to happen?",
            "producer": "Layton/Joy"
        },
        {
            "title": "Cloned Number Plates",
            "summary": "Investigative report on 'Cloned Number Plates'. Presented by Govan. Duration: 14.",
            "producer": "Graham"
        },
        {
            "title": "Eight Metres from Grace",
            "summary": "He was a world champion and an Olympic medallist. Then he lost everything to addiction \u2013 again. Luvo Manyonga is South Africa's most decorated long jumper. But fame came too early to a young man who leaped from nothing to the world stage. With glory came self-doubt, then loss\u2026 and recreational drugs. Twice, Manyonga was banned, until finally, he hit rock bottom and began the journey to reclaim himself and his future. It\u2019s more than a comeback story: it\u2019s the story of one man, a sandpit, and a coach who believed in him when no one else did.",
            "producer": "Kate Nokwe"
        },
        {
            "title": "James Ketchell 2",
            "summary": "Investigative report on 'James Ketchell 2'. Duration: 4.",
            "producer": "Floris"
        }
    ],
    "2026-06-14": [
        {
            "title": "TFU Stink in Paradise",
            "summary": "Investigative report on 'TFU Stink in Paradise'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Thirst Trap",
            "summary": "Johannesburg is running dry: multibillion-rand maintenance backlogs, collapsing infrastructure, months-long outages. As residents queue for emergency supplies, a new economy develops: crisis tenders, awarded at short notice and open to manipulation. Tankers diverted from their intended destinations; neighbours resorting to spy-work; drivers charging for illicit deliveries\u2026 All while two companies allegedly profit from a lucrative but questionable contract. Is an emergency intervention becoming a permanent solution? And who is cashing in on the crisis?",
            "producer": "Harri Vithi"
        },
        {
            "title": "My Big Fat Madlanga Commission",
            "summary": "It\u2019s been over one hundred days of televised evidence: intrigue, tragedy, even comedy. The Madlanga Commission is a vast, sprawling investigation; a hunt for truth and accountability in a system hollowed out by crime and corruption. And as it exposes the rot, it\u2019s shaping the country. Police leadership suspended or arrested. The \u201cBig Five\u201d cartel infiltrating the criminal justice system and shaking it to its foundations. We take a whistle-stop tour of the main players, the key evidence and the viral moments in a national disaster \u2013 a highlights package of high drama and high crimes.",
            "producer": "Kate Barry"
        },
        {
            "title": "Reforesting Cederberg",
            "summary": "Investigative report on 'Reforesting Cederberg'. Presented by Lourensa. Duration: 10:30.",
            "producer": "Liz"
        }
    ],
    "2026-06-07": [
        {
            "title": "TFU: FMD Vaccines (4)",
            "summary": "Investigative report on 'TFU: FMD Vaccines (4)'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Kirstenbosch Collapse",
            "summary": "For over a century, Kirstenbosch National Botanical Garden has been one of our greatest natural treasures. But claims that it\u2019s in decline have erupted into controversy. It began with a Facebook post alleging widespread neglect at the gardens, prompting emotional responses from horticulturists, former staff and loyal visitors. Management insist that, while they face massive challenges, they continue to celebrate conservation successes. Is the garden truly in decline or have expectations surrounding a beloved landmark become impossible to meet? And what does its future hold?",
            "producer": "Catherine Rice"
        },
        {
            "title": "Six Years Later (Yolande Maritz",
            "summary": "Six years ago, a mother sent us a message; her daughter had suffered a traumatic birth, and she believed her midwife had drugged her. The investigation that followed uncovered dead babies, brain injuries and mothers searching for answers. Carte Blanche first exposed midwife Yolande Maritz Fouchee in 2020. Over the next six years, mothers refused to stay silent, and we kept the spotlight on a story of loss, grief, and an extraordinary fight for justice. Now, judgement has finally arrived.",
            "producer": "Tarryn Crossman"
        },
        {
            "title": "Future Clinic",
            "summary": "It\u2019s an all-too-familiar picture in our rural communities: overwhelmed clinics, too few doctors, and preventable medical mistakes. But a young Free State doctor wants to change that reality. The result: an AI-assisted technology that allows doctors to supervise and assist remotely while nurses provide essential hands-on care. It\u2019s built on South African medical guidelines, and it\u2019s already reducing dangerous oversights in rural Free State clinics. Step inside one of Africa's first live AI-assisted clinic systems.",
            "producer": "Sasha Schwendenwein"
        }
    ],
    "2026-05-31": [
        {
            "title": "Wrath of the Breede",
            "summary": "Mud-caked cellars, uprooted trellises, vast expanses of vineyard reduced to swamp land, and multiple deaths: when the Breede River breached its banks in mid-May, it tore through the historic Robertson Wine Valley with a force locals had never seen before. In a matter of hours, a legacy built by generations of farmers was brought to its knees. But, as the river subsided, destruction was succeeded by defiance. As a community stands united to rebuild, what will emerge from the wreckage?",
            "producer": "Joy Summers"
        },
        {
            "title": "TFU Zama Hunter",
            "summary": "Investigative report on 'TFU Zama Hunter'.",
            "producer": "INSERT + Q&A Graham Coetzer"
        },
        {
            "title": "ANWESKUS",
            "summary": "Investigative report on 'ANWESKUS'. Presented by Lourensa. Duration: 13.",
            "producer": "Marion"
        },
        {
            "title": "Skate a Nation",
            "summary": "A skateboard, a stranger, and a journey that went viral. In February, American skateboarder Jason Vanporppal set out from Uganda to skate across Africa to raise awareness for youth skate initiatives. But when he reached South Africa, his journey became a phenomenon. In town after town, kids ran alongside him, communities gathered, and people offered support. As Jason completes his journey in Cape Town, we join the crowds showing up for something good.",
            "producer": "Beth Neale"
        }
    ],
    "2026-05-24": [
        {
            "title": "Extraction/Venezuela",
            "summary": "Investigative report on 'Extraction/Venezuela'. Duration: 11:30.",
            "producer": "Nickolaus"
        },
        {
            "title": "Ensure Security",
            "summary": "Investigative report on 'Ensure Security'. Presented by Govan. Duration: 11.",
            "producer": "Carol"
        },
        {
            "title": "Middelpos for Sale",
            "summary": "Investigative report on 'Middelpos for Sale'. Presented by Catherine. Duration: 10.",
            "producer": "Busisiwe"
        },
        {
            "title": "UPDATE: Philippi Village (4)",
            "summary": "Investigative report on 'UPDATE: Philippi Village (4)'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Pilansberg: a Tusk for power",
            "summary": "Investigative report on 'Pilansberg: a Tusk for power'. Presented by Masa. Duration: 12.",
            "producer": "Anina"
        }
    ],
    "2026-05-17": [
        {
            "title": "UPDATE: Nelson Mandela Bay (3:40)",
            "summary": "Investigative report on 'UPDATE: Nelson Mandela Bay (3:40)'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Last Right (10:24) Catherine",
            "summary": "Two lives, one question: when suffering becomes unbearable, who decides how it ends? Facing progressive physical deterioration, Dieter Harck wants the right to decide when and how his life will end. Confined to a wheelchair after a horrific car accident, Petra Burger once felt that her physical and emotional burden was too heavy \u2013 but she has come to see what happened to her as a gift. Their stories bring human urgency to a legal battle that has unfolded over decades. Assisted dying is illegal in South Africa, despite past challenges. But a fresh case seeks to test whether the ban is constitutional. Meanwhile, deeply personal stories challenge us to ask whether dignity is best protected by preserving life at all costs, or by allowing individuals the freedom to choose when enough is enough.",
            "producer": "Catherine Rice"
        },
        {
            "title": "Who Shot the Sheriff",
            "summary": "They\u2019re the enforcement arm of the court, essential to the operation of the justice system. But insiders say all is not well in the world of the sheriffs. Allegations of financial mismanagement, corruption, and intimidation have surfaced. Whistleblowers claim lucrative positions are sold to the highest bidders, pushing out those who have served the public faithfully over many years. Is a fund meant to protect the public being abused? Why does the Minister of Justice insist nothing is amiss? Carte Blanche investigates.",
            "producer": "Joy Summers"
        },
        {
            "title": "Small Worlds",
            "summary": "Investigative report on 'Small Worlds'. Presented by Govan. Duration: 8.",
            "producer": "Latashia"
        }
    ],
    "2026-05-10": [
        {
            "title": "UPDATE: Kimberley Sewage Crisis",
            "summary": "Investigative report on 'UPDATE: Kimberley Sewage Crisis'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "GoNow or StopSoon",
            "summary": "In the Western Cape student town of Stellenbosch, electric mobility is rolling in to beat the traffic blues \u2013 but not everybody is happy about it. For four years, a homegrown electric scooter startup has transformed how students and more adventurous residents travel through town. It\u2019s efficient, scalable and, until recently, embraced \u2013 especially by the under-30s. But now the municipality says it wants to shut the service down. South Africa has no clear regulatory framework for emerging electric mobility. So, as innovation collides with bureaucracy, what happens in Stellenbosch could set a precedent nationwide. Should this e-scooter start up really go now, or must it stop soon?",
            "producer": "Marion Edmunds"
        },
        {
            "title": "Hot Soup",
            "summary": "Dilapidated facilities, inflated prices and murky suppliers: government is spending hundreds of millions to feed the hungry, but the numbers just don\u2019t add up. eThekwini\u2019s soup kitchen programme is coming under scrutiny as images of unappetising food, uncollected waste, and rodent infestations make the rounds on social media. Meanwhile, documents reveal questionable suppliers charging above the odds for basic groceries, while government claims records have been faked. Where is the food, who is really being fed \u2013 and who is paying the price for a faltering system? Carte Blanche investigates.",
            "producer": "Harri Vithi"
        },
        {
            "title": "The Archivist",
            "summary": "One man has walked the streets of Ga-Rankuwa, documenting the stories of its people for two decades. At the age of 60, Andrew Sefolo is still Ga-Rankuwa\u2019s favourite photographer, capturing families in their Sunday best, at weddings and graduations, Christmas and New Year\u2019s Day. But Bra Andrew does more than provide a popular service: he\u2019s keeping the tradition of the township photographer \u2013 dating from the days before digital cameras and smartphones \u2013 alive. As the custom has faded, Bra Andrew remains a living archive of township life.",
            "producer": "Zikhona Tshona"
        }
    ],
    "2026-05-03": [
        {
            "title": "Dignity Denied",
            "summary": "Broken homes, sewage leaks, and no security: this is how inhabitants of government-run retirement homes live, while the City returns millions budgeted for maintenance and repairs, unspent. Volunteers try to stem the tide of overgrown vegetation and sewage while elderly residents endure cold showers, sleep under leaking roofs, and fear becoming targets of violent crime. Where is the municipality responsible for ensuring dignity in its citizens\u2019 final years?",
            "producer": "Sebe Buthelezi"
        },
        {
            "title": "Eskom's Ghost Village",
            "summary": "From a distance, nothing seems amiss. But take a closer look: facades crumbling, weeds and weather gaining the upper hand, hundreds of residential units stand empty and derelict. It was intended as accommodation for contractors building Kusile Power Station, but this residential complex has never had a real resident. Instead, it\u2019s swallowed close to R1 billion in a decade, procurement spiralling even as construction ground to a halt\u2026 And workers were housed in alternative accommodation at further cost to the taxpayer. A monument to waste and vanished accountability? Carte Blanche steps inside the ghost village.",
            "producer": "Latashia Naidoo"
        },
        {
            "title": "Update: Inanda Land Grab (Mac)",
            "summary": "Investigative report on 'Update: Inanda Land Grab (Mac)'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "Moonshot",
            "summary": "There\u2019s a new global space race underway to answer some of our biggest questions \u2013 and South Africa is in the running. The dark side of the moon is one of the quietest places in the solar system: sheltered from the noisy interference of Earth, this is where scientists want to listen to signals that could reveal the very beginnings of our universe. Getting there is no easy task. But a Cape Town team has a design for a unique and robust telescope that might survive the journey, and a ticket to the moon.",
            "producer": "Sasha Schwendenwein"
        }
    ],
    "2026-04-26": [
        {
            "title": "Chippa Football Academy",
            "summary": "Investigative report on 'Chippa Football Academy'. Presented by Govan. Duration: 11:09.",
            "producer": "Kate"
        },
        {
            "title": "Glenharvie Down",
            "summary": "Once a thriving mining community on the West Rand, now the target of vandalism, crime and zama zama turf wars. A community is under siege: an execution in broad daylight; a farmer ambushed and his home burned down; residents sheltering inside as running gun battles erupt in the streets. One man is rallying the community to fight back \u2013 but is he fighting a losing battle?",
            "producer": "Graham Coetzer"
        },
        {
            "title": "House of Pain",
            "summary": "By day, they\u2019re ordinary professionals. By night, villains, heroes and champions. In Cape Town\u2019s northern suburbs, men and women in face paint and leather battle it out in front of a roaring crowd. It looks like theatre; it feels like sport: it\u2019s South Africa\u2019s unknown wrestling scene. Is it sport, performance art, or delusion? Why would adult professionals risk serious injury for a side gig? \u00a0Is wrestling a bizarre pastime, or a serious athletic pursuit fighting for legitimacy? Carte Blanche enters the ring.",
            "producer": "Sinethemba Nogude"
        },
        {
            "title": "Update: Bubble Boy (04:20) IN HOUSE VO Lourensa",
            "summary": "Investigative report on 'Update: Bubble Boy (04:20) IN HOUSE VO Lourensa'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-04-19": [
        {
            "title": "BJK Stink",
            "summary": "Investigative report on 'BJK Stink'. Presented by Masa. Duration: 12.",
            "producer": "Liz"
        },
        {
            "title": "Thanda Choir",
            "summary": "Investigative report on 'Thanda Choir'. Presented by Claire. Duration: 12.",
            "producer": "Jo Munnik"
        },
        {
            "title": "Sixteen Down the River [Andy Birket]",
            "summary": "It\u2019s one of the toughest endurance canoeing races in the world. The Dusi Canoe Marathon: three gruelling days of white water paddling and bruising portages, it\u2019s a test of strength and focus. And one man holds an extraordinary record: Andy Birkett is the only human to have won the race 16 times. How does one man balance elite performance and family life? Can humility make a world champion athlete? And can the river teach us all something about life?",
            "producer": "Tarryn Crossman"
        },
        {
            "title": "TF: House of Pain",
            "summary": "Investigative report on 'TF: House of Pain'.",
            "producer": "Carte Blanche Team"
        },
        {
            "title": "DECOMMISSIONED",
            "summary": "Investigative report on 'DECOMMISSIONED'. Duration: 10.",
            "producer": "6883 | Inanda Land Grab Revisited - Mart-Marie"
        }
    ],
    "2026-04-12": [
        {
            "title": "Rivers For Sale",
            "summary": "Investigative report on 'Rivers For Sale'. Presented by Govan. Duration: 10.",
            "producer": "Anina"
        },
        {
            "title": "Muti Murders",
            "summary": "Investigative report on 'Muti Murders'. Presented by Masa. Duration: 12:30.",
            "producer": "Catherine"
        },
        {
            "title": "Manna from an Invasive Tree",
            "summary": "Investigative report on 'Manna from an Invasive Tree'. Presented by Erin. Duration: 10.",
            "producer": "Annalise"
        },
        {
            "title": "Update: Ukraine Cricket (4:02) VO Macfarlane",
            "summary": "Investigative report on 'Update: Ukraine Cricket (4:02) VO Macfarlane'.",
            "producer": "Carte Blanche Team"
        }
    ],
    "2026-04-05": [
        {
            "title": "Crayfish Crackdown",
            "summary": "Investigative report on 'Crayfish Crackdown'. Presented by Govan. Duration: 11:56.",
            "producer": "Beth"
        },
        {
            "title": "Gun Shop Hijack",
            "summary": "Investigative report on 'Gun Shop Hijack'. Presented by Macfarlane + ROR (00:40). Duration: 11:06.",
            "producer": "Sasha"
        },
        {
            "title": "JOURNEYMAN: A Whale Song (17:57)",
            "summary": "Investigative report on 'JOURNEYMAN: A Whale Song (17:57)'.",
            "producer": "Carte Blanche Team"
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
        this.db = JSON.parse(localStorage.getItem('carte_blanche_db')) || {};
        // Auto-merge updated default database entries
        for (const dateKey in DEFAULT_DATABASE) {
            this.db[dateKey] = DEFAULT_DATABASE[dateKey];
        }
        this.save();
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
