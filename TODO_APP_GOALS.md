# Ionic Angular Todo Mobile App Goal Plan

## Goal Description

Build a first mobile Todo app using Angular and the Ionic mobile framework. The app should use Ionic Tabs, run first in browser preview, and save todos locally using Capacitor Preferences so work is not lost after refresh.

## Goal Status

- Create `TODO_APP_GOALS.md`: `complete`
- Clear stale Git lock if needed: `complete`
- Install Ionic CLI: `complete`
- Scaffold Ionic Angular Tabs app: `complete`
- Configure project in repo root: `complete`
- Build Todo UI: `complete`
- Add todo persistence: `complete`
- Run browser preview: `complete`
- Final review: `complete`

## App Setup

- Location: `D:\Ionic_Mobile_Application`
- App name: `Todo Mobile`
- Project id: `todo-mobile`
- Package id: `com.example.todomobile`
- Framework: Angular
- Ionic starter: Tabs
- Native runtime: Capacitor
- First run target: browser preview with `ionic serve`

## App Features

- Tabs:
  - `All`
  - `Active`
  - `Done`
- Todo fields:

```ts
interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}
```

- Features:
  - Add todo
  - Mark todo complete or active
  - Delete todo
  - Clear completed todos
  - Save todos locally with Capacitor Preferences key `todos:v1`
  - Keep todos after browser refresh

## Implementation Notes

- No automated test plan is required for this first version.
- Keep the project in the repository root.
- Use the Ionic Angular Tabs starter and rename tabs to `All`, `Active`, and `Done`.
- Use Capacitor Preferences for local persistence and JSON serialization.
- Browser preview is the first target; Android/iOS native setup can be added later.
- Official docs reference: https://ionicframework.com/docs

## Resume Instructions

If work stops because the context window reaches its limit, resume from this file. Continue from the first `pending` item in the Goal Status list, update statuses as work completes, and keep implementation aligned with the App Setup and App Features sections.

## Assumptions

- No backend, login, reminders, due dates, or cloud sync.
- No automated test plan.
- Browser preview is the first target.
- Android/iOS native setup can be added later.
