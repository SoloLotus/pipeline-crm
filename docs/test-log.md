# Manual test log — Pipeline CRM

**Tested by:** Iunus Bakarov
**Date:** 23 November 2026
**Build:** initial prototype, `main`
**Environment:** Chromium 1440×900 desktop and 390×844 mobile viewport

Every case below was run against the built application. One defect was found
and fixed; it is written up in full at the end.

---

## Results

| # | Case | Expected | Result |
| --- | --- | --- | --- |
| T1 | Board loads | Six stage columns render | Pass |
| T2 | Seed data loads | All 34 deals appear as cards | Pass |
| T3 | New deal, title left empty | Rejected with a message naming the field | Pass |
| T4 | New deal, value `0` | Rejected with a message naming the field | Pass |
| T5 | New deal, valid input | Deal is created and appears on the board | Pass |
| T6 | New deal, value `-500` | Rejected, dialog stays open | Pass |
| T7 | Search `Tessera` | Board narrows to matching deals only | Pass |
| T8 | Search with no match | Columns empty, no error, no crash | Pass |
| T9 | Filter by owner | Only that owner's deals remain in every view | Pass |
| T10 | Open a deal | Panel shows company, title and value | Pass |
| T11 | Add an activity | Entry appears in the log immediately | Pass |
| T12 | Tick an activity done | Entry shows as struck through | Pass |
| T13 | Press `Esc` | Open panel closes | Pass |
| T14 | Press `/` | Focus moves to the search box | Pass |
| T15 | Closed deals in the Deals table | Close date shown, not an overdue warning | **Fail → fixed** |
| T16 | Sort by value | Rows are ordered monotonically | Pass |
| T17 | Reload the page | Created deal survives | Pass |
| T18 | Restore demo data | Returns to the original 34 deals | Pass |
| T19 | Insights panel | All metrics show real numbers | Pass |
| T20 | Filter to an owner with no closed deals | Win rate shows `0%`, not `NaN` | Pass |
| T21 | 390px viewport | No horizontal page overflow | Pass |
| T22 | Full session | No uncaught JavaScript errors in the console | Pass |

**22 of 22 passing after the fix.**

---

## Defect found

### D-01 — Won and lost deals were labelled "overdue"

**Severity:** Medium. Wrong information shown on the main deals table.

**Steps to reproduce**

1. Open the Deals view.
2. Find any deal whose stage is Won or Lost.
3. Read the Closes column.

**Expected:** the date the deal closed.
**Actual:** a relative warning such as `22d overdue`, in red.

**Why it happened**

The Closes column used one formatter for every row. That formatter converts any
past date into an overdue warning, which is correct for a deal still in play and
wrong for one already signed. A signed contract cannot be late.

**Fix**

Added `closeLabel()`, which branches on the deal's stage: closed deals print
their actual close date, open deals keep the relative label that carries the
time pressure.

```js
function closeLabel(d) {
  if (d.stage === 'won' || d.stage === 'lost') {
    return new Date(d.closeDate + 'T00:00:00')
      .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
  }
  return relativeDate(d.closeDate);
}
```

**Retested:** T15 passes. T16 and T19 re-run to confirm nothing else moved.

---

## Not covered by this pass

Stated honestly so the gaps are known rather than hidden:

- Drag and drop was tested by hand, not scripted. Automating HTML5 drag events
  reliably is awkward and was judged not worth it at this size.
- Screen-reader output has not been tested. Keyboard access and focus states
  were checked by hand; a proper assistive-technology pass has not been done.
- Only Chromium was tested. Safari and Firefox are untested.
- No load testing. The dataset is 34 deals; behaviour at 10,000 is unknown and
  the current approach of re-rendering the whole board would likely need
  replacing.
