# Research Paper Title Generator Web Application

This directory contains the Next.js and Tailwind CSS interface for the Research Paper Title Generator.

## Components

| File | Responsibility |
| --- | --- |
| `pages/index.js` | Main page, abstract state, loading state, status text, prediction request, and title output |
| `pages/api/predict.js` | Local API endpoint that invokes the Python inference module |
| `components/core.js` | Reusable layout, panel, label, text area, and button components |
| `components/ExamplesDropdown.js` | Dropdown with four predefined research abstracts |
| `pages/_app.js` | Application entry component that loads global CSS |
| `styles/global.css` | Global application styles |
| `next.config.js` | Configures the Next.js build directory |
| `package.json` | Frontend dependencies and scripts |

## Browser Interface

The page contains:

- A project heading.
- A short description.
- An abstract text area.
- A predefined-example dropdown.
- A status line.
- A Generate Title button.
- A generated-title panel.

The button is disabled while a request is in progress. If no abstract is entered or selected, the status becomes `Please enter or choose an abstract`.

## Frontend Request Flow

```text
Enter or select an abstract
        |
        v
POST /api/predict
        |
        v
Read { title } response
        |
        v
Display generated title
```

The browser request uses `Content-Type: application/json` and a body with this shape:

```json
{
  "abstract": "Abstract text"
}
```

Errors received from `/api/predict` are shown in a browser alert. The status is reset to `Model is Ready` after the request attempt finishes.
