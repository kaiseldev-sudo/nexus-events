# Nexus Events Database Schema

This directory contains the SQL schema for the Nexus Events application.

## Files

- `schema.sql` - Complete database schema with tables, indexes, triggers, and RLS policies
- `seed.sql` - Sample seed data (optional)

## Setup Instructions

### Option 1: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `schema.sql`
4. Click **Run** to execute the schema

### Option 2: Using Supabase CLI

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

### Option 3: Using psql

```bash
psql -h your-db-host -U postgres -d postgres -f schema.sql
```

## Schema Overview

### Tables

1. **profiles** - User profile information (extends Supabase auth.users)
2. **user_preferences** - User interest preferences
3. **user_settings** - User notification, privacy, and appearance settings
4. **events** - Event information
5. **event_tags** - Tags associated with events
6. **event_registrations** - Event attendee registrations
7. **event_comments** - Comments on events (optional feature)

### Key Features

- **Row Level Security (RLS)** - All tables have RLS enabled with appropriate policies
- **Automatic Timestamps** - `created_at` and `updated_at` are automatically managed
- **Auto Profile Creation** - Profiles are automatically created when users sign up
- **Indexes** - Optimized indexes for common queries
- **Views** - Helper views for statistics and analytics

## Database Structure

```
auth.users (Supabase managed)
    ↓
profiles (extends auth.users)
    ↓
user_preferences (many-to-one)
user_settings (one-to-one)
    ↓
events (created by organizers)
    ↓
event_tags (many-to-many)
event_registrations (many-to-many)
event_comments (many-to-one)
```

## Security

All tables use Row Level Security (RLS) with the following policies:

- **Profiles**: Users can view all profiles but only update their own
- **Events**: Anyone can view active events, only organizers can create/update/delete
- **Registrations**: Anyone can view, users can register and cancel their own
- **Settings**: Users can only view/update their own settings

## Notes

- The schema uses UUIDs for all primary keys
- All timestamps use `TIMESTAMP WITH TIME ZONE`
- Foreign keys use `ON DELETE CASCADE` or `ON DELETE SET NULL` appropriately
- The `handle_new_user()` function automatically creates a profile when a user signs up

## Updating the Schema

When making changes:

1. Create a new migration file in `supabase/migrations/`
2. Test the migration locally first
3. Apply to production using Supabase dashboard or CLI

## Troubleshooting

If you encounter issues:

1. Check that the UUID extension is enabled
2. Verify RLS policies are correctly set
3. Ensure the trigger function `handle_new_user()` has proper permissions
4. Check Supabase logs for any errors

