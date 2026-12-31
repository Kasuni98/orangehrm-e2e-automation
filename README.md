# 💻 OrangeHRM E2E Test Automation

An **individual software testing and automation project** for practicing and demonstrating end-to-end testing with **Playwright, TypeScript**, and the **public OrangeHRM demo application**.

The project focuses on login coverage and selected HR workflows. It uses reusable page objects, shared authentication fixtures, organized test suites, and test-owned data for supported create/update/delete scenarios.

> **🌐 Target application:** [OrangeHRM Open Source Demo](https://opensource-demo.orangehrmlive.com/)
>
> This is an independent portfolio/learning project. It is not affiliated with or endorsed by OrangeHRM. The demo site is public, shared, and may change or be unavailable. Mutating tests create or modify records in that environment, so use them cautiously. Prefer an isolated test instance for regular or CI execution.

## 📑 Table of Contents

- [🎯 Project Goals](#-project-goals)
- [🛠️ Technology](#️-technology)
- [🧪 Coverage](#-coverage)
- [🏗️ Framework Design](#️-framework-design)
- [🤖 AI-Assisted Test Automation](#-ai-assisted-test-automation)
- [📂 Project Structure](#-project-structure)
- [📋 Prerequisites](#-prerequisites)
- [⚙️ Setup](#️-setup)
- [🔧 Configuration](#-configuration)
- [▶️ Running Tests](#️-running-tests)
- [📊 Reports and Debugging](#-reports-and-debugging)
- [🔄 CI](#-ci)
- [🔒 Data and Safety Notes](#-data-and-safety-notes)
- [⚠️ Known Limitations](#️-known-limitations)
- [🚀 Ideas for Further Work](#-ideas-for-further-work)
- [👩‍💻 About This Project](#-about-this-project)

## 🎯 Project Goals

- Automate important login and HR application user journeys.
- Keep test scenarios separate from reusable page interactions.
- Exercise positive, negative, responsive, UI, regression, and selected API behaviors.
- Validate selected module navigation and workflows.
- Use uniquely generated records and clean up records created by mutating tests.
- Keep the codebase understandable and extensible as an individual project.

## 🛠️ Technology

| Technology | Use |
|---|---|
| TypeScript | Test and page-object implementation |
| Node.js and npm | Runtime and dependency management |
| Playwright Test | Browser automation, assertions, fixtures, and reporting |
| Chromium, Firefox, WebKit | Configured Playwright browser projects |
| GitHub Actions | CI workflow |

## 🧪 Coverage

### 🔐 Login

The login suites cover:

- Successful login and dashboard navigation.
- Invalid credentials and required-field validation.
- Login form interaction and session persistence after dashboard refresh.
- Login page endpoint/bootstrap response.
- Password masking, HTTPS usage, keyboard focus, and login form usability.
- Login page layout at mobile, tablet, and desktop viewport sizes.

The security-related test is a limited UI smoke check; it is not a penetration test or a full security assessment.

### 🏢 HR Modules

| Area | Current coverage |
|---|---|
| Module navigation | Authenticated navigation checks for Dashboard, Admin, PIM, Leave, Time, Recruitment, My Info, Performance, Directory, Maintenance, Claim, and Buzz |
| Admin | Creates a test employee and system user, updates user status, then deletes the test-owned records |
| PIM | Creates, edits, and deletes a test-owned employee |
| Buzz | Creates, edits, and deletes a test-owned post |
| Claim | Creates and cancels a test-owned claim |
| Recruitment | Creates, edits, and deletes a test-owned candidate |
| Time | Creates, edits, and deletes a test-owned project |
| Leave | Entitlement, apply, and cancellation lifecycle when the demo has a configured leave period |
| My Info | Contact Details navigation and basic content validation |
| Performance | Required-field validation for the Add Review form |
| Time and Buzz read-only checks | Required employee selection for timesheet navigation and visibility of the Buzz composer |

### 📌 Coverage Boundaries

- The Leave lifecycle test is conditionally skipped when the shared demo has no configured Vacation leave period. A skipped test means the workflow was not exercised in that run.
- Performance review create/edit/delete is not currently covered. The shared demo has not consistently provided an eligible reviewer.
- The API suite currently checks the login page endpoint/bootstrap; it does not provide comprehensive authenticated API coverage.
- Not every OrangeHRM module or feature has CRUD coverage. Navigation and selected workflows are not equivalent to exhaustive application coverage.

### 📈 Project Test Summary

The current Playwright listing contains **18 test specification files** and **36 test cases per browser project**. The case count includes parameterized navigation and viewport checks. Seven cases are tagged `@mutating`; the other 29 are non-mutating. The Leave lifecycle case may be skipped when its demo prerequisite is unavailable.

| Test category | Spec files | Test cases |
|---|---:|---:|
| API | 1 | 1 |
| End-to-end login | 3 | 4 |
| Functional | 1 | 1 |
| HR modules | 9 | 24 |
| Regression | 1 | 1 |
| Responsive | 1 | 3 |
| Security smoke | 1 | 1 |
| UI/visual smoke | 1 | 1 |
| **Total** | **18** | **36** |

The configured browser projects are Chromium, Firefox, and WebKit. A full multi-browser run schedules **108 browser-specific test entries** (36 cases in each project); actual results can vary with the live demo and its available data.

## 🏗️ Framework Design

The project follows a Page Object Model (POM) approach:

- **`pages/`** — Page objects contain UI locators and reusable interactions.
- **`tests/`** — Test specifications group scenarios by test purpose or application module.
- **`fixtures/`** — Shared Playwright fixtures, including an authenticated page.
- **`data/`** — Login data, viewports, and module route definitions.
- **`api/`** — Small API helper(s) used by API-oriented tests.
- **`playwright.config.ts`** — Test discovery, base URL, browser projects, and reporting.

Tests marked with `@mutating` create, update, or delete application records. Keep assertions and test intent in the test specifications; keep reusable page interaction logic in page objects.

## 🤖 AI-Assisted Test Automation

AI-assisted tools are used to support and accelerate automation development, including:

- Generating and refining Playwright test script suggestions.
- Assisting with test scenario implementation and automation code writing.
- Suggesting locator strategies and reusable code improvements.
- Supporting debugging, error analysis, and code refinement.
- Reviewing automation scripts for readability, maintainability, and consistency.

AI-generated suggestions are reviewed, validated, and adapted to the application requirements before being incorporated into the automation framework.

## 📂 Project Structure

```text
orangehrm-e2e-automation/
├── .github/
│   └── workflows/
│       └── playwright.yml
├── api/
│   └── AuthApiClient.ts
├── data/
│   ├── login.data.ts
│   └── modules.data.ts
├── fixtures/
│   └── auth.fixture.ts
├── pages/
│   ├── AdminUsersPage.ts
│   ├── AppNavigationPage.ts
│   ├── BuzzPage.ts
│   ├── ClaimPage.ts
│   ├── LeavePage.ts
│   ├── LoginPage.ts
│   ├── PimEmployeePage.ts
│   ├── RecruitmentCandidatesPage.ts
│   └── TimeProjectsPage.ts
├── tests/
│   ├── api/
│   │   └── auth.api.spec.ts
│   ├── e2e/
│   │   ├── login.negative.spec.ts
│   │   ├── login.positive.spec.ts
│   │   └── login.session.spec.ts
│   ├── functional/
│   │   └── login.functional.spec.ts
│   ├── modules/
│   │   ├── admin.system-user-crud.spec.ts
│   │   ├── buzz.post-crud.spec.ts
│   │   ├── claim.request-lifecycle.spec.ts
│   │   ├── leave.request-lifecycle.spec.ts
│   │   ├── modules.navigation.spec.ts
│   │   ├── modules.read-only-workflows.spec.ts
│   │   ├── pim.employee-crud.spec.ts
│   │   ├── recruitment.candidate-crud.spec.ts
│   │   └── time.project-crud.spec.ts
│   ├── regression/
│   │   └── login.regression.spec.ts
│   ├── responsive/
│   │   └── login.responsive.spec.ts
│   ├── security/
│   │   └── login.security.spec.ts
│   └── visual/
│       └── login.ui.spec.ts
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── tsconfig.json
```

## 📋 Prerequisites

- Node.js LTS and npm.
- Git, if cloning the repository.
- Network access to the configured OrangeHRM demo.
- Playwright browser binaries for the browser projects you intend to run.

## ⚙️ Setup

From the project directory:

```bash
npm ci
npx playwright install
npx tsc --noEmit
```

To install only Chromium for Chromium-focused runs:

```bash
npx playwright install chromium
```

On Linux CI machines, install browser operating-system dependencies with:

```bash
npx playwright install --with-deps
```

## 🔧 Configuration

The configured base URL is the public OrangeHRM demo in `playwright.config.ts`. The login test data reads these optional environment variables:

- `ORANGEHRM_USERNAME`
- `ORANGEHRM_PASSWORD`

If they are not set, the tests use the public demo credentials defined in `data/login.data.ts`. Those defaults are for the demo only; never use production credentials in this project.

**PowerShell:**

```powershell
$env:ORANGEHRM_USERNAME = "your-test-username"
$env:ORANGEHRM_PASSWORD = "your-test-password"
```

**macOS/Linux shell:**

```bash
export ORANGEHRM_USERNAME="your-test-username"
export ORANGEHRM_PASSWORD="your-test-password"
```

Do not commit passwords, tokens, private URLs, or other credentials. The project reads process environment variables directly; a `.env` file is not loaded by the current configuration.

## ▶️ Running Tests

### 🟢 Non-Mutating Tests

The default `npm test` script excludes tests tagged `@mutating`. It runs the remaining tests in all configured browser projects:

```bash
npm test
```

### 🔄 Mutating Tests

Run the record-changing tests in Chromium, serially:

```bash
npm run test:mutating
```

### 🌐 Entire Chromium Suite

This includes both mutating and non-mutating tests:

```bash
npx playwright test --project=chromium --workers=1
```

### 🎯 Run a Specific Suite or Test File

```bash
npx playwright test tests/e2e --project=chromium
npx playwright test tests/modules --project=chromium
npx playwright test tests/api/auth.api.spec.ts --project=chromium
```

### 🐞 Run with a Visible Browser or Debug Mode

```bash
npx playwright test tests/e2e/login.positive.spec.ts --project=chromium --headed
npx playwright test tests/e2e/login.positive.spec.ts --project=chromium --debug
```

### 🌍 Browser Projects

The current Playwright configuration defines `chromium`, `firefox`, and `webkit`:

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

The responsive tests set their own viewport sizes; separate mobile-device projects are not currently configured.

## 📊 Reports and Debugging

The HTML reporter writes its report to `playwright-report/`. Open the most recent report with:

```bash
npx playwright show-report
```

Test output and failure artifacts are stored under `test-results/`. Tracing is configured for the first retry; retries are enabled in CI and disabled for ordinary local runs by default.

## 🔄 CI

The GitHub Actions workflow in `.github/workflows/playwright.yml` runs `npx playwright test` on pushes and pull requests targeting `main` or `master`. It installs all configured Playwright browsers and uploads the HTML report as an artifact.

The CI command runs the full configured suite, including `@mutating` tests, against the configured demo URL. For a stable CI pipeline, use an isolated application environment and dedicated test account instead of relying on a shared public demo.

## 🔒 Data and Safety Notes

- Mutating scenarios use generated names and identifiers to distinguish test-created records.
- Tests attempt to clean up records they create. The shared demo can still be slow, unavailable, or reset while tests are running.
- Avoid running mutating tests against an account or instance containing records that must be preserved.
- Do not add real employee data or personal information to test data.
- Security smoke checks are not a substitute for dedicated security testing.

## ⚠️ Known Limitations

- The demo is external to this repository; outages, changing data, rate limits, and backend errors can cause test failures unrelated to the automation code.
- The Leave lifecycle needs an active Vacation leave period in the demo; it skips when that prerequisite is absent.
- Performance review lifecycle automation needs an eligible employee and supervisor reviewer, which may not be available in the shared demo.
- The project is a selected workflow suite, not a complete certification of every OrangeHRM feature.
- `test:api`, `test:desktop`, `test:mobile`, and `test:visual` package scripts refer to Playwright project names that are not currently defined in `playwright.config.ts`. Use the file-path or browser-project commands above for the existing suites.

## 🚀 Ideas for Further Work

- Run against a controlled OrangeHRM test instance with stable data and configuration.
- Add setup/teardown for known test prerequisites in an isolated environment.
- Extend API coverage to authenticated requests and session behavior.
- Add Performance review lifecycle coverage when test reviewer records are available.
- Expand module workflows and accessibility checks based on agreed requirements.
- Add dedicated mobile-device projects and visual baselines if needed.

## 👩‍💻 About This Project

**Owner:** Kasuni Nanayakkara

This is an independently maintained QA automation and learning project intended to demonstrate test design, Playwright, TypeScript, AI-assisted automation development, and maintainable automation structure. It is not an official OrangeHRM product or test suite.
