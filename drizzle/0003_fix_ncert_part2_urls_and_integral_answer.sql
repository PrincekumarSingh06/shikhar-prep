UPDATE resources SET preview = 'https://ncert.nic.in/textbook/pdf/leph202.pdf' WHERE preview = 'https://ncert.nic.in/textbook/pdf/leph210.pdf';
--> statement-breakpoint
UPDATE resources SET preview = 'https://ncert.nic.in/textbook/pdf/lech202.pdf' WHERE preview = 'https://ncert.nic.in/textbook/pdf/lech207.pdf';
--> statement-breakpoint
UPDATE resources SET preview = 'https://ncert.nic.in/textbook/pdf/lemh207.pdf' WHERE preview = 'https://ncert.nic.in/textbook/pdf/lemh213.pdf';
--> statement-breakpoint
UPDATE questions SET options = replace(options, '√2π/', '√2π²/') WHERE prompt LIKE '%sin⁴2x%';
