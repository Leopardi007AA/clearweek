# Privacy — Clearweek

**Scope:** This note describes data handling in the current Clearweek repository and web app as of 29 December 2026. It is a project privacy summary, not legal advice or a substitute for the privacy terms of the hosting and database providers.

## Accounts and personal information

The data API does not implement personal user accounts or persist authentication sessions. The Supabase client uses public browser configuration and requests the database's anonymous role.

Class labels and assessment subjects are user-entered text and could identify someone if a real name is entered. Do not put real names, emails, grades, or sensitive details in class labels or subjects. The fictional demo dataset is checked into `content/demo-class.json`.

## Data represented and stored

A class record includes a class label, student code, teacher code, holiday dates, and notice days. An assessment includes a subject, date, study hours, preparation-day spread, locked status, and identifier. The Supabase schema also stores database identifiers and creation or update timestamps.

In local mode, class data are serialized in the current browser's `localStorage` under `clearweek:classes:v1`. Local data stay in that browser profile; the local adapter does not synchronize across devices. In Supabase mode, the schema stores class and assessment records in Postgres.

Both Supabase tables enable row-level security and define no direct table policies for client roles. The client data adapter uses four RPC functions: `create_class`, `get_class`, `save_assessment`, and `delete_assessment`. The helper function `cw_code` is not granted to client roles.

## Access codes

The schema creates an 8-character hexadecimal student code and a 12-character hexadecimal teacher code. The student code is intended for read-only retrieval; the teacher code permits assessment writes and deletes. Anyone who obtains a teacher code may be able to change assessments in that class. Keep the teacher code private and do not include it in public screenshots.

## Collection and hosting

The repository code does not implement an analytics or product-tracking SDK. This does not establish what a hosting provider, CDN, database provider, or deployment platform logs. Provider access logs, retention, cookies, and every production network request are outside this code summary; consult the providers' current policies and the team's deployment settings.

## Deletion and retention

The data API can delete an assessment but has no operation for deleting an entire class. In local mode, clearing browser storage removes local records, but the app has no class-deletion workflow. The Supabase schema has no class-deletion RPC. Do not promise class deletion through the product.

## Safer use

Use fictional class labels and subjects in demos. Do not enter personal names or sensitive information. Keep the teacher access code private. Shared Supabase mode depends on the configured project and service availability; the local demo data does not require Supabase.