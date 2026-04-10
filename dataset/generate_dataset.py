import pandas as pd
import numpy as np
import random

random.seed(42)
np.random.seed(42)

genres = [
    "True Crime", "Technology", "Business", "Health & Wellness", "Comedy",
    "History", "Science", "Politics", "Sports", "Education", "Society & Culture",
    "Arts", "Music", "Fiction", "News", "Self-Improvement", "Finance", "Philosophy"
]

genre_descriptions = {
    "True Crime": [
        "Investigates unsolved murders and cold cases with expert forensic analysis",
        "Deep dives into criminal investigations and courtroom dramas",
        "Examines notorious serial killers and the detectives who caught them",
        "Explores kidnapping cases and the families left behind",
        "Uncovers corruption, fraud, and white-collar crime conspiracies",
    ],
    "Technology": [
        "Explores the latest breakthroughs in artificial intelligence and machine learning",
        "Discusses startup culture, venture capital, and Silicon Valley stories",
        "Covers cybersecurity threats, data privacy, and hacking culture",
        "Interviews founders and engineers building the next generation internet",
        "Analyzes how emerging technologies reshape industries and society",
    ],
    "Business": [
        "Interviews successful entrepreneurs sharing their journey from zero to million",
        "Breaks down complex business strategies used by Fortune 500 companies",
        "Explores marketing psychology and consumer behavior patterns",
        "Covers mergers, acquisitions, and corporate transformations",
        "Discusses leadership, team building, and organizational culture",
    ],
    "Health & Wellness": [
        "Explores the science of nutrition and evidence-based diet strategies",
        "Discusses mental health challenges and therapeutic approaches",
        "Covers sleep optimization, stress reduction, and biohacking techniques",
        "Interviews medical professionals on preventive healthcare and longevity",
        "Examines yoga, meditation, and mindfulness practices for modern life",
    ],
    "Comedy": [
        "Hilarious weekly conversations between comedians about everyday absurdities",
        "Stand-up comedians discuss the craft of writing jokes and performing",
        "Satirical take on current events through comedy sketches and improv",
        "Two friends dissect pop culture, movies, and internet trends humorously",
        "Comedic interviews with celebrities and public figures gone sideways",
    ],
    "History": [
        "Explores forgotten stories and overlooked figures from world history",
        "Deep dives into ancient civilizations, empires, and their collapse",
        "Investigates major wars and the political decisions that shaped them",
        "Examines the history of science, medicine, and technological innovation",
        "Chronicles the stories of explorers, revolutionaries, and visionaries",
    ],
    "Science": [
        "Explains cutting-edge research in physics, biology, and chemistry",
        "Explores the mysteries of space exploration and cosmology",
        "Discusses climate change, environmental science, and conservation efforts",
        "Interviews Nobel laureates and leading researchers on breakthroughs",
        "Makes complex scientific concepts accessible to general audiences",
    ],
    "Politics": [
        "Analyzes political movements, elections, and policy debates",
        "Interviews politicians, activists, and policy experts across the spectrum",
        "Covers international relations, diplomacy, and geopolitical tensions",
        "Examines the history and philosophy of political ideologies",
        "Discusses democracy, governance, and civic participation",
    ],
    "Sports": [
        "Deep dives into legendary athletes and their training philosophies",
        "Covers behind-the-scenes stories from professional sports leagues",
        "Analyzes game strategy, statistics, and sports analytics",
        "Interviews coaches, players, and sports psychologists",
        "Explores the business of sports, contracts, and team management",
    ],
    "Education": [
        "Explores innovative teaching methods and learning science research",
        "Interviews educators transforming classrooms around the world",
        "Covers educational policy, school reform, and equity challenges",
        "Discusses online learning, EdTech, and the future of education",
        "Examines child development, psychology, and parenting strategies",
    ],
    "Society & Culture": [
        "Explores social movements, cultural shifts, and identity politics",
        "Interviews writers, artists, and thinkers shaping modern culture",
        "Examines race, gender, class, and power structures in society",
        "Covers immigration, globalization, and cross-cultural exchange",
        "Discusses internet culture, social media, and digital communities",
    ],
    "Arts": [
        "Deep dives into paintings, sculptures, and the artists behind them",
        "Explores the world of theater, performance, and live arts",
        "Interviews filmmakers, directors, and cinematographers",
        "Covers photography, design, and visual storytelling techniques",
        "Examines the business and craft of writing fiction and nonfiction",
    ],
    "Music": [
        "Explores the history and evolution of musical genres and movements",
        "Interviews musicians, producers, and music industry insiders",
        "Analyzes song structures, music theory, and creative processes",
        "Covers the business of music, streaming, and artist economics",
        "Discusses the cultural impact of iconic albums and artists",
    ],
    "Fiction": [
        "Original scripted audio drama with immersive sound design",
        "Serialized mystery fiction with compelling characters and plot twists",
        "Science fiction anthology exploring futures shaped by technology",
        "Horror fiction podcast with bone-chilling original stories",
        "Literary fiction exploring human relationships and emotional depth",
    ],
    "News": [
        "Daily briefing on the most important stories from around the world",
        "In-depth analysis of breaking news and its long-term implications",
        "Investigative journalism uncovering stories the mainstream media misses",
        "Weekly roundup of science, technology, and innovation news",
        "Local news and community stories from cities across America",
    ],
    "Self-Improvement": [
        "Evidence-based strategies for building better habits and routines",
        "Interviews with high performers sharing productivity and focus techniques",
        "Explores emotional intelligence, relationships, and communication skills",
        "Covers goal setting, motivation, and overcoming psychological barriers",
        "Discusses minimalism, intentional living, and simplifying your life",
    ],
    "Finance": [
        "Makes personal finance accessible with practical money management tips",
        "Covers investing strategies, stock markets, and portfolio management",
        "Explores cryptocurrency, blockchain, and decentralized finance",
        "Interviews financial experts on wealth building and retirement planning",
        "Discusses economic trends, recessions, and global financial systems",
    ],
    "Philosophy": [
        "Explores ancient and modern philosophical traditions and their relevance",
        "Discusses ethics, morality, and how to live a meaningful life",
        "Covers existentialism, consciousness, and the nature of reality",
        "Interviews philosophers, theologians, and thinkers on big questions",
        "Examines political philosophy, justice, and social contract theory",
    ],
}

podcast_names = {
    "True Crime": ["Dark Waters", "Cold Case Chronicles", "The Evidence Room", "Criminal Minds Podcast", "Beyond the Tape", "Serial Shadows", "The Verdict Files", "Unsolved Nation", "Crime Scene Weekly", "The Last Witness"],
    "Technology": ["Silicon Minds", "Byte-Sized Tech", "The Algorithm", "Future Stack", "Neural Network News", "Code & Conquer", "Tech Horizons", "Digital Frontier", "The Build Podcast", "Startup Signal"],
    "Business": ["The Boardroom", "Hustle & Scale", "Founders Table", "Revenue Road", "The Pitch Desk", "Market Makers", "Scale Up Stories", "The CEO Mindset", "Deal Flow Daily", "Profit Protocol"],
    "Health & Wellness": ["Body Wisdom", "Mind Matters", "The Wellness Lab", "Vital Signs", "Gut Feelings", "Sleep Science", "Healthy Horizons", "The Recovery Room", "Biohack Daily", "Mindful Minutes"],
    "Comedy": ["Laugh Track", "The Comedy Store", "Absolutely Hilarious", "Two Idiots Talking", "Joke Mechanics", "Stand Up & Deliver", "LOL Weekly", "Comedy Crossroads", "The Punchline", "Absurd But True"],
    "History": ["Past Perfect", "History Uncovered", "The Time Vault", "Ancient Echoes", "History's Mysteries", "Wars & Peace", "Forgotten Empires", "Timeline Tales", "The History Hour", "Relics & Ruins"],
    "Science": ["The Science Lab", "Cosmos Weekly", "Brain Waves", "The Discovery Channel Podcast", "Quantum Questions", "Lab Notes", "Science Unpacked", "The Research Room", "Curious Minds", "The Hypothesis"],
    "Politics": ["The Policy Brief", "Capitol Hill Talks", "Democracy Now Podcast", "The Political Animal", "Ballot Box", "Global Politics", "Left Right Center", "The Pundit File", "Civic Discourse", "Power Plays"],
    "Sports": ["Game Day", "The Locker Room", "Sports Analytics Weekly", "Athlete Mindset", "Behind the Jersey", "The Playbook", "Championship Mindset", "Sports IQ", "The Draft Room", "Field Notes"],
    "Education": ["Learn Forward", "The Classroom", "EdTech Weekly", "Teaching Transformed", "School of Thought", "The Learning Curve", "Knowledge Base", "Study Hall", "The Lecture Hall", "Education Nation"],
    "Society & Culture": ["Culture Shift", "The Social Lab", "Modern Society", "Identity Check", "The Cultural Observer", "Society Notes", "The Zeitgeist", "Cultural Crossroads", "Social Commentary", "The Lens"],
    "Arts": ["The Gallery", "Art Attack Podcast", "Behind the Canvas", "Stage Left", "The Film Reel", "Creative Conversations", "Art World Weekly", "The Studio Sessions", "Masterpiece Podcast", "The Art Beat"],
    "Music": ["Sound Check", "Vinyl Sessions", "Music Theory Unpacked", "The Setlist", "Beat Making 101", "Rhythm & Blues", "Music History Weekly", "The Playlist", "Studio Stories", "The Music Box"],
    "Fiction": ["Dark Frequencies", "The Mystery Hour", "Future Tales", "Horror Anthology", "Story Time", "The Fiction Files", "Midnight Tales", "Genre Benders", "The Narrative", "Voices in the Dark"],
    "News": ["Morning Brief", "The Daily Download", "World Report", "The Newsroom Podcast", "Breaking Down News", "The Weekly Wrap", "Global Dispatch", "The Bulletin", "Headlines & Context", "The News Hour"],
    "Self-Improvement": ["Level Up Daily", "The Growth Mindset", "Habit Hackers", "Better Every Day", "The Improvement Project", "Mind Upgrade", "Peak Performance Podcast", "The Momentum Show", "Evolve Daily", "Life Optimized"],
    "Finance": ["Money Talks", "The Investment Club", "Crypto Corner", "Wealth Builders", "The Finance Files", "Market Watch Podcast", "Dollar Sense", "The Trading Desk", "Financial Freedom", "The Money Mind"],
    "Philosophy": ["Deep Thoughts", "The Philosophy Hour", "Examined Life", "The Ethics Podcast", "Mind & Matter", "Philosophy Now", "The Big Questions", "Socratic Dialogues", "The Thinker's Corner", "Wisdom Weekly"],
}

records = []
used_names = set()

for genre in genres:
    names = podcast_names[genre]
    descs = genre_descriptions[genre]
    
    for i in range(17):
        name_idx = i % len(names)
        base_name = names[name_idx]
        if i >= len(names):
            suffix = f" Season {(i // len(names)) + 1}"
        else:
            suffix = ""
        
        full_name = base_name + suffix
        if full_name in used_names:
            full_name = f"{base_name} #{i+1}"
        used_names.add(full_name)
        
        desc = descs[i % len(descs)]
        
        if genre in ["True Crime", "History", "Fiction"]:
            duration = random.randint(25, 90)
        elif genre in ["Technology", "Business", "Finance"]:
            duration = random.randint(20, 60)
        elif genre in ["Comedy", "Sports"]:
            duration = random.randint(30, 120)
        else:
            duration = random.randint(15, 75)
        
        rating = round(random.gauss(4.0, 0.5), 1)
        rating = max(1.0, min(5.0, rating))
        
        records.append({
            "podcast_name": full_name,
            "description": desc,
            "genre": genre,
            "duration_minutes": duration,
            "rating": rating
        })

df = pd.DataFrame(records)
df = df.sample(frac=1, random_state=42).reset_index(drop=True)
df.to_csv("podcasts.csv", index=False)
print(f"Generated {len(df)} podcast records")
print(df["genre"].value_counts())
