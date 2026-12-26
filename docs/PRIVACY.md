# Privacy — Clearweek

> **Scope:** This note describes repository code reviewed on 26 December 2026.
>
> It is not a review of a deployed website, hosting provider, or the missing user interface.
>
> Re-check claims against the final app, production configuration, and provider policies before release.

## Accounts and personal information

The data API does not implement user accounts or persist authentication sessions.

The Supabase client uses public configuration and requests the database's anonymous role.

A class label is user-entered text and could identify someone if a real name is entered.

Do not put real names, emails, grades, or sensitive details in class labels or subjects.

The repository does not include an interface where this warning can be confirmed in context.

## Data represented in the repository

A class record includes a class label, student code, teacher code, holiday dates, and notice days.

An assessment includes a subject, date, study hours, preparation-day spread, locked status, and identifier.

The Supabase schema also stores database identifiers and creation or update timestamps.

The fictional demo dataset is checked into `content/demo-class.json`.

## Where data are stored

In local mode, class data are serialized in browser `localStorage` under `clearweek:classes:v1`.

Local data stay in that browser profile; the local adapter does not synchronize across devices.

In Supabase mode, the schema stores class and assessment records in Postgres.

Both tables enable row-level security and define no direct table policies for client roles.

The client data adapter uses four RPC functions: `create_class`, `get_class`, `save_assessment`, and `delete_assessment`.

The helper function `cw_code` is not granted to client roles.

## Access codes

The schema creates an 8-character hexadecimal student code and a 12-character hexadecimal teacher code.

The student code is intended for read-only retrieval; the teacher code permits assessment writes and deletes.

Anyone who obtains a teacher code may be able to change assessments in that class.

Keep the teacher code private and do not include it in public screenshots.

## Collection not established by this code review

The repository code reviewed here does not implement an analytics or product-tracking SDK.
This does not establish what a future website host, CDN, or deployment platform logs.

Hosting access logs, retention, cookies, and network requests from the future interface were not reviewed.

Do not make claims about third-party provider logging until the deployment is checked.

## Deletion and retention

The data API can delete an assessment but has no operation for deleting an entire class.
In local mode, clearing browser storage removes local records, but no class-deletion workflow is implemented here.

The Supabase schema has no class-deletion RPC.

Do not promise class deletion through the product until it is implemented and tested.

## Safer use

Use fictional class labels and subjects in demos.

Do not enter personal names or sensitive information.

Keep the teacher access code private.

Before real use, review the final interface, deployment, database configuration, and hosting policies.