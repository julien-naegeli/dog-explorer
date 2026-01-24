CREATE TABLE `breed_content` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`breed_id` integer,
	`content_type` text NOT NULL,
	`content` text NOT NULL,
	`source_name` text NOT NULL,
	`source_url` text,
	FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `breed_relationships` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`child_breed_id` integer,
	`parent_breed_id` integer,
	`relationship_type` text NOT NULL,
	`role` text,
	`confidence` real,
	`sources` text,
	FOREIGN KEY (`child_breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`parent_breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
