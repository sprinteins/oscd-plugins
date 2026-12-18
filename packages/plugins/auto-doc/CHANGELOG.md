# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.19.1] - 2026-12-17
### Changed
- Migrated Auto Doc controls and dialogs from SMUI and the legacy shared UI package to shared Shadcn components.
- Updated embedded Communication Explorer and Network Explorer views.
- Compressed PNG images in generated PDFs without reducing image quality.

### Fixed
- Restored the Network Explorer preview and made connected diagrams readable in generated PDFs.
- Kept the Communication Explorer message type legend together across PDF page breaks.
- Fixed Escape dismissal for Auto Doc dialogs when embedded in a host.
- Corrected Auto Doc TypeScript errors.

## [1.19.0] - 2026-09-22
### Changed
-  Visualize Report ExtRefs as MMS connections and remove Groupings of connections - PR: https://github.com/sprinteins/oscd-plugins/pull/809

## [1.18.12] - 2026-04-20
### Added
- Invalidities report for the signal list as a dialog
- button to edit title and description of a template
### Changed
- sorting order of templates by date to have the latest at the top

### Fixed
- creating "new" template reopening the latest used template

## [1.18.11] - 2026-02-16
### Fixed
- Hint page overflow

## [1.18.10] - 2026-02-09
### Fixed
- queries LN0 for ExtRef
- treats prefix as optional

## [1.18.9] - 2026-01-26
### Added
- Landscape mode option for PDF Export

## [1.18.8] - 2026-01-26
### Fixed
- NE infinite update cycle

## [1.18.7] - 2026-01-16
### Changed
- Receive `editor` property from Plugin API
- Fixed import from `Utils.PluginCustomComponentsProps` to `Plugin.CustomComponentsProps`

## [1.18.6] - 2026-01-16
### Fixed
- BoldItalic Styles of TextEditor

## [1.18.5] - 2026-01-12
### Added 
- Coherent List of IEDs to visual output of CE preview

## [1.18.4] - 2026-01-12
### Fixed
- Autodoc initial page height

## [1.18.3] - 2026-01-09
### Fixed
- Layout break in CE doc for IEDS, using Roboto to handle utf chars

## [1.18.2] - 2026-01-09
### Added
- Source and Target filtering for each message type CE preview
- Helper instructions for Source and Target filtering

### Fixed
- CE preview excess container height, fit preview element

## [1.18.1] - 2025-12-15
### Fixed
- dual tone background on template-builder scroll

## [1.18.0] - 2025-12-11
### Added
- Loading state for 'generate PDF' button
- 'Further details' section in CE element exporting legend / bay list / IED list and details to the pdf
- Additional padding below input buttons

### Changed
- Refactored '/utils' into '/pdf' and '/utils

### Fixed
- background reset on pdf export for NE
- missing margin on template-builder scroll

## [1.17.9] - 2025-12-10
### Changed
- Made Communcation Explorer and Network Explorer dependencies and updated paths

## [1.17.8] - 2025-11-28
### Added
- Integrate NE view into AD, generate PDF with exported PNG preview
- Adds a new Element for the CE and NE
- Export to PNG feature for HTMLElements
- Filter NE and CE preview for selected bays
- Render NE and CE offscreen for document generation

## [1.17.7] - 2025-11-14
### Fixed
- Set relative path for .css files

## [1.17.6] - 2025-11-11
### Changed
- Setup rollupOptions to bundle to a single file

## [1.17.5] - 2025-11-04
### Changed
- Migrated to Svelte 5

## [1.17.4] - 2025-08-15
- Fix drop zone freeze when dragging signal list rows
- Improve UX when dragging singal list rows

## [1.17.3] - 2025-06-16

### Changed

- Improve UX by gathering data only when needed on signal list pdf generation
- Remove duplicates in generated tables

## [1.17.2] - 2025-05-27

### Fixed

- Fix signallist calculation

## [1.17.0] - 2025-05-02

### Added

- Insert placeholder button
- XPath help modal
- Tooltip for rich text editor buttons 

### Changed

- Turn rich text editor buttons to icons

## [1.16.2] - 2025-04-25

### Fixed

- Open SCD files in overiew instead of edit view

## [1.16.1] - 2025-04-15

### Fixed

- Images cut in PDF export

## [1.16.0] - 2025-03-31

### Added

- Display images in PDF export

## [1.15.0] - 2025-03-31

### Added

- Fill table with placeholder values

## [1.14.0] - 2025-03-28

### Added

- Master template flag on SCD file
- Disable import template function when it's a master template


## [1.13.1] - 2025-03-28

### Fix

- xpath placeholder storage on scd file
 
## [1.13.0] - 2025-03-26

### Added

- Table module

## [1.12.0] - 2025-03-21

### Added

- Drag and Drop functionality for Signallist element.

## [1.11.0] - 2025-03-20

### Added

- Import templates from file

## [1.10.0] - 2025-03-14

### Changed

- Migrate event store to V3

### Fixed

- Remove direct doc access

## [1.9.0] - 2025-03-14

### Added

- Move block elements

## [1.8.1] - 2025-03-17

### Added

- UI/UX Adjustments

## [1.8.0] - 2025-03-13

### Added

- Duplicate block elements

## [1.7.0] - 2025-03-11

### Added

- Rich Text Editor

## [1.6.0] - 2025-03-10

### Added

- Export Signal List block element as a extra xlsx file
  
## [1.5.1] - 2025-03-07

### Fix

- Search logic of message subscribers: Users can now search multiple message types at once

## [1.5.0] - 2025-02-24

### Added

- Duplicate a template

## [1.4.0] - 2025-02-21

### Added

- Edit an already created template

## [1.3.1] - 2025-02-25

### Fix

- Fix deployment build issue

## [1.3.0] - 2025-02-19

### Added
- PDF generation based on content of block elements 

## [1.2.0] - 2024-12-08

### Added
- New block element (Signal List) 



## [1.1.0] - 2024-12-08

### Added
- Template creation Page
- Navigation router for switching between the template overview and template creation page
- Creation of block elements such as Text and Image
- Edit template title and description
- Deletion of an already created template on the overview page
- Deletion of created block elements on the template creation page
- Persistence of data in the scd file


## [1.0.0] - 2024-10-21

### Added

- Template overview page
- New Table with 5 Columns that displays template values such as title, description and last modification date
- 4 action icons on the table with future possibility to delete, edit, duplicate and export a template
- Logic for saving templates into the scd file

