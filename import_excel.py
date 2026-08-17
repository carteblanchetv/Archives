import os
import json
import datetime
import csv

def get_first_sunday_of_april(year):
    dt = datetime.date(year, 4, 1)
    while dt.weekday() != 6: # Sunday is 6 in Python weekday()
        dt += datetime.timedelta(days=1)
    return dt

def get_date_from_season_episode(season, episode):
    if season == 1:
        # Start date: 28 August 1988
        start_date = datetime.date(1988, 8, 28)
        return start_date + datetime.timedelta(weeks=episode - 1)
    
    # Subseqent seasons start on the first Sunday of April
    year = 1988 + season - 1
    start_date = get_first_sunday_of_april(year)
    
    # Season 37 special case (double Episode 36)
    if season == 37:
        if episode < 36:
            return start_date + datetime.timedelta(weeks=episode - 1)
        elif episode == 36:
            # First airing of Ep 36. 
            # Note: The second airing (incorrectly) was on 2024-12-15.
            return datetime.date(2024, 12, 8)
        else: # episode >= 37
            # Shifted due to double airing of Ep 36
            return start_date + datetime.timedelta(weeks=episode)
            
    return start_date + datetime.timedelta(weeks=episode - 1)

def parse_csv(filepath):
    """
    Parses a CSV file with columns: Season, Episode, Title, Summary, Producer
    """
    db = {}
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            # Handle headers case-insensitively
            row_lower = {k.lower().strip() if k else '': v for k, v in row.items()}
            
            # Extract fields
            season_str = row_lower.get('season') or row_lower.get('season number') or row_lower.get('s', '')
            episode_str = row_lower.get('episode') or row_lower.get('episode number') or row_lower.get('e', '')
            title = row_lower.get('title') or row_lower.get('story title') or row_lower.get('story', '')
            summary = row_lower.get('summary') or row_lower.get('short summary') or row_lower.get('description', '')
            producer = row_lower.get('producer') or row_lower.get('producers') or ''
            date_str = row_lower.get('date') or row_lower.get('broadcast date') or ''

            if not season_str or not episode_str:
                continue
                
            try:
                season = int(season_str)
                episode = int(episode_str)
            except ValueError:
                continue

            # Resolve date
            resolved_date = None
            if date_str:
                # Try parsing user's date format
                for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y', '%d-%m-%Y'):
                    try:
                        resolved_date = datetime.datetime.strptime(date_str.strip(), fmt).date()
                        break
                    except ValueError:
                        continue
            
            if not resolved_date:
                resolved_date = get_date_from_season_episode(season, episode)
                
            date_key = resolved_date.strftime('%Y-%m-%d')
            
            if date_key not in db:
                db[date_key] = []
                
            db[date_key].append({
                "title": title.strip() if title else f"Story {len(db[date_key]) + 1}",
                "summary": summary.strip() if summary else "",
                "producer": producer.strip() if producer else ""
            })
            
            # Special logic: If Season 37 Episode 36, automatically duplicate to the second incorrect date as well
            if season == 37 and episode == 36 and date_key == "2024-12-08":
                dup_key = "2024-12-15"
                if dup_key not in db:
                    db[dup_key] = []
                # append duplicate
                db[dup_key].append({
                    "title": (title.strip() if title else f"Story") + " (Repeat)",
                    "summary": (summary.strip() if summary else "") + " (Incorrect duplicate airing)",
                    "producer": producer.strip() if producer else ""
                })
                
    return db

def main():
    print("Carte Blanche Archive Excel/CSV Parser Utility")
    print("---------------------------------------------")
    
    # Look for files in workspace
    files = [f for f in os.listdir('.') if f.endswith('.csv') or f.endswith('.xlsx')]
    if not files:
        print("No CSV or XLSX files found in current directory.")
        print("Please save your sheet as a CSV (e.g. stories.csv) in this directory.")
        return

    print("Found files:")
    for idx, filename in enumerate(files):
        print(f"[{idx}] {filename}")
        
    # We can also attempt to read Excel files if pandas is installed
    # Default to first csv file for simplicity if called non-interactively
    target_file = files[0]
    
    if target_file.endswith('.xlsx'):
        print("\nExcel (.xlsx) files are best converted to CSV first, or processed with pandas.")
        try:
            import pandas as pd
            print(f"Pandas is available. Processing Excel file: {target_file}")
            # Convert xlsx to temp csv and process
            df = pd.read_excel(target_file)
            temp_csv = 'temp_stories.csv'
            df.to_csv(temp_csv, index=False)
            db = parse_csv(temp_csv)
            os.remove(temp_csv)
        except ImportError:
            print("Pandas is not installed. Please install pandas or save your file as CSV.")
            return
    else:
        print(f"\nProcessing CSV file: {target_file}")
        db = parse_csv(target_file)
        
    output_filename = "carte_blanche_db_import.json"
    with open(output_filename, 'w', encoding='utf-8') as f:
        json.dump(db, f, indent=2)
        
    print(f"\nSuccess! Generated import file: {output_filename}")
    print(f"You can now import this file directly in the Web UI under Database Explorer -> Import JSON.")

if __name__ == '__main__':
    main()
