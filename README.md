# SaaS ERP MVP Remastered

**A runnable .NET 10 and Entity Framework Core showcase of multi-tenancy, tenant-scoped data access, and organization onboarding.**

This repository is a deliberately streamlined edition of a SaaS ERP MVP I developed for our main client through five incremental development phases between July and October 2025. Multi-tenant architecture was a central design principle: enabling independent organizations to operate within a shared platform while maintaining distinct identities, roles, projects and data boundaries.

For practical purposes, and to enable technical audiences to quickly download, install, run and evaluate this repository on their own Windows 11 workstations, I have intentionally excluded the AI capabilities and associated cloud and cross-platform integrations implemented in the original 2025 project. Automated unit and integration test suites are also outside the scope of this reduced edition; optional smoke-check scripts are retained. The objective of this edition is to showcase **multi-tenancy with .NET and Entity Framework Core**, without requiring external AI services or the original infrastructure.

**Status:** Local development / portfolio MVP. The 2026 Remastered Edition targets .NET 10 LTS and EF Core 10. Core workflows were manually validated during preparation of this edition, followed by a successful backend regression check after the .NET 10 upgrade. Both APIs started against the existing SQL Server database, and authenticated project retrieval succeeded without changes to the business logic or database schema.

## 1. Original project — business vision, implementation and remastered scope

### Original initiative (July–October 2025)

Commissioned in July 2025 as an independent project, the original SaaS ERP initiative explored a new investment opportunity and potential business diversification through a multi-tenant B2B platform. It was not an extension of, or integration with, the client's existing business applications.

The development evolved through five incremental phases. The first viable ERP demo was ready by September 2025, and the final development phase was completed in October 2025. The work included progressive implementation, infrastructure and application integration, architectural refinement, and preparation of a comprehensive live technical demonstration for the client.

### Original implementation — AI and enterprise integration

The original implementation went beyond the foundational ERP workflows demonstrated in this repository. Its broader technical scope included:

- AI-powered business reporting and a live conversational AI chatbot.
- Mistral 7B large language model integration and AWS SageMaker.
- NestJS services and WebSocket-based communication between Windows 11 and Linux environments.
- ERP gateway integration and architectural evolution toward a modular monolith and CQRS.

These capabilities formed part of the original engineering and live demonstration effort. They are historical context and are not features of the current repository. The tenant and authorization boundaries illustrated here are also relevant to enterprise AI and retrieval-augmented generation (RAG) integrations, where access to underlying information must be explicitly scoped. No RAG pipeline or external AI service is included in this edition.

### Commercial vision — a collaborative B2B SaaS ecosystem

The client's investment exploration was motivated by established relationships with companies that could potentially benefit from a common digital business environment. Independent organizations, suppliers, logistics providers and other supply chain participants could use the same SaaS platform without becoming part of the same corporate group or surrendering their operational autonomy.

Beyond conventional ERP functionality, the envisioned platform could enable companies to selectively collaborate on:

- Shared business services and controlled API integrations.
- Reports, operational information and AI-generated business insights.
- Supply chain coordination and direct commercial interactions.
- Explicitly authorized inter-company access, governed by custom roles and permissions managed by the participating organizations' administrators.

The objective was not unrestricted data sharing. Company A should not gain access to Company B's information simply because both are hosted on the same platform. Collaboration would be an explicit, mutually authorized exception to tenant isolation.

A common platform could reduce the need for each participant to independently establish integration endpoints, identity infrastructure and security processes. Existing commercial relationships could encourage adoption, while additional suppliers and logistics partners could create network effects and mutual benefits across the ecosystem. Shared infrastructure would not eliminate security risks; isolation, controlled access, consent and auditability would remain essential.

```mermaid
flowchart TB
    subgraph P["Envisioned B2B SaaS platform"]
        direction TB
        A["Independent organization"]
        B["Supplier"]
        C["Logistics provider"]
        D["Other independent organization"]
        A <-->|"Authorized exchanges"| B
        B <-->|"Authorized exchanges"| C
        A --- S["Shared infrastructure, identity, security and monitoring"]
        B --- S
        C --- S
        D --- S
    end
```

*Conceptual business architecture: controlled collaboration is a future design concern, not a claim that the remastered repository implements inter-company trading, sharing or AI services.*

### Turnkey SaaS delivery and responsibility model

The commercial proposition was a turnkey (*llave en mano*) platform: organizations would onboard, receive their initial accounts and operate their own businesses without having to build and maintain the underlying software infrastructure.

| Customer organization (tenant) | SaaS platform operator |
| --- | --- |
| Owns its business processes, decisions, and operational data. | Operates and maintains the shared application and infrastructure. |
| Appoints its Owner and Admin, manages authorized users, and organizes projects. | Defines platform security, tenant isolation, service availability, and support policies. |
| Decides whether to collaborate with other companies and what information or services to share. | Would provide the authorization mechanisms, auditability and secure integration facilities for such collaboration. |
| Manages its own commercial relationships and is responsible for its business outcomes. | Monitors technical health, security events, service performance, and operational incidents. |

**Your business, your responsibility; our platform, our operational responsibility.**

The platform provider would not need to broker or routinely inspect transactions between tenants. The operator's monitoring remit would be technical and contractual, not unrestricted access to customer business data. A commercial deployment could support subscriptions, usage limits, support tiers and service-level agreements. Billing, automated platform monitoring and production operations are part of the vision, not completed features of this MVP.

### Agreed original scope and the December 2026 Remastered Edition

Given the client's limited initial budget and requirement for a viable demo as soon as possible, we mutually agreed on a focused MVP scope. Advanced inter-company collaboration and networking capabilities were deferred, even though they represented a compelling longer-term opportunity.

The Remastered Edition is a further, intentional reduction for technical evaluation. It retains a runnable demonstration of organization onboarding, Owner and Admin provisioning, authentication, role-based authorization, tenant-scoped project management, and EF Core's relational safeguards. It does not attempt to reproduce the full 2025 demonstration or the entire commercial vision.

## 2. Remastered architecture and technology

The 2026 Remastered Edition targets .NET 10 in all three backend projects (AuthService, ProjectService and Shared). EF Core and the JWT Bearer package are pinned to 10.0.16. Swagger uses Swashbuckle 9.0.6 to retain compatibility with the existing OpenAPI 1.x security configuration. Both API projects explicitly reference Microsoft.Bcl.Cryptography 10.0.16 to replace the vulnerable transitive version 10.0.2. The frontend, business logic, existing migrations and SQL Server launch profiles are unchanged.

```mermaid
flowchart TD
    A[React / TypeScript Web UI] -->|HTTP / JWT| B[AuthService :5240]
    A -->|HTTP / JWT| C[ProjectService :5241]
    B --> D[Shared EF Core model and tenant context]
    C --> D
    D --> E[(SQL Server / SQLite)]
```

| Layer | Technology / responsibility |
| --- | --- |
| Web UI | React 18, TypeScript, Vite, Tailwind CSS, Zustand, Axios |
| AuthService | ASP.NET Core .NET 10: organization onboarding, identity, user administration, BCrypt password hashing, JWT issuance |
| ProjectService | ASP.NET Core .NET 10: tenant-scoped project creation, listing, retrieval and current-assignment lookup |
| Shared | Entity Framework Core 10, entity mappings, migrations, tenant context |
| Database | SQL Server (primary Visual Studio development path); SQLite (portable demo option) |
| API exploration | Swagger / OpenAPI with JWT Bearer authorization on both services |

```text
backend/
  Solution1.sln
  AuthService/
  ProjectService/
  Shared/
frontend/
  web/
demo.mjs
smoke.mjs
verify-swagger.mjs
```

### Reference screenshots

The screenshots included in this repository were captured from the original 2025 version. They remain valid visual references for the 2026 Remastered Edition because the general CSS layout and basic UI structure have not changed. Some screens may illustrate original functionality outside the scope of the reduced edition.

## 3. Multi-tenancy and data ownership

A **tenant** corresponds to a registered organization. Each organization receives a unique `OrganizationId`; users and projects are linked to that ID. All tenants share the same relational database and schema in this implementation, rather than using a separate database per customer.

- **Owner:** initial organization representative; can administer users and projects.
- **Admin:** manages the organization's users and projects.
- **Member, Analyst, Auditor:** additional seeded roles for the role-based access model. Not all planned ERP capabilities for these roles are implemented.
- **Platform operator:** a separate operational responsibility in the business model, not an implemented cross-tenant super-admin console.

AuthService issues a signed JWT containing user identity, organization ID and role claims. ProjectService validates the same token; its request-scoped tenant context derives the organization from the authenticated claims, not from a client-supplied organization ID.

```csharp
.Where(p => p.ProjectId == id && p.OrganizationId == _tenant.OrgId)
```

The data model adds a second safeguard for user-to-project assignments:

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : contains
    ORGANIZATIONS ||--o{ PROJECTS : owns
    USERS ||--o{ USERPROJECTS : assigned
    PROJECTS ||--o{ USERPROJECTS : includes
    USERS ||--o{ USERROLES : holds
    ROLES ||--o{ USERROLES : defines
```

`UserProjects` has composite foreign keys to both `Users (UserId, OrganizationId)` and `Projects (ProjectId, OrganizationId)`. This prevents an assignment linking a user and project from different organizations, even when their individual IDs are valid. Tenant-aware authorization must still be enforced for every operation. This is a demonstration of the isolation design, not a completed security certification.

## 4. Local setup — Windows, Visual Studio and SQL Server

### Step 1 — Prerequisites

- Visual Studio 2026 with the ASP.NET and web development workload and .NET 10 SDK.
- SQL Server (Express is sufficient) and SQL Server Management Studio (SSMS).
- Node.js with npm (Node.js 24 is recommended for the bundled launcher).
- Local ports 5240, 5241 and 5173 available.

Clone or extract the repository to a writable local folder. Start SQL Server and connect to your own instance using **Windows Authentication**. The Windows account running Visual Studio must be able to create the demo database or apply its migrations.

### Step 2 — Configure the two backend services

Open the two files:

- `backend/AuthService/Properties/launchSettings.json`
- `backend/ProjectService/Properties/launchSettings.json`

Set `ConnectionStrings__DefaultConnection` in both to the same local SQL Server connection. Adapt the server name to your own instance.

Example for SQL Express (the double backslash is JSON escaping):

```json
"ConnectionStrings__DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=SaaSErpDemoFresh;Integrated Security=True;TrustServerCertificate=True"
```

For a default SQL Server instance, use `Server=localhost` instead. The supplied launch profiles may contain the original developer's instance name; replace it if necessary. Keep the database name `SaaSErpDemoFresh`: the demo startup guard rejects other database names.

For a fresh installation, the database should be empty or nonexistent. Alternatively, import the included BACPAC as described below. If you already have a compatible demo database, back it up and retain it; the .NET 10 upgrade does not require a schema change. Do not create or apply new migrations merely to silence an EF Core model-difference error. If startup reports pending model changes, stop and investigate before modifying the schema. Do not delete a database containing useful data; back it up before any deliberate reset.

### Optional — Import the included SQL Server database

The repository includes a `.bacpac` export of the working SQL Server database used to test the 2026 Remastered Edition. It contains the database schema and existing demo data, allowing reviewers to explore a populated database instead of starting from scratch.

To import it using SSMS:

1. Connect to your local SQL Server instance using Windows Authentication.
2. Right-click **Databases** and select **Import Data-tier Application**.
3. Select the included `.bacpac` file and specify `SaaSErpDemoFresh` as the destination database name.
4. Complete the import and ensure both backend connection strings point to that database.

Import into a new database; do not overwrite or delete an existing database. If a compatible `SaaSErpDemoFresh` database already exists, you can retain it and skip the import. The BACPAC is optional: the fresh-installation path remains available. When using the imported database, choose a unique organization name if you want to repeat onboarding.

### Step 3 — Build and run the backend

1. Open `backend/Solution1.sln` in Visual Studio.
2. Select the **ERP APIs** startup profile. If unavailable, configure multiple startup projects: AuthService and ProjectService = Start; Shared = None.
3. Build the solution, then press **F5**.
4. AuthService applies the initial EF Core migration and seeds Owner, Admin, Member, Analyst and Auditor. ProjectService waits for database initialization (up to 75 seconds).
5. Keep both backend services running. Verify that both Swagger pages load and display the **Authorize** button.

| Service | Local URL |
| --- | --- |
| AuthService Swagger | http://localhost:5240/swagger |
| ProjectService Swagger | http://localhost:5241/swagger |

No manual SQL schema creation or EF migration command is required. Development launch profiles generate a shared signing key under `%LOCALAPPDATA%\SaaSErpDemoFresh\development.key`. Keep it private and outside Git.

### Step 4 — Configure and run the React frontend

Open a separate Windows Command Prompt at the repository root.

```cmd
cd frontend\web
```

Copy the environment template **before** starting Vite:

```cmd
copy .env.example .env
```

The resulting `.env` must contain:

```dotenv
VITE_API_BASE=http://localhost:5240/api
VITE_API_BASE_PROJECTS=http://localhost:5241/api
```

Install the locked dependencies:

```cmd
npm ci
```

Start the frontend:

```cmd
npm run dev
```

Open **http://localhost:5173/**. Use `localhost` to match the configured CORS origins. If you change `.env` after Vite starts, stop it with Ctrl+C and run the dev command again.

## 5. First run — register an organization and its Owner and Admin

### Option A — Web interface

1. On the login screen, click **Create Organization**.
2. Enter a unique fictional organization name, such as `Northwind`.
3. Enter fictional first and last names for the Owner and Admin. Leave tax and personal identifiers blank.
4. Accept the demo Terms of Service and submit.
5. Copy both generated email/password pairs from the success screen and return to login.
6. Sign in as Owner with the generated temporary password. Complete the password-change form and sign in with the new password if prompted.
7. Repeat for Admin immediately. **Temporary passwords expire 10 minutes after issuance.** Use distinct, strong local test passwords.

The Owner/Admin landing page is the user administration area. Use the Projects navigation link to view the organization's project list.

### Option B — Swagger (API walkthrough)

Open AuthService Swagger at http://localhost:5240/swagger.

**1. Create the organization**

`POST /api/Onboarding/new-organization` — no Bearer token required.

```json
{
  "organizationName": "Northwind",
  "owner": {
    "firstName": "Demo",
    "lastName": "Owner"
  },
  "admin": {
    "firstName": "Demo",
    "lastName": "Admin"
  },
  "termsAccepted": true
}
```

Expected: **201 Created**. The response contains the organization ID, generated email addresses, and a message with both temporary passwords. Save them locally immediately. Use a different organization name if Northwind already exists.

**2. Log in as Owner**

`POST /api/Auth/login`

```json
{
  "email": "demo.owner@northwind.demo",
  "password": "<generated-owner-temporary-password>"
}
```

Expected: **200 OK**, `mustChangePassword: true` and a temporary JWT.

**3. Authorize Swagger**

Click **Authorize**, paste only the token value (without quotes or the `Bearer` prefix), click **Authorize**, then **Close**. Swagger adds the Bearer header to protected requests.

**4. Change the password immediately**

`POST /api/Auth/change-password`

```json
{
  "currentPassword": "<generated-owner-temporary-password>",
  "newPassword": "<your-new-unique-test-password>"
}
```

Expected: **200 OK** and a replacement JWT. Log in again with the new password. Replace the old token using Authorize → Logout → Authorize, and verify `GET /api/Auth/me` returns your organization ID, email and Owner role.

Repeat the login and password-change process for the Admin account, using its own generated email and password. If the temporary password has already expired, login is intentionally rejected with HTTP 401 and IT Support instructions. A production password-reset mechanism is not part of this version. For a local demonstration, use a fresh uniquely named organization if needed; do not reset the entire database.

## 6. Projects — tenant association and user assignments

**Creating a project automatically associates it with the authenticated organization.** It does not automatically assign the project to its creator or to every user.

1. Open ProjectService Swagger at http://localhost:5241/swagger.
2. Authorize with the latest regular Owner or Admin JWT from AuthService.
3. Execute `POST /api/Projects`:

```json
{
  "name": "Northwind ERP Implementation",
  "description": "Inventory, sales and supplier management demonstration."
}
```

Expected: **200 OK** and a generated `projectId`. The backend sets `OrganizationId` from the token.

4. Execute `GET /api/projects` to list projects in this organization, or `GET /api/Projects/{id}` using the exact ID returned by creation.
5. In the React application, sign in as Owner or Admin and navigate to **Projects** to view the corresponding list.

### User-to-project assignments

The intended workflow is for an authorized organization administrator to assign a user to a project within that same tenant. The `UserProjects` model already supports the relationship, assignment date, end date and primary-project flag.

`GET /api/Projects/current` resolves the authenticated user's active assignment, preferring a primary project and then the most recent assignment. If no assignment exists, **404 — No active project assigned** is the expected response.

The current release does **not** expose an assignment-creation API or a UI action for that operation. The Projects UI is a list view. The database model and current-project lookup are present; the write workflow is outside the remastered release scope. Do not mistake a tenant-owned project for a user-assigned project.

Optional read-only inspection in SSMS:

```sql
USE SaaSErpDemoFresh;
SELECT OrganizationId, Name FROM dbo.Organizations;
SELECT ProjectId, OrganizationId, Name FROM dbo.Projects;
SELECT UserId, OrganizationId, Email FROM dbo.Users;
SELECT UserId, ProjectId, OrganizationId, IsPrimary, AssignedAt, EndedAt
FROM dbo.UserProjects;
```

## 7. Alternative quick start — SQLite

With .NET 10 SDK and Node.js installed, run from the repository root:

```sh
node demo.mjs
```

The launcher builds the backend, installs frontend dependencies, checks TypeScript, builds Vite and starts both APIs and the frontend. It supplies the API URLs and a shared temporary JWT key automatically. The SQLite database `demo.db` persists locally; each launcher run rotates the key, so sign in again after restarting. Do not run this launcher at the same time as the Visual Studio services because they use the same ports.

## 8. Validation and scope

The 2026 edition was manually validated during development, with a targeted backend regression check following the upgrade to .NET 10.

| Capability | Validation |
| --- | --- |
| Backend compilation, API startup, existing SQL Server database, Owner authentication, JWT authorization and project listing | Validated on .NET 10 |
| NuGet dependency audit, including transitive dependencies | No known vulnerable packages reported by configured sources |
| Organization onboarding, role seeding, password change, temporary-password expiration, project creation and retrieval, and React sign-in | Validated during development of the 2026 edition, before the framework upgrade |
| Current project lookup without an active assignment | Expected 404 validated during development |

Automated unit and integration test suites, exhaustive cross-tenant and role-matrix validation, and the user-to-project assignment creation workflow are outside the scope of this reduced edition. The frontend and fresh database initialization were not retested after the framework upgrade. Full ERP business modules are not included.

Optional checks (not needed for normal startup), from the repository root with both APIs running:

```sh
node verify-swagger.mjs
node smoke.mjs
```

The first checks Bearer security declarations in both OpenAPI documents. The second creates two test tenants, changes their Owner passwords, creates projects, and checks that cross-tenant project requests return 404. The smoke test leaves its synthetic records in the database.

## 9. Development-only security and publication notes

This repository is deliberately a local MVP, not a production-ready SaaS service. Use fictional data only. Temporary credentials are displayed directly in local onboarding responses; no real credential or personal identifiers belong in the demo.

Before exposing the services publicly, production work would include HTTPS, secure credential delivery and recovery, password policy, stricter privileged account provisioning (including the legacy signup endpoint), enforcement of temporary-token restrictions on all protected operations, dependency patching, comprehensive tenant/role tests, and operational monitoring. The backend NuGet audit reported no known vulnerable packages in the three backend projects using the configured sources after the cryptography dependency update. This is a point-in-time dependency check, not a security certification. The local npm installation reported dependency advisories; they have not been remediated in this release.

Do not commit generated databases, `.env` files, signing keys, credentials, JWTs, build output, `node_modules`, or logs. The intentionally included demo BACPAC is an exception to the database exclusion, provided it contains only fictional test data and no sensitive information. The environment template `.env.example` is intended to be tracked. Keep localhost-only development settings on your machine.

### Common startup issues

| Symptom | What to check |
| --- | --- |
| SQL Server connection fails | Both launch profiles target the running instance; Windows Authentication has access. |
| ProjectService times out | AuthService started and completed migrations/role seeding; both use the same database. |
| React calls `/undefined/auth/login` | Create `.env` from `.env.example` and restart Vite. |
| Swagger returns 401 | Authorize with a current JWT, without quotes or a manual Bearer prefix. |
| Temporary password expired | The 10-minute onboarding rule is intentional; see the recovery limitation above. |
| Current project returns 404 | No active user-to-project assignment exists. |

## 10. Project direction

This edition is a practical, independently runnable technical showcase of the original initiative's multi-tenant foundations, with particular emphasis on EF Core, tenant-scoped access and relational integrity. It intentionally omits the original AI, gateway and cloud integrations and excludes automated unit and integration test suites so that the repository remains a focused, locally runnable showcase.

The long-term B2B ecosystem remains a commercial and architectural vision: independent tenants, shared platform services, and explicitly authorized collaboration across businesses. The current repository demonstrates the foundational tenant boundaries upon which such future capabilities would need to be built.
