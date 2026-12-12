DROP TABLE IF EXISTS entries;
--> statement-breakpoint
DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
CREATE TABLE profiles (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, target_year TEXT NOT NULL DEFAULT '2027', goal_college TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE resources (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, subject TEXT NOT NULL, chapter TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT 'Notes', year TEXT NOT NULL DEFAULT '2026', difficulty TEXT NOT NULL DEFAULT 'Medium', pages INTEGER NOT NULL DEFAULT 12, description TEXT NOT NULL DEFAULT '', preview TEXT NOT NULL DEFAULT '', illustrative INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE questions (id INTEGER PRIMARY KEY AUTOINCREMENT, subject TEXT NOT NULL, chapter TEXT NOT NULL DEFAULT '', topic TEXT NOT NULL DEFAULT '', prompt TEXT NOT NULL, options TEXT NOT NULL, answer_index INTEGER NOT NULL, explanation TEXT NOT NULL DEFAULT '', difficulty TEXT NOT NULL DEFAULT 'Medium', created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE mock_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, score INTEGER NOT NULL, max_score INTEGER NOT NULL, correct INTEGER NOT NULL, wrong INTEGER NOT NULL, skipped INTEGER NOT NULL, accuracy INTEGER NOT NULL, seconds_used INTEGER NOT NULL, weak_areas TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE colleges (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'Government', lat REAL NOT NULL, lng REAL NOT NULL, govt_seats INTEGER NOT NULL DEFAULT 0, management_seats INTEGER NOT NULL DEFAULT 0, nri_seats INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE shortlists (id INTEGER PRIMARY KEY AUTOINCREMENT, college_id INTEGER NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE saved_resources (id INTEGER PRIMARY KEY AUTOINCREMENT, resource_id INTEGER NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE announcements (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, tag TEXT NOT NULL DEFAULT 'Update', created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE team_members (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, role TEXT NOT NULL, bio TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', initials TEXT NOT NULL DEFAULT 'SP', created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE community_posts (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT NOT NULL, subject TEXT NOT NULL DEFAULT 'General', title TEXT NOT NULL, body TEXT NOT NULL, replies INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE contact_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL, created_at INTEGER NOT NULL);
