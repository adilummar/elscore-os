# El Score OS Development Rules

1. Never modify the Supabase database schema.
2. Never create, rename or delete database tables.
3. Never rename database columns.
4. Use the existing PostgreSQL database only.
5. Never generate dummy business logic.
6. Build one module at a time.
7. Keep code modular and reusable.
8. Use TypeScript everywhere.
9. Follow React best practices.
10. All authentication must use Supabase Auth.
11. All database operations must use Supabase.
12. Never hardcode IDs.
13. Never duplicate business logic.
14. Revenue Engine manages Leads, Sales, Demo, Admission and Payment.
15. Academic OS manages Tutors, Classes and Attendance.
16. Never assume database field names. Always reference [database_schema.md](file:///c:/Users/hp/OneDrive/Desktop/Anti%20Gravity/elscore/docs/database_schema.md).
17. Every display page must have a loading state and an error state.
18. Every display page must support pagination, search, and filtering.
19. Every database mutation must trigger a visual success/error toast.
20. No inline SQL or direct queries bypassing the Supabase client.
21. Use Next.js Server Actions for all mutations and form submissions.
22. Always enforce strict TypeScript mode.
23. Never assume database relationships.
24. Never use nested Supabase select() unless the relationship is explicitly documented in database_schema.md.
25. Every repository must query only its own table.
26. Cross-table data must use separate queries unless a documented foreign key relationship exists.
27. Never generate SQL or joins that are not documented.
28. If schema and code conflict, the schema is always correct.
29. Never continue building new features while the application has runtime errors.
30. Every task must end with: TypeScript passes, Next.js compiles, no runtime errors, no hydration warnings.
31. Never reference variables that do not exist.
32. Never use raw HTML <script> tags inside React components. Use next/script where JavaScript is required.

## Architecture Rules

33. Every database table has exactly one Repository.
34. Repositories query one table only.
35. Repositories never query another repository.
36. Repositories never contain business logic.
37. Every module must have its own Service.
38. Business logic belongs inside Services.
39. Server Actions authenticate.
40. Server Actions validate.
41. Server Actions call Services.
42. Server Actions never contain business logic.
43. Use generated Supabase types only.
44. Never use Math.random() for production IDs.
45. Never use window.confirm().
46. Never use localStorage for business data.
47. Never use select('*') unless justified.
48. Always validate enums.
49. Always use Database types.
50. Follow Repository Rule 25.
