## ADDED Requirements

### Requirement: Invalid max khung shows a Vietnamese message
When "Tối đa số khung / người / ngày" holds a value that is not a whole number of at least 1, pressing
"Lưu" SHALL send nothing, SHALL show a Vietnamese message under the field ("Ít nhất 1" for values
below 1, "Phải là số nguyên" for fractions, "Vui lòng nhập một số" for text that is not a number),
and SHALL mark the field invalid. The browser's own
validation tooltip SHALL NOT be shown. Leaving the field empty stays valid (no limit).

#### Scenario: Zero
- **WHEN** the Admin enters `0` and presses "Lưu"
- **THEN** no request is sent, "Ít nhất 1" appears under the field, and the input has
  `aria-invalid="true"`

#### Scenario: Fraction
- **WHEN** the Admin enters `1.5` and presses "Lưu"
- **THEN** no request is sent and "Phải là số nguyên" appears under the field

#### Scenario: Text that is not a number
- **GIVEN** the branch's limit is 2
- **WHEN** the Admin types `2e` (or `-`) in the field and presses "Lưu"
- **THEN** no request is sent, "Vui lòng nhập một số" appears under the field, and the limit is
  not cleared to "no limit"
