CREATE TABLE `breed_aliases` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`breed_id` integer,
	`alias_name` text NOT NULL,
	`alias_type` text,
	FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `breed_sources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`breed_id` integer,
	`source_name` text NOT NULL,
	`source_url` text,
	`data_quality` real,
	`fields_provided` text,
	FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `breeds` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`exercise` integer,
	`shedding` integer,
	`grooming` integer,
	`trainability` integer,
	`size` text,
	`coat_length` text,
	`weight_male_min` integer,
	`weight_male_max` integer,
	`weight_female_min` integer,
	`weight_female_max` integer,
	`height_male_min` integer,
	`height_male_max` integer,
	`height_female_min` integer,
	`height_female_max` integer,
	`walk_mileage_per_week` integer,
	`activity_minutes_per_day` integer,
	`life_expectancy_min` integer,
	`life_expectancy_max` integer,
	`breed_group` text,
	`images` text,
	`source_count` integer,
	`confidence_score` real,
	`needs_review` integer,
	`created_at` text DEFAULT 'datetime(''now'')',
	`updated_at` text DEFAULT 'datetime(''now'')'
);
--> statement-breakpoint
CREATE UNIQUE INDEX `breeds_slug_unique` ON `breeds` (`slug`);--> statement-breakpoint
CREATE TABLE `conflict_resolutions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`breed_id` integer,
	`field_name` text NOT NULL,
	`input_values` text,
	`resolved_value` text,
	`resolution_method` text,
	`confidence` real,
	`created_at` text DEFAULT 'datetime(''now'')',
	FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `health_risks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`breed_id` integer,
	`condition` text NOT NULL,
	`sources` text,
	`severity` text,
	FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `health_tests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`breed_id` integer,
	`test_name` text NOT NULL,
	`sources` text,
	`required` integer,
	FOREIGN KEY (`breed_id`) REFERENCES `breeds`(`id`) ON UPDATE no action ON DELETE cascade
);
