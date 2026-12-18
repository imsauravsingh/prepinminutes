# PrepDB

Table lessons drawn from plain data (`types.ts`). Everything below is opt-in; a lesson that sets none of it is unchanged.

| Data                              | Effect                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `plain`                           | No SQL box; renames the picker and the event strip.                             |
| `panel: "clean"`                  | Light look: no grid, one bordered layer, bold headers, white card bodies.       |
| `plain.stages` + frame `explain`  | Side panel `PrepDBGuide`: section name, progress dots, current point, its text. |
| table `linkFrom: ["table/rowId"]` | Chain: the table is joined to that row by a moving dotted line.                 |
| row `opens: frameIndex`           | The row is clickable and shows that frame.                                      |

`PrepDB` draws only the box. The host places `PrepDBGuide` beside it (see `LessonPlayer`, `.drill`): a flex row under an
element with `container-type: inline-size`. Below 54rem the panel goes above the tables; give the tables `order: 2`.
