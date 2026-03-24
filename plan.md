# Head Start - CRM Client Onboarding Form

## Design Reference

- Figma: [Onboarding Form](https://www.figma.com/design/TS2xe9zSRkOp9F4mEs9Rtg/Onboarding-Form?node-id=0-1&p=f&t=Q7soCbhFNSys7jc6-0)
- Backend API: [Swagger Docs](https://crm-onboarding-form.onrender.com/docs)

---

## Tech Stack

| Layer            | Choice                             | Why                                                              |
| ---------------- | ---------------------------------- | ---------------------------------------------------------------- |
| Framework        | React 18 + TypeScript              | Type safety, component model fits multi-step wizard              |
| Build Tool       | Vite                               | Fast dev server, instant HMR                                     |
| Styling          | Tailwind CSS 3                     | Utility-first, matches the clean design rapidly                  |
| Form Handling    | React Hook Form + Zod              | Best perf for large forms, Zod gives schema-based validation     |
| Global State     | Redux Toolkit (RTK)                | Auth state, wizard navigation, shared across components          |
| API Layer        | RTK Query                          | Auto-generated hooks, caching, token injection, loading states   |
| Icons            | Lucide React                       | Lightweight, consistent icon set                                 |
| File Upload      | react-dropzone                     | Mature, accessible drag-and-drop upload handling                 |
| Routing          | React Router v6                    | Login page vs. onboarding wizard routing                         |

---

## Architecture: How Redux, RTK Query, and React Hook Form Work Together

This is the key question — here's exactly how the three layers divide responsibility:

```
┌─────────────────────────────────────────────────────────────┐
│                        COMPONENT                            │
│                                                             │
│  ┌─────────────────────────┐  ┌──────────────────────────┐  │
│  │   React Hook Form       │  │    RTK Query Hooks        │  │
│  │                         │  │                           │  │
│  │  • Field registration   │  │  • useFetchBasicDetails() │  │
│  │  • Validation (Zod)     │  │  • useSaveBasicDetails()  │  │
│  │  • Dirty/touched state  │  │  • Auto caching           │  │
│  │  • useFieldArray        │  │  • Loading/error states   │  │
│  │  • Per-step submit      │  │  • Token auto-injection   │  │
│  └──────────┬──────────────┘  └──────────┬────────────────┘  │
│             │                            │                   │
│             │  on "Next" click:          │  on mount:        │
│             │  RHF validates → if OK,    │  prefetch data    │
│             │  call RTK mutation         │  from API         │
│             │                            │                   │
└─────────────┼────────────────────────────┼───────────────────┘
              │                            │
              ▼                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Redux Store                               │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  authSlice    │  │  wizardSlice  │  │  RTK Query Cache  │  │
│  │              │  │              │  │                    │  │
│  │ • token      │  │ • currentStep│  │ • basicDetails     │  │
│  │ • refresh    │  │ • maxStep    │  │ • pocs             │  │
│  │ • user email │  │              │  │ • modules          │  │
│  └──────────────┘  └──────────────┘  │ • pipeline         │  │
│                                       │ • integrations     │  │
│                                       │ • ...etc           │  │
│                                       └───────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### What goes where:

| Concern                          | Handled by         | NOT by          |
| -------------------------------- | ------------------ | --------------- |
| Field values, validation, errors | React Hook Form    | Redux           |
| API calls (fetch/save)           | RTK Query          | manual fetch    |
| Caching server responses         | RTK Query          | Redux slice     |
| JWT token storage & injection    | Redux authSlice    | localStorage    |
| Current step (1-7)               | Redux wizardSlice  | React Context   |
| Loading/error UI states          | RTK Query hooks    | manual useState |

### Flow when user clicks "Next":

1. React Hook Form runs Zod validation on current step's fields
2. If validation passes → call the RTK Query mutation (e.g., `saveBasicDetails`)
3. Mutation sends data to API with Bearer token auto-injected
4. On success → dispatch `wizardSlice.nextStep()`
5. Next step component mounts → RTK Query auto-fetches that step's data (if any)
6. RHF `reset()` fills in the form with fetched data (for edit/resume scenarios)

### Flow when user clicks "Back":

1. No API call needed — RTK Query cache already has the previous step's data
2. Dispatch `wizardSlice.prevStep()`
3. Previous step component mounts, RHF `reset()` with cached data

---

## Complete API Mapping

Base URL: `https://crm-onboarding-form.onrender.com`
Auth: Bearer token (HTTPBearer) on all `/client/*` endpoints

### Auth Endpoints

| Endpoint               | Method | Request Body                    | Response                  | Used In     |
| ---------------------- | ------ | ------------------------------- | ------------------------- | ----------- |
| `/auth/send-otp`       | POST   | `{ email }`                     | `{}`                      | Login page  |
| `/auth/verify-otp`     | POST   | `{ email, otp }`                | JWT tokens                | Login page  |
| `/auth/refresh-token`  | POST   | `?refresh_token=<token>` (query)| New access token          | Auth middleware |

### Step 1 — Basic Details

| Endpoint                   | Method | Request / Response Schema          |
| -------------------------- | ------ | ---------------------------------- |
| `/client/basic-details`    | GET    | → `ClientBasicDetailsResponse { institution_name, country, state, city, address, website, id }` |
| `/client/basic-details`    | POST   | ← `ClientBasicDetailsSchema { institution_name, country, state, city, address, website }` |
| `/client/basic-details`    | PUT    | ← Same as POST (for update)       |
| `/client/pocs`             | GET    | → `ClientPOCResponse[] { id, name, email, mobile, is_primary }` |
| `/client/pocs`             | POST   | ← `ClientPOCCreate { name, email, mobile, is_primary? }` |
| `/client/pocs/{poc_id}`    | PUT    | ← `ClientPOCUpdate { name?, email?, mobile?, is_primary? }` |

### Step 2 — Services & Volumes

| Endpoint                       | Method | Request / Response Schema          |
| ------------------------------ | ------ | ---------------------------------- |
| `/client/tentative-counts/`    | GET    | → `TentativeCountsResponse { id, client_id, lead_intake, application_count, raw_data_count, crm_count, widget_count }` |
| `/client/tentative-counts/`    | POST   | ← `TentativeCountsUpsert { lead_intake?, application_count?, raw_data_count?, crm_count?, widget_count? }` (all default to 0) |
| `/client/integrations/`        | GET    | → `IntegrationListResponse { integrations: [{ integration_id, name, is_enabled, config: {} }] }` |
| `/client/integrations/`        | POST   | ← `IntegrationConfig[] [{ integration_id, is_enabled, config: {} }]` |

### Step 3 — Modules & Subscriptions

| Endpoint              | Method | Request / Response Schema          |
| --------------------- | ------ | ---------------------------------- |
| `/client/modules`     | GET    | → `ClientModulesResponse { modules: [{ module_id, module_name, is_enabled }], comment? }` |
| `/client/modules`     | POST   | ← `ClientModulesUpsertRequest { selected_module_ids: number[], comment? }` |
| `/client/modules`     | PUT    | ← Same as POST (for update)       |

**Note:** Module list comes from the GET response — the backend provides all available modules with `is_enabled` flags. Don't hardcode modules on the frontend.

### Step 4 — Lead Pipeline (Stages & Tags)

| Endpoint                   | Method | Request / Response Schema          |
| -------------------------- | ------ | ---------------------------------- |
| `/client/pipeline/config`  | GET    | → `PipelineConfigResponse { stages: [{ id, name, position, comment?, is_enabled, sub_stages: [{ id, name, position, is_enabled }] }], tags: [{ id, name, is_enabled }] }` |
| `/client/pipeline/config`  | POST   | ← `PipelineConfigCreate { stages: [{ name, position, comment?, is_enabled, sub_stages: [{ name, position, is_enabled }] }], tags: [{ name, is_enabled }] }` |

### Step 5 — Application Form Builder

| Endpoint                        | Method | Request / Response Schema          |
| ------------------------------- | ------ | ---------------------------------- |
| `/client/form-builder/config`   | GET    | → `FormConfigResponse { sections: [{ id, section_id, is_enabled, comment_text?, fields: [{ field_id, is_enabled, is_required, id }] }] }` |
| `/client/form-builder/config`   | POST   | ← `FormConfigCreate { sections: [{ section_id, is_enabled, comment_text?, fields: [{ field_id, is_enabled, is_required }] }] }` |

**Note:** This step is about *configuring which fields appear* on the application form (toggle sections, toggle fields, set required). The field labels come from the GET response.

### Step 6 — Domain & Documents

| Endpoint                              | Method | Request / Response Schema          |
| ------------------------------------- | ------ | ---------------------------------- |
| `/client/domain/`                     | GET    | → `DomainConfigResponse { main_domain, subdomain }` |
| `/client/domain/`                     | POST   | ← `DomainConfigUpdate { main_domain, subdomain }` |
| `/client/onboarding-documents/`       | GET    | → `DocumentResponse[] [{ code, name, is_mandatory, file_url?, uploaded_at? }]` |
| `/client/onboarding-documents/`       | POST   | ← `multipart/form-data { code: string, file: binary }` |
| `/client/onboarding-documents/validate` | GET  | → Validates all mandatory docs uploaded |

### Additional Endpoints (not visible in Figma but available)

| Endpoint                                         | Method | Purpose                              |
| ------------------------------------------------ | ------ | ------------------------------------ |
| `/client/crm-info/`                              | GET    | Fetch CRM migration info             |
| `/client/crm-info/`                              | POST   | `{ using_crm, crm_name?, want_data_migration?, previous_crm_name? }` |
| `/client/crm-documents/`                         | GET    | Fetch CRM migration documents        |
| `/client/crm-documents/upload/{document_type_id}`| POST   | Upload CRM migration doc (multipart) |
| `/client/payment/`                               | GET    | Fetch payment providers              |
| `/client/payment/`                               | POST   | `{ provider, credentials: {} }`      |
| `/client/payment/disable/{provider}`             | POST   | Disable a payment provider           |

### Submission

| Endpoint                    | Method | Purpose                            |
| --------------------------- | ------ | ---------------------------------- |
| `/client/submit`            | POST   | Final submission (triggers Step 7)  |
| `/client/submission-status` | GET    | Check if already submitted          |

---

## Page-by-Page Breakdown

### 0. Login / Dashboard Page

**Layout:** Split-screen — left 60% branding (blue gradient + Head Start logo + tagline), right 40% login card.

| Element                | Details                                    |
| ---------------------- | ------------------------------------------ |
| Logo                   | "HEAD START" with lightning bolt icon       |
| Tagline                | "SIMPLE. SECURE. FAST"                     |
| Email input            | Placeholder: "Email Address*"              |
| Generate OTP button    | Blue, full-width within the card           |
| OTP input              | Appears after OTP is generated             |
| Login button           | Blue, replaces/appears below OTP input     |
| Footer                 | Help icon (left), social icons (right): LinkedIn, Facebook, Globe |

**API Flow:**
1. User enters email → `POST /auth/send-otp { email }`
2. OTP field slides in
3. User enters OTP → `POST /auth/verify-otp { email, otp }`
4. Store access + refresh tokens in Redux `authSlice`
5. Redirect to Step 1

---

### 1. Step 1 — Basic Details

**On mount:** `GET /client/basic-details` + `GET /client/pocs` → prefill form if data exists

**Section A: Basic Details**

| Field             | Type        | Required | API field            |
| ----------------- | ----------- | -------- | -------------------- |
| Institution Name  | Text input  | Yes      | `institution_name`   |
| Country           | Dropdown    | Yes      | `country`            |
| State             | Dropdown    | Yes      | `state`              |
| City              | Dropdown    | Yes      | `city`               |
| Address           | Text input  | Yes      | `address`            |
| Main Website URL  | Text input  | Yes      | `website` (URI)      |

**Section B: POC Details (Point of Contact)**

| Field      | Type       | Required | API field   |
| ---------- | ---------- | -------- | ----------- |
| Name       | Text input | Yes      | `name`      |
| Mobile No  | Text input | Yes      | `mobile`    |
| Mail ID    | Text input | Yes      | `email`     |
| + Button   | Action     | —        | Creates new POC via `POST /client/pocs` |

**On "Next":**
1. Validate with Zod → `POST /client/basic-details` (or PUT if updating)
2. For each POC → `POST /client/pocs` (or `PUT /client/pocs/{poc_id}`)

---

### 2. Step 2 — Services and Volumes (Tentative Annually)

**On mount:** `GET /client/tentative-counts/` + `GET /client/integrations/`

**Section A: Volume Counts**

| Field                                | API field            |
| ------------------------------------ | -------------------- |
| Lead Intake                          | `lead_intake`        |
| Application Count                    | `application_count`  |
| Raw Data Count                       | `raw_data_count`     |
| CRM (Profile count)                  | `crm_count`          |
| Widgets (Lead Generation Form) Count | `widget_count`       |

**Section B: Integration Toggles**

Each integration from `GET /client/integrations/` has: `{ integration_id, name, is_enabled, config: {} }`

| Integration  | Sub-fields (stored in `config` object)                          |
| ------------ | --------------------------------------------------------------- |
| SMS          | count, dlt_setup (bool), sender_id, dlt_id                     |
| WhatsApp     | count                                                           |
| E-Mail       | count or similar config                                         |

**On "Next":**
1. `POST /client/tentative-counts/` with volume data
2. `POST /client/integrations/` with integration array

---

### 3. Step 3 — Modules and Subscriptions

**On mount:** `GET /client/modules` → returns all available modules with `is_enabled` flags

The response provides `modules: [{ module_id, module_name, is_enabled }]`. Render each as a checkbox card. The user toggles them.

**On "Next":**
`POST /client/modules { selected_module_ids: [1, 3, 5, ...], comment: "..." }`

---

### 4. Step 4 — Lead Stages & Tags

**On mount:** `GET /client/pipeline/config` → returns existing stages/sub-stages/tags

**Accordion UI:**
- Each stage = collapsible accordion item
- Sub-stages = checkboxes inside each stage
- User can add custom sub-stages (dynamic)
- "Confused? Add Comments" → maps to `comment` field on each stage

**On "Next":**
```json
POST /client/pipeline/config
{
  "stages": [
    {
      "name": "Admission Confirmed",
      "position": 1,
      "is_enabled": true,
      "comment": "...",
      "sub_stages": [
        { "name": "Provisional Admission", "position": 1, "is_enabled": true },
        { "name": "Custom Stage", "position": 2, "is_enabled": true }
      ]
    }
  ],
  "tags": [
    { "name": "Hot Lead", "is_enabled": true }
  ]
}
```

---

### 5. Step 5 — Application Form Builder

**On mount:** `GET /client/form-builder/config` → returns sections with fields

This step is NOT about filling in personal details — it's about **configuring which fields appear** on the student-facing application form. Each section has a toggle (enabled/disabled), and each field within can be toggled + set as required.

**Section A: Preferences Details** (toggle to enable/disable entire section)
- Fields: 1st Preference through 5th Preference
- Comment textarea → `comment_text`

**Section B: Personal Details** (toggle to enable/disable)
- Fields: First Name, Middle Name, Last Name, Email, etc.
- Each field has `is_enabled` and `is_required` toggles

**On "Next":**
```json
POST /client/form-builder/config
{
  "sections": [
    {
      "section_id": 1,
      "is_enabled": true,
      "comment_text": "...",
      "fields": [
        { "field_id": 101, "is_enabled": true, "is_required": true },
        { "field_id": 102, "is_enabled": false, "is_required": false }
      ]
    }
  ]
}
```

---

### 6. Step 6 — Domain & Document Upload

**On mount:** `GET /client/domain/` + `GET /client/onboarding-documents/`

**Section A: Domain**

| Field          | API field      |
| -------------- | -------------- |
| Domain Name    | `main_domain`  |
| Subdomain URL  | `subdomain`    |

**Section B: Documents**

The `GET /client/onboarding-documents/` returns a list like:
```json
[
  { "code": "LOGO", "name": "Logo File", "is_mandatory": true, "file_url": null },
  { "code": "THEME", "name": "Theme Image for Login Page", "is_mandatory": false, "file_url": null },
  { "code": "COI", "name": "Company Incorporation Certificate", "is_mandatory": true, "file_url": null },
  ...
]
```

Each document upload → `POST /client/onboarding-documents/` with `multipart/form-data { code, file }`

**On "Submit":**
1. `POST /client/domain/` with domain data
2. Upload all selected files (each is a separate POST)
3. `GET /client/onboarding-documents/validate` → confirm all mandatory docs uploaded
4. `POST /client/submit` → final submission
5. Navigate to Thank You page

---

### 7. Step 7 — Thank You / Confirmation

- Progress bar at 100%
- All sidebar steps marked complete
- Centered message: **"Thank you for submission"**
- Can check status via `GET /client/submission-status`

---

## Global Layout Structure

```
┌─────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌────────────────────────────────────┐ │
│ │          │ │  Step X         ═══════════════     │ │
│ │  LOGO    │ │                                    │ │
│ │    >     │ │  Section Title                     │ │
│ │  (1)     │ │  ┌──────────────────────────────┐  │ │
│ │   │      │ │  │  Form fields ...             │  │ │
│ │  (2)     │ │  │                              │  │ │
│ │   │      │ │  └──────────────────────────────┘  │ │
│ │  (3)     │ │                                    │ │
│ │   │      │ │           [BACK]  [NEXT]           │ │
│ │  ...     │ │                                    │ │
│ │  (7)     │ │                                    │ │
│ └──────────┘ └────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

- **Left Sidebar** (~80px wide, blue background): Logo at top, collapsible toggle `>`, vertical step indicator (1–7) with active/completed/upcoming states
- **Main Content Area**: Step title, progress bar, form sections, navigation buttons
- Sidebar is collapsible (the `>` arrow toggles it)

---

## Folder Structure

```
src/
├── assets/                        # Logo, images
├── components/
│   ├── ui/                        # Reusable primitives
│   │   ├── TextInput.tsx
│   │   ├── SelectDropdown.tsx
│   │   ├── NumberInput.tsx
│   │   ├── ToggleSwitch.tsx
│   │   ├── Checkbox.tsx
│   │   ├── CheckboxCard.tsx
│   │   ├── Textarea.tsx
│   │   ├── FileUploadCard.tsx
│   │   ├── Button.tsx
│   │   ├── ProgressBar.tsx
│   │   └── Accordion.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx            # Blue sidebar with step indicator
│   │   ├── StepIndicator.tsx      # Vertical 1-7 circles with connecting lines
│   │   └── FormLayout.tsx         # Wrapper: sidebar + main content area
│   └── login/
│       └── LoginCard.tsx
├── pages/
│   ├── LoginPage.tsx
│   ├── OnboardingPage.tsx         # Hosts the wizard, reads wizardSlice
│   └── ThankYouPage.tsx
├── steps/                         # One component per wizard step
│   ├── Step1BasicDetails.tsx
│   ├── Step2ServicesVolumes.tsx
│   ├── Step3Modules.tsx
│   ├── Step4LeadStages.tsx
│   ├── Step5ApplicationForm.tsx
│   └── Step6DomainDocuments.tsx
├── schemas/                       # Zod validation schemas, one per step
│   ├── step1Schema.ts
│   ├── step2Schema.ts
│   ├── step3Schema.ts
│   ├── step4Schema.ts
│   ├── step5Schema.ts
│   └── step6Schema.ts
├── store/                         # Redux Toolkit
│   ├── store.ts                   # configureStore with RTK Query middleware
│   ├── slices/
│   │   ├── authSlice.ts           # token, refreshToken, email, isAuthenticated
│   │   └── wizardSlice.ts         # currentStep, maxCompletedStep
│   └── api/
│       ├── baseApi.ts             # createApi with baseQuery + token injection
│       ├── authApi.ts             # sendOtp, verifyOtp, refreshToken
│       ├── basicDetailsApi.ts     # fetchBasicDetails, saveBasicDetails
│       ├── pocApi.ts              # fetchPocs, createPoc, updatePoc
│       ├── tentativeCountsApi.ts  # fetchCounts, saveCounts
│       ├── integrationsApi.ts     # fetchIntegrations, saveIntegrations
│       ├── modulesApi.ts          # fetchModules, saveModules
│       ├── pipelineApi.ts         # fetchPipeline, savePipeline
│       ├── formBuilderApi.ts      # fetchFormConfig, saveFormConfig
│       ├── domainApi.ts           # fetchDomain, saveDomain
│       ├── documentsApi.ts        # fetchDocuments, uploadDocument, validateDocuments
│       └── submissionApi.ts       # submitForm, checkSubmissionStatus
├── hooks/
│   ├── useMultiStepForm.ts        # Step navigation (dispatches wizardSlice actions)
│   └── useAuth.ts                 # Login flow, token refresh logic
├── types/
│   └── onboarding.ts              # TypeScript interfaces matching API schemas
├── App.tsx
├── main.tsx
└── index.css                      # Tailwind directives
```

---

## RTK Query Setup Pattern

### Base API with auto token injection

```typescript
// store/api/baseApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

export const baseApi = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: "https://crm-onboarding-form.onrender.com",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: [
    "BasicDetails", "POCs", "TentativeCounts", "Integrations",
    "Modules", "Pipeline", "FormConfig", "Domain", "Documents",
  ],
  endpoints: () => ({}),
});
```

### Example: Step 1 API slice (inject into baseApi)

```typescript
// store/api/basicDetailsApi.ts
import { baseApi } from "./baseApi";

export const basicDetailsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    fetchBasicDetails: build.query({
      query: () => "/client/basic-details",
      providesTags: ["BasicDetails"],
    }),
    saveBasicDetails: build.mutation({
      query: (body) => ({ url: "/client/basic-details", method: "POST", body }),
      invalidatesTags: ["BasicDetails"],
    }),
    updateBasicDetails: build.mutation({
      query: (body) => ({ url: "/client/basic-details", method: "PUT", body }),
      invalidatesTags: ["BasicDetails"],
    }),
  }),
});

export const {
  useFetchBasicDetailsQuery,
  useSaveBasicDetailsMutation,
  useUpdateBasicDetailsMutation,
} = basicDetailsApi;
```

### Example: Using in a step component

```typescript
// steps/Step1BasicDetails.tsx
const Step1BasicDetails = () => {
  const { data, isLoading } = useFetchBasicDetailsQuery();
  const [saveDetails] = useSaveBasicDetailsMutation();

  const form = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: data ?? {},           // prefill from API cache
  });

  const onSubmit = async (values) => {
    await saveDetails(values).unwrap();  // send to API
    dispatch(nextStep());                // advance wizard
  };

  if (isLoading) return <Spinner />;
  return <form onSubmit={form.handleSubmit(onSubmit)}>...</form>;
};
```

---

## Redux Store Shape

```typescript
{
  auth: {
    token: string | null,
    refreshToken: string | null,
    email: string | null,
    isAuthenticated: boolean,
  },
  wizard: {
    currentStep: number,      // 1-7
    maxCompletedStep: number,  // highest step completed (for sidebar navigation)
  },
  [baseApi.reducerPath]: {
    // RTK Query auto-managed cache:
    // queries: { fetchBasicDetails, fetchPocs, fetchModules, ... }
    // mutations: { saveBasicDetails, createPoc, ... }
  }
}
```

---

## Build Order (Recommended)

### Phase 1: Project Setup & Foundation

1. **Scaffold the project** — `npm create vite@latest . -- --template react-ts`
2. **Install dependencies:**
   ```bash
   npm install react-router-dom react-hook-form @hookform/resolvers zod
   npm install @reduxjs/toolkit react-redux
   npm install lucide-react react-dropzone
   npm install -D tailwindcss @tailwindcss/vite
   ```
3. **Configure Tailwind** — add directives to `index.css`
4. **Set up Redux store** — `store.ts`, `authSlice.ts`, `wizardSlice.ts`, `baseApi.ts`
5. **Set up routing** — `LoginPage`, `OnboardingPage`, `ThankYouPage`
6. **Add auth guard** — Protected route that checks `isAuthenticated`

### Phase 2: Layout Shell

7. **Build `FormLayout.tsx`** — The overall page structure (sidebar + content area)
8. **Build `Sidebar.tsx`** — Blue sidebar with logo, collapse toggle
9. **Build `StepIndicator.tsx`** — Vertical numbered circles (1–7) with active/completed states, reads `wizardSlice.currentStep`
10. **Build `ProgressBar.tsx`** — Horizontal bar at the top of content area

### Phase 3: Reusable UI Components

11. **Build all `ui/` components** — `TextInput`, `SelectDropdown`, `NumberInput`, `ToggleSwitch`, `Checkbox`, `CheckboxCard`, `Textarea`, `FileUploadCard`, `Button`, `Accordion`
12. Each component should:
    - Accept `register` / `control` props from React Hook Form
    - Handle error display (red border + message)
    - Be fully typed with TypeScript

### Phase 4: RTK Query API Layer + Wizard Infrastructure

13. **Create all API slices** — One file per API group (see folder structure)
14. **Create TypeScript types** — `types/onboarding.ts` matching all API schemas
15. **Create Zod schemas** — One per step (import into step components)
16. **Create `useMultiStepForm.ts`** — dispatches `nextStep()` / `prevStep()` / `goToStep(n)`
17. **Create `useAuth.ts`** — login flow, token refresh, logout

### Phase 5: Build Each Step (one at a time)

18. **Step 1 — Basic Details**
    - Prefetch: `useFetchBasicDetailsQuery()` + `useFetchPocsQuery()`
    - Save: `useSaveBasicDetailsMutation()` + `useCreatePocMutation()`
    - Cascading Country → State → City dropdowns
    - Dynamic POC rows with `useFieldArray`
19. **Step 2 — Services & Volumes**
    - Prefetch: `useFetchTentativeCountsQuery()` + `useFetchIntegrationsQuery()`
    - Toggle switches that reveal/hide sub-fields
20. **Step 3 — Modules & Subscriptions**
    - Prefetch: `useFetchModulesQuery()` → renders module list from API
    - Save: `useSaveModulesMutation({ selected_module_ids, comment })`
21. **Step 4 — Lead Stages & Tags**
    - Prefetch: `useFetchPipelineQuery()`
    - Accordion + dynamic sub-stage creation with `useFieldArray`
22. **Step 5 — Application Form**
    - Prefetch: `useFetchFormConfigQuery()`
    - Two togglable sections, each with togglable fields
23. **Step 6 — Domain & Documents**
    - Prefetch: `useFetchDomainQuery()` + `useFetchDocumentsQuery()`
    - File upload via `useUploadDocumentMutation()` (multipart/form-data)
    - On submit: save domain → upload files → validate → `POST /client/submit`

### Phase 6: Login Page

24. **Build `LoginPage.tsx`** — Split-screen layout
25. **Build `LoginCard.tsx`** — Email → Generate OTP → OTP → Login flow
26. Use `useSendOtpMutation()` and `useVerifyOtpMutation()` from `authApi.ts`

### Phase 7: Polish & Thank You

27. **Build Thank You page** — Step 7, check `GET /client/submission-status`
28. **Add transitions/animations** — Step transitions (fade or slide)
29. **Responsive design** — Sidebar collapses on mobile, form fields stack
30. **Token refresh** — Intercept 401s, call `/auth/refresh-token`, retry original request
31. **Accessibility** — Labels, ARIA attributes, keyboard navigation

---

## Key Design Tokens (from Figma)

| Token               | Value                          |
| -------------------- | ------------------------------ |
| Primary Blue         | `#2196F3` or `#1E88E5`        |
| Sidebar Blue         | `#0D47A1` to `#1565C0` gradient |
| Background           | `#F5F5F5` (light gray)        |
| Card Background      | `#FFFFFF`                     |
| Text Primary         | `#212121`                     |
| Text Secondary       | `#757575`                     |
| Border               | `#E0E0E0`                     |
| Success/Complete     | `#4CAF50`                     |
| Button Blue          | `#2196F3`                     |
| Button Gray (Back)   | `#616161`                     |
| Upload Green         | `#4CAF50`                     |
| Upload Orange        | `#FF9800`                     |
| Add Sub Stage Red    | `#F44336`                     |
| Font Family          | Inter or Roboto (sans-serif)  |

---

## Things to Watch Out For

1. **Cascading dropdowns (Step 1)** — Country/State/City must load options dynamically. Use a free API like `countriesnow.space` or bundle a static JSON.
2. **Dynamic field arrays (Step 1 & 4)** — Use RHF's `useFieldArray` for POC rows and lead sub-stages.
3. **Conditional fields (Step 2)** — When a toggle is OFF, exclude those fields from validation.
4. **File uploads are separate POSTs (Step 6)** — Each document is uploaded individually via multipart/form-data. Show upload progress per file.
5. **API returns module/field lists (Steps 3 & 5)** — Don't hardcode these. The GET endpoint provides available modules and form fields; just render what the API gives you.
6. **Token refresh on 401** — RTK Query supports `baseQueryWithReauth` pattern. Implement this so expired tokens are silently refreshed.
7. **Resume capability** — Because each step saves to the API independently, a user can close the browser and resume later. On app load, check `GET /client/submission-status` and prefetch all step data to determine where they left off.
8. **Sidebar step navigation** — Allow clicking completed steps to jump back. Use `maxCompletedStep` from `wizardSlice`.

---

## Estimated Effort

| Phase                        | Time Estimate  |
| ---------------------------- | -------------- |
| Phase 1: Setup + Redux       | 2–3 hours      |
| Phase 2: Layout Shell         | 2–3 hours      |
| Phase 3: UI Components        | 3–4 hours      |
| Phase 4: RTK Query + Infra    | 3–4 hours      |
| Phase 5: All 6 Steps          | 10–14 hours    |
| Phase 6: Login Page            | 2–3 hours      |
| Phase 7: Polish + Token Mgmt  | 4–5 hours      |
| **Total**                     | **~26–36 hours** |

---

## Summary

This is a **7-screen multi-step CRM onboarding wizard** for "Head Start" backed by a FastAPI backend with 20+ endpoints. The architecture uses three complementary layers:

- **React Hook Form + Zod** — owns field-level state, validation, and dynamic arrays
- **RTK Query** — owns all API communication, caching, and loading states
- **Redux Toolkit slices** — owns auth tokens and wizard navigation state

Each step prefetches its data on mount (enabling resume from any step) and saves independently to the API on "Next". Don't duplicate API response data in Redux slices — let RTK Query's cache be the single source of truth for server state.
