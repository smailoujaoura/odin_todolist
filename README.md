# Odin To-Do List

A modular, vanilla JavaScript task manager focused on project-based organization, clean UI interactions, and client-side persistence.

[Live Demo](https://smailoujaoura.github.io/odin_todolist/) • [Repository](https://github.com/smailoujaoura/odin_todolist) • [Walkthrough Video](./docs/Kooha-2026-04-07-21-11-53.webm)

## Overview

This project is a browser-based to-do list application built with plain JavaScript, CSS, HTML, and Webpack. The goal was not just to make a list of tasks, but to practice structuring frontend code without a framework:

- modeling data with classes
- separating state management from rendering
- handling dynamic DOM updates
- persisting nested application state with `localStorage`
- improving UX with relative due dates and modal-based actions

It is a strong academic and portfolio piece because it shows how core frontend concepts work under the hood before abstractions like React or Vue enter the picture.

## Preview

<p align="center">
  <a href="https://smailoujaoura.github.io/odin_todolist/">
    <img src="./docs/readme-preview-02.png" alt="Main board view showing projects, ongoing tasks, and completed tasks" width="900">
  </a>
</p>

<p align="center">
  <img src="./docs/readme-preview-03.png" alt="Add project modal dialog" width="420">
</p>

## Core Features

- Create multiple projects and switch between them from the sidebar
- Add tasks with a title, due date, and priority level
- Edit existing tasks through a dedicated modal
- Mark tasks as complete and move them into a separate completed section
- Delete individual tasks
- Delete non-default projects through a custom context menu
- Persist projects and tasks in `localStorage`
- Show human-readable deadlines like `Today`, `Tomorrow`, `Yesterday`, or `6 months ago`
- Seed first-time users with example projects and sample tasks for a richer demo state

## What This Project Demonstrates

| Area | Evidence in the Project |
| --- | --- |
| JavaScript architecture | `Task` and `Project` classes plus an IIFE-based `projectManager` module |
| State management | Selection state, task completion state, and project collections managed in memory |
| DOM engineering | Dynamic node generation, event delegation, and centralized rendering through `Logger` |
| Persistence | Serialization and hydration of nested project/task data via `localStorage` |
| UX thinking | Modal workflows, relative date labels, priority badges, seeded demo data, custom context menu |
| Tooling | Webpack build pipeline with template and stylesheet bundling |

## Architecture

```mermaid
flowchart LR
    A[User Interaction] --> B[DOM Event Listeners]
    B --> C[projectManager]
    C --> D[Project Instances]
    D --> E[Task Instances]
    C --> F[Logger Renderer]
    E --> F
    F --> G[Updated DOM]
    C -. save on unload .-> H[(localStorage)]
    H -. hydrate on load .-> C
    I[date-fns] --> J[Relative Date Labels]
    J --> G
```

The app follows a simple but effective architecture:

- `Task` and `Project` model the application data
- `projectManager` owns project selection, creation, removal, persistence, and bootstrapping
- `Logger` acts as a rendering layer for both projects and tasks
- `modalsController` isolates modal open/close behavior from the rest of the app
- `date-fns` handles readable, user-friendly due date formatting

## Implementation Highlight

One of the nicest touches in the app is the relative deadline formatting, which makes the interface feel more human than raw ISO dates:

```js
function getRelativeDateLabel(dateString) {
  const date = new Date(dateString);

  if (isToday(date)) return "Today";
  else if (isTomorrow(date)) return "Tomorrow";
  else if (isYesterday(date)) return "Yesterday";

  return formatDistanceToNow(date, { addSuffix: true });
}
```

This kind of detail matters because it turns the app from "technically functional" into something that feels intentionally designed for real users.

## What I Learned

- How to design a small frontend system around data models instead of scattering logic across the DOM
- How to serialize nested objects into plain JSON and recreate usable application state on page load
- How event delegation simplifies interaction handling for dynamically created elements
- How to organize code into modules so UI concerns and state concerns do not become tightly coupled
- How native browser features like `<dialog>` and `localStorage` can be used effectively before reaching for bigger libraries
- How build tools like Webpack help bundle templates, styles, and assets into a repeatable deployable output

## Challenges And Trade-Offs

### 1. Keeping the DOM in sync with application state

Without a framework, every action has to be reflected manually. That means the code must stay disciplined about when to re-render task lists, when to update selected styles, and how to keep object references attached to DOM nodes.

### 2. Persisting nested data cleanly

The app stores projects and their tasks in `localStorage`, which required flattening class instances into plain data and rebuilding them on load. That is a valuable exercise in understanding how app state really moves between runtime memory and persistent storage.

### 3. Choosing simple persistence timing

State is currently saved on `beforeunload`. That keeps the implementation straightforward, but it is also a trade-off: a more production-oriented version would likely save after each meaningful mutation or use debounced autosave logic.

### 4. Scaffolding features before fully wiring them

The HTML already includes fields like task description and notes, which shows forward planning in the UI layer. At the same time, those values are not yet connected to the data model, making them a clear next step for future expansion.

## Optimization Notes

These are not "premature optimization" tricks, but sensible implementation choices:

- Event delegation is used on the task area and project list instead of attaching listeners to every individual item
- Rendering is centralized through `Logger`, which avoids spreading DOM update logic throughout the codebase
- Webpack produces a clean build output and bundles assets consistently for deployment
- The code keeps model responsibilities reasonably separated from modal logic and rendering logic

## Academic Value

From a learning perspective, this project is useful because it exercises several foundational topics at once:

- object-oriented JavaScript with classes
- modular design with ES modules and IIFEs
- DOM creation and mutation
- event propagation and delegation
- browser persistence APIs
- user interface state management
- build tooling and static deployment

For an academic portfolio, it shows progression from "writing JavaScript" to "engineering a small application."

## Future Improvements

- Persist state immediately after create, edit, delete, and toggle actions
- Wire task descriptions and notes into the `Task` model and UI
- Add task filtering and sorting by due date or priority
- Improve responsiveness for smaller screens
- Add validation for duplicate or empty project names beyond the current form requirements
- Replace seeded static demo dates with dynamic sample generation

## Tech Stack

- JavaScript (ES Modules)
- HTML5
- CSS3
- Webpack
- `date-fns`
- GitHub Pages
- `localStorage`

## Project Structure

```text
src/
  assets/        SVG icons
  main.js        App logic, models, state manager, event handling
  modals.js      Modal controller
  styles.css     Layout and component styling
  template.html  HTML template used by Webpack

docs/
  Kooha-2026-04-07-21-11-53.webm
  readme-preview-02.png
  readme-preview-03.png

dist/
  Production build output
```

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## But why?

This project communicates more than "I can make a to-do list." It shows:

- understanding of core frontend mechanics without relying on frameworks
- ability to structure code into models, controllers, and render layers
- awareness of UX details like readable dates, modal flows, and default seeded data
- comfort with tooling, deployment, and iterative enhancement

In other words, it reads as an application built with intent, not just an assignment completed for the sake of completion.
