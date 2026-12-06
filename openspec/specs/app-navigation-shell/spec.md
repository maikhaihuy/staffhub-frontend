# app-navigation-shell Specification

## Purpose
The authenticated app shell: a sidebar on desktop and a sticky top bar with a menu sheet on phones, so every role can reach the same pages at any width.
## Requirements
### Requirement: Every dashboard page has a top bar with a menu button
Every authenticated dashboard page SHALL show a top bar that stays visible while the page
scrolls. The bar SHALL contain a menu button with the accessible name "Mở menu" and the name of
the current page, taken from the navigation entry whose path is the longest prefix of the
current path. When no entry matches, the bar SHALL show no page name and no error.

#### Scenario: Page name on a nested page
- **WHEN** a user opens `/my-availabilities/1`
- **THEN** the top bar shows "Đăng ký ca" next to the menu button

#### Scenario: Top bar stays while scrolling
- **WHEN** a user scrolls down a long page
- **THEN** the top bar and its menu button stay at the top of the screen

### Requirement: Phones reach every page through the menu
Below 768px wide, pressing the menu button SHALL open the navigation as a sheet over the page,
with the same entries and the same permission filtering as the desktop sidebar, and the signed-in
user's footer. Choosing an entry SHALL navigate to that page without a full page reload and SHALL
close the sheet. The sheet SHALL also close on tapping outside it or pressing Escape.

#### Scenario: Staff changes page on a phone
- **WHEN** the Employee `0900000001` on a 390px-wide screen presses "Mở menu" and chooses
  "Xem lịch ca"
- **THEN** `/my-calendars` opens, the sheet is closed, and the top bar shows "Xem lịch ca"

#### Scenario: Staff sees the same entries as on desktop
- **WHEN** the Employee `0900000001` opens the menu on a phone
- **THEN** the sheet shows the general entries and no "Quản lý" group, exactly the entries the
  same user sees in the desktop sidebar

#### Scenario: Manager sees their entries
- **WHEN** the Manager `0900000009` opens the menu on a phone
- **THEN** the sheet shows the "Quản lý" group the Manager sees on desktop

### Requirement: Desktop menu button collapses the sidebar
At 768px and wider, the sidebar SHALL stay shown beside the page, and the menu button SHALL
collapse it to icons or expand it again.

#### Scenario: Collapse on desktop
- **WHEN** an Admin on a 1280px-wide screen presses the menu button
- **THEN** the sidebar shrinks to icons, and pressing it again expands it

### Requirement: A whole navigation row is clickable
Each navigation entry SHALL be a link across its whole row, including the icon and the empty space
after the label, and SHALL show which entry is the current page.

#### Scenario: Tap beside the label
- **WHEN** a user taps the icon of the "Đăng ký ca" row
- **THEN** `/my-availabilities` opens

### Requirement: Pages fit the screen width
A dashboard page SHALL NOT scroll sideways as a whole at 390px wide. Content wider than the
screen, such as a weekly grid, SHALL scroll inside its own area.

#### Scenario: Weekly grid on a phone
- **WHEN** the Employee opens `/my-calendars` on a 390px-wide screen
- **THEN** the page itself does not scroll sideways, and the week grid scrolls inside its frame

