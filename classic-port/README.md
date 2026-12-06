# classic-port (reference only)

A frozen copy of `src/` as it was right after the straight Angular → React port, before the redesign.
It isn't built or served (tsconfig and Vite only look at `src/`).

To see what the redesign changed in any file, diff it against the live one, e.g. in VS Code:
right-click `classic-port/src/components/Wizard.tsx` → "Select for Compare", then right-click
`src/components/Wizard.tsx` → "Compare with Selected".

To run this version instead, temporarily swap the two `src` folders.
